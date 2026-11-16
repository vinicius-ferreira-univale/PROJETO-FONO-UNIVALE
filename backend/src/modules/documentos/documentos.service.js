// Fluxo comum dos documentos clínicos — evolução, PTD, PTG e anamnese (docs/modulos/transversal-documentos-clinicos.md).
//
//   [novo] → RASCUNHO ⇄ salvar · RASCUNHO → AGUARDANDO_APROVACAO (aluno envia) · → APROVADO (professor aprova)
//   aluno altera documento aprovado → volta para AGUARDANDO_APROVACAO · professor altera aprovado → continua APROVADO
//
// Cada módulo chama `transicao(...)` e grava o resultado junto com o conteúdo, na mesma transação.
// O PTD (duas aprovações: APROVADO sem resultado, CONCLUIDO com resultado) usa a opção `fases`.
const { badRequest, forbidden } = require('../../shared/errors');
const { agora } = require('../../shared/utils/datas');
const notificacoes = require('../notificacoes/notificacoes.service');
const auditoria = require('../auditoria/auditoria.service');

const SITUACOES = Object.freeze({
  RASCUNHO: 'RASCUNHO',
  AGUARDANDO_APROVACAO: 'AGUARDANDO_APROVACAO',
  APROVADO: 'APROVADO',
  CONCLUIDO: 'CONCLUIDO',
});

/** O que o usuário pediu ao salvar. */
const ACOES = Object.freeze({
  SALVAR_RASCUNHO: 'SALVAR_RASCUNHO', // ainda não está pronto
  ENVIAR: 'ENVIAR', // pronto: aluno manda para aprovação; professor grava sem aprovar
  APROVAR: 'APROVAR', // só professor
});

const APROVADOS = [SITUACOES.APROVADO, SITUACOES.CONCLUIDO];

/**
 * Calcula a nova situação e os campos de controle. Função pura (testável sem banco).
 * @param {{ usuario, atual?: { situacao, id_professor_aprovacao, data_hora_aprovacao } | null, acao: string,
 *           fases?: { resultadoPreenchido: boolean } }} p
 * @returns {{ situacao, id_professor_aprovacao, data_hora_aprovacao, evento: string|null }}
 */
function transicao({ usuario, atual = null, acao, fases }) {
  if (!ACOES[acao]) throw badRequest('Ação inválida para o documento.');
  const podeAprovar = Boolean(usuario.permissoes?.DOCUMENTO_APROVAR);
  const ehProfessor = usuario.perfil === 'PROFESSOR';
  const anterior = atual?.situacao ?? null;
  const aprovadoAntes = APROVADOS.includes(anterior);
  // Situação "aprovada" deste tipo de documento: PTD com resultado preenchido é CONCLUIDO.
  const aprovado = fases?.resultadoPreenchido ? SITUACOES.CONCLUIDO : SITUACOES.APROVADO;

  let situacao;
  if (acao === ACOES.APROVAR) {
    if (!podeAprovar || !ehProfessor) throw forbidden('Só professor pode aprovar documentos clínicos.');
    situacao = aprovado;
  } else if (acao === ACOES.SALVAR_RASCUNHO && (anterior === null || anterior === SITUACOES.RASCUNHO)) {
    situacao = SITUACOES.RASCUNHO;
  } else if (podeAprovar && ehProfessor && aprovadoAntes && (!fases || anterior === aprovado)) {
    // Professor altera documento aprovado: continua aprovado (reaprovado por ele, agora).
    situacao = aprovado;
  } else {
    // Aluno envia ou altera (inclusive aprovado: volta para aprovação); professor grava sem aprovar.
    situacao = SITUACOES.AGUARDANDO_APROVACAO;
  }

  const ficaAprovado = APROVADOS.includes(situacao);
  let evento = null;
  if (situacao === SITUACOES.AGUARDANDO_APROVACAO && anterior !== SITUACOES.AGUARDANDO_APROVACAO) {
    evento = notificacoes.EVENTOS.DOCUMENTO_AGUARDANDO_APROVACAO;
  } else if (ficaAprovado && anterior !== situacao) {
    evento = notificacoes.EVENTOS.DOCUMENTO_APROVADO;
  }

  return {
    situacao,
    // O banco exige: aprovado ⇔ aprovador (professor) e data preenchidos (chk_*_aprovacao).
    id_professor_aprovacao: ficaAprovado ? usuario.id_categoria : null,
    data_hora_aprovacao: ficaAprovado ? agora() : null,
    evento,
  };
}

/** Campos de autoria: quem criou (só na criação) e quem alterou por último (RN29). */
function autoria(usuario, criando) {
  const momento = agora();
  return criando
    ? { id_pessoa_criacao: usuario.id_pessoa, data_hora_criacao: momento }
    : { id_pessoa_ultima_alteracao: usuario.id_pessoa, data_hora_ultima_alteracao: momento };
}

// Nome e concordância para as mensagens dos avisos.
const NOMES = {
  EVOLUCOES: ['Evolução', 'aprovada'],
  PTDS: ['PTD', 'aprovado'],
  PTGS: ['PTG', 'aprovado'],
  ANAMNESES: ['Anamnese', 'aprovada'],
};

/**
 * Depois de gravar: aviso (se a transição gerou evento) e auditoria INSERT/UPDATE com antes/depois.
 * @param {{ ctx, tabela, id, antes?, depois, evento, paciente }} p  paciente: nome para a mensagem
 */
async function registrar({ ctx, tabela, id, antes = null, depois, evento, paciente }, conexao) {
  await auditoria.registrar(ctx, {
    acao: antes ? auditoria.ACOES.UPDATE : auditoria.ACOES.INSERT, tabela, idRegistro: id, antes, depois,
  }, conexao);
  if (!evento) return;
  const [nome, aprovado] = NOMES[tabela] || ['Documento', 'aprovado'];
  const texto = evento === notificacoes.EVENTOS.DOCUMENTO_APROVADO ? aprovado : 'aguardando aprovação';
  await notificacoes.notificar(ctx, { evento, mensagem: `${nome} de ${paciente}: ${texto}.`, tabela, idRegistro: id }, conexao);
}

/** Abrir um documento clínico grava VIEW (LGPD). */
function registrarLeitura(ctx, tabela, id) {
  return auditoria.registrarAcesso(ctx, tabela, id);
}

module.exports = { SITUACOES, ACOES, transicao, autoria, registrar, registrarLeitura };
