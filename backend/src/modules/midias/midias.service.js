// Mídias no Google Drive (docs/modulos/m10-midias-drive.md). Etapa 8.2: pasta do atendimento (RF39, RN41–RN43).
// A escrita no Drive passa SEMPRE pelo cliente da integração, que respeita a trava DRIVE_ESCRITA_HABILITADA.
const { withTransaction } = require('../../config/db');
const { badRequest, conflict, notFound } = require('../../shared/errors');
const { exigirAcessoPaciente } = require('../../shared/escopo');
const auditoria = require('../auditoria/auditoria.service');
const drive = require('../../integrations/google-drive/cliente');
const atendimentosRepository = require('../atendimentos/atendimentos.repository');
const pacientesRepository = require('../pacientes/pacientes.repository');
const configuracoesRepository = require('../sistema/configuracoes.repository');
const atendimentosPastasDriveRepository = require('./atendimentosPastasDrive.repository');

// Mídia vai para atendimento que aconteceu ou vai acontecer; FALTOU fica aberto para o atestado (P7).
const SITUACOES_COM_MIDIA = ['AGENDADO', 'REALIZADO', 'FALTOU'];

/**
 * Nome da pasta (P5, a confirmar): 001_20261112_maria-da-silva.
 * Sequência com 3 dígitos (o Drive ordena "10" antes de "2" sem zeros), data aaaammdd, nome sem acento/espaço, minúsculo.
 * Mudou o formato? É só aqui.
 */
function nomePasta(sequencia, dataIso, nomePaciente) {
  const nome = String(nomePaciente)
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return `${String(sequencia).padStart(3, '0')}_${dataIso.slice(0, 10).replace(/-/g, '')}_${nome || 'paciente'}`;
}

/** Fora do escopo ou inexistente: responde como se o atendimento não existisse. */
async function exigirAcesso(usuario, codigo, idPaciente, cx) {
  await exigirAcessoPaciente(usuario, codigo, idPaciente, cx).catch((erro) => {
    if (erro.status === 404 || erro.status === 403) throw notFound('Atendimento não encontrado.');
    throw erro;
  });
}

function formatar(pasta) {
  return pasta && { ...pasta, simulada: drive.ehSimulada(pasta.drive_folder_id) };
}

const midiasService = {
  nomePasta,

  /** RF40: pasta do atendimento (ou null) + se a escrita no Drive está ligada. Quem envia ou lê documentos pode ver o link. */
  async obterPasta(usuario, idAtendimento) {
    const atendimento = await atendimentosRepository.buscarPorId(idAtendimento);
    if (!atendimento) throw notFound('Atendimento não encontrado.');
    await exigirAcesso(usuario, usuario.permissoes?.MIDIA_ENVIAR ? 'MIDIA_ENVIAR' : 'DOCUMENTO_LER', atendimento.id_paciente);
    const pasta = await atendimentosPastasDriveRepository.buscarPorAtendimento(idAtendimento);
    return { pasta: formatar(pasta), escrita_habilitada: await drive.escritaHabilitada() };
  },

  /**
   * RF39/RN41: devolve a pasta do atendimento, criando-a no primeiro envio.
   * Transação: atendimento e paciente travados → próxima sequência (C7) → cria no Drive → grava. Falhou no Drive: nada é gravado.
   */
  async garantirPasta(usuario, idAtendimento, ctx) {
    return withTransaction(async (cx) => {
      const atendimento = await atendimentosRepository.situacaoParaAlterar(idAtendimento, cx);
      if (!atendimento) throw notFound('Atendimento não encontrado.');
      await exigirAcesso(usuario, 'MIDIA_ENVIAR', atendimento.id_paciente, cx);

      const existente = await atendimentosPastasDriveRepository.buscarPorAtendimento(idAtendimento, cx);
      if (existente) return { pasta: formatar(existente), criada: false };

      if (!SITUACOES_COM_MIDIA.includes(atendimento.situacao)) {
        throw conflict(`Este atendimento está como ${atendimento.situacao.toLowerCase()}: não recebe mídias.`);
      }
      const raiz = (await configuracoesRepository.buscarPorChave('drive_pasta_raiz_id', cx))?.valor;
      if (!raiz) throw badRequest('A pasta raiz do Drive ainda não foi configurada. Peça à coordenação para definir em Sistema → Configurações.');

      // RN42: trava o paciente para que dois envios simultâneos (atendimentos diferentes) não peguem a mesma sequência.
      await pacientesRepository.travar(atendimento.id_paciente, cx);
      const paciente = await pacientesRepository.buscarPorId(atendimento.id_paciente, cx);
      const sequencia = await atendimentosPastasDriveRepository.proximaSequencia(atendimento.id_paciente, cx);
      const nome = nomePasta(sequencia, atendimento.data_hora_agendada, paciente.nome_completo);

      const criada = await drive.criarPasta({ nome, idPastaPai: raiz });
      const dados = {
        id_atendimento: idAtendimento,
        id_paciente: atendimento.id_paciente, // RN43: sempre o paciente do próprio atendimento
        sequencia,
        drive_folder_id: criada.id,
        drive_folder_url: criada.webViewLink,
        nome_pasta: nome,
        id_pessoa_criacao: ctx.idPessoa,
      };
      const id = await atendimentosPastasDriveRepository.inserir(dados, cx);
      await auditoria.registrar(ctx, {
        acao: auditoria.ACOES.INSERT, tabela: 'ATENDIMENTOS_PASTAS_DRIVE', idRegistro: id, depois: { ...dados, simulada: criada.simulada },
      }, cx);
      return { pasta: formatar(await atendimentosPastasDriveRepository.buscarPorAtendimento(idAtendimento, cx)), criada: true };
    });
  },

  /**
   * RF38: abre a sessão de upload resumível na pasta do atendimento (criando a pasta, se for o 1º envio).
   * O navegador envia o arquivo direto para o Drive; o servidor nunca recebe o arquivo (RNF05).
   */
  async abrirEnvio(usuario, idAtendimento, { nome_arquivo, tipo_mime, tamanho }, origem, ctx) {
    const { pasta } = await midiasService.garantirPasta(usuario, idAtendimento, ctx);
    const sessao = await drive.abrirSessaoUpload({
      nome: nome_arquivo, tipoMime: tipo_mime, tamanho, idPasta: pasta.drive_folder_id, origem,
    });
    return { pasta, url_upload: sessao.urlUpload, simulada: sessao.simulada };
  },

  /** Depois que o navegador termina o envio: confere o arquivo na pasta (trava ligada) e grava MIDIA_ENVIADA na auditoria. */
  async confirmarEnvio(usuario, idAtendimento, { drive_file_id, nome_arquivo, tipo_mime, tamanho }, ctx) {
    const atendimento = await atendimentosRepository.buscarPorId(idAtendimento);
    if (!atendimento) throw notFound('Atendimento não encontrado.');
    await exigirAcesso(usuario, 'MIDIA_ENVIAR', atendimento.id_paciente);
    const pasta = await atendimentosPastasDriveRepository.buscarPorAtendimento(idAtendimento);
    if (!pasta) throw conflict('Este atendimento ainda não tem pasta no Drive: inicie o envio de novo.');

    const simulada = drive.ehSimulada(pasta.drive_folder_id);
    if (!simulada) {
      if (!drive_file_id) throw badRequest('Informe o arquivo enviado.', [{ campo: 'drive_file_id', mensagem: 'Obrigatório.' }]);
      const arquivo = await drive.obterArquivo(drive_file_id);
      if (!arquivo.parents?.includes(pasta.drive_folder_id)) throw conflict('O arquivo não está na pasta deste atendimento.');
    }
    await auditoria.registrar(ctx, {
      acao: auditoria.ACOES.MIDIA_ENVIADA,
      tabela: 'ATENDIMENTOS_PASTAS_DRIVE',
      idRegistro: pasta.id_atendimento_pasta_drive,
      depois: { id_atendimento: idAtendimento, drive_file_id: drive_file_id ?? null, nome_arquivo, tipo_mime, tamanho, simulada },
    });
    return { pasta: formatar(pasta), simulada };
  },
};

module.exports = midiasService;
