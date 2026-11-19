// Configurações do sistema (RF47). Toda alteração grava quem/quando e vai para a auditoria.
const { withTransaction } = require('../../config/db');
const { badRequest, forbidden } = require('../../shared/errors');
const { cifrar } = require('../../shared/cifra');
const driveConfiguracao = require('../../integrations/google-drive/configuracao');
const auditoria = require('../auditoria/auditoria.service');
const configuracoesRepository = require('./configuracoes.repository');
const { CATALOGO, CHAVES } = require('./configuracoes.catalogo');

const MASCARA = '••• segredo (não registrado) •••';

/** Chaves que este usuário administra: comuns com CONFIGURACAO_GERENCIAR; técnicas com SISTEMA_TECNICO (ADR-32). */
function podeAlterar(usuario, chave) {
  return CATALOGO[chave].tecnico ? Boolean(usuario.permissoes.SISTEMA_TECNICO) : Boolean(usuario.permissoes.CONFIGURACAO_GERENCIAR);
}

const configuracoesService = {
  /** Chaves que o usuário administra, com o valor atual. Segredo nunca volta: só `configurado`. */
  async listar(usuario) {
    const visiveis = CHAVES.filter((c) => podeAlterar(usuario, c));
    if (!visiveis.length) throw forbidden('Você não tem permissão para ver as configurações.');
    const linhas = new Map((await configuracoesRepository.listar(visiveis)).map((l) => [l.chave, l]));
    return visiveis.map((chave) => {
      const { rotulo, descricao, grupo, tipo, opcoes: lista, tecnico, secreta } = CATALOGO[chave];
      const linha = linhas.get(chave);
      return {
        chave, rotulo, descricao, grupo, tipo, opcoes: lista, tecnico: Boolean(tecnico), secreta: Boolean(secreta),
        configurado: Boolean(linha?.valor),
        valor: secreta ? null : (linha?.valor ?? null),
        alterado_por: linha?.alterado_por ?? null,
        data_hora_alteracao: linha?.data_hora_alteracao ?? null,
      };
    });
  },

  /** Só as chaves que qualquer usuário logado pode ler, como { chave: valor }. */
  async publicas() {
    const chaves = CHAVES.filter((c) => CATALOGO[c].publica);
    const linhas = await configuracoesRepository.listar(chaves);
    return Object.fromEntries(chaves.map((c) => [c, linhas.find((l) => l.chave === c)?.valor ?? null]));
  },

  /** Identidade (logos), suporte e créditos: lidos sem login (tela de entrada). Só chaves marcadas `aberta`. */
  async identidade() {
    const chaves = CHAVES.filter((c) => CATALOGO[c].aberta);
    const linhas = await configuracoesRepository.listar(chaves);
    return Object.fromEntries(chaves.map((c) => [c, linhas.find((l) => l.chave === c)?.valor ?? null]));
  },

  async alterar(usuario, chave, valorInformado, ctx) {
    if (!podeAlterar(usuario, chave)) throw forbidden('Você não tem permissão para alterar esta configuração.');
    const resultado = CATALOGO[chave].esquema.safeParse(valorInformado);
    if (!resultado.success) {
      throw badRequest('Confira o valor informado.', resultado.error.issues.map((i) => ({ campo: 'valor', mensagem: i.message })));
    }
    const { secreta, tecnico } = CATALOGO[chave];
    const valor = secreta ? cifrar(resultado.data) : resultado.data;
    // Segredo não vai para a auditoria nem volta na resposta.
    const semSegredo = (l) => (l && secreta ? { ...l, valor: MASCARA } : l);
    const depois = await withTransaction(async (cx) => {
      const antes = await configuracoesRepository.buscarPorChave(chave, cx);
      await configuracoesRepository.gravar({ chave, valor, descricao: CATALOGO[chave].descricao }, ctx.idPessoa, cx);
      const gravado = await configuracoesRepository.buscarPorChave(chave, cx);
      await auditoria.registrar(ctx, {
        acao: antes ? auditoria.ACOES.UPDATE : auditoria.ACOES.INSERT,
        tabela: 'CONFIGURACOES', idRegistro: gravado.id_configuracao, antes: semSegredo(antes), depois: semSegredo(gravado),
      }, cx);
      return gravado;
    });
    if (tecnico) driveConfiguracao.invalidar();
    return secreta ? { ...depois, valor: null, configurado: true } : depois;
  },
};

/**
 * "Testar conexão" da tela Técnico: pega o token com as credenciais salvas e lê a pasta raiz (só leitura, vale com a
 * trava desligada). Devolve o que deu certo e avisos (ex.: conta de serviço com pasta fora de Drive compartilhado).
 */
configuracoesService.testarDrive = async function testarDrive(usuario) {
  if (!usuario.permissoes.SISTEMA_TECNICO) throw forbidden('Só o responsável técnico pode testar a conexão.');
  const drive = require('../../integrations/google-drive/cliente');
  driveConfiguracao.invalidar();
  const g = await driveConfiguracao.configuracaoGoogle();
  const [linhaPasta] = await configuracoesRepository.listar(['drive_pasta_raiz_id']);
  if (!linhaPasta?.valor) throw badRequest('Cadastre antes a pasta raiz do Google Drive (Configurações → Integrações).');
  const pasta = await drive.testarPasta(linhaPasta.valor);
  const avisos = [];
  if (pasta.mimeType !== 'application/vnd.google-apps.folder') avisos.push('O link da pasta raiz não aponta para uma pasta.');
  if (pasta.capabilities && pasta.capabilities.canAddChildren === false) avisos.push('A conta tem acesso só de leitura: dê permissão de editor (ou Gerente de conteúdo) na pasta.');
  if (g.modo === 'conta_servico' && !pasta.driveId) {
    avisos.push('A pasta está num "Meu Drive". Conta de serviço não tem espaço próprio: use uma pasta de Drive compartilhado ou mude para OAuth.');
  }
  return {
    modo: g.modo,
    escrita_habilitada: g.escritaHabilitada,
    pasta: { id: pasta.id, nome: pasta.name, drive_compartilhado: Boolean(pasta.driveId) },
    avisos,
  };
};

module.exports = configuracoesService;
