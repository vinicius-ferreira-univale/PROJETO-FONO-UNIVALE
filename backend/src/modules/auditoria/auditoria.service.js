// Trilha de auditoria (LGPD — docs/modulos/transversal-auditoria-lgpd.md).
// Único caminho para gravar em LOGS_AUDITORIA: nunca SQL solto nos outros módulos.
const logsAuditoriaRepository = require('./logsAuditoria.repository');

const ACOES = Object.freeze({
  INSERT: 'INSERT',
  UPDATE: 'UPDATE',
  DELETE: 'DELETE',
  LOGIN: 'LOGIN',
  LOGIN_FALHA: 'LOGIN_FALHA',
  VIEW: 'VIEW',
  MIDIA_ENVIADA: 'MIDIA_ENVIADA',
});

// Nunca guardar segredos no log.
const CAMPOS_SENSIVEIS = ['senha', 'senha_hash', 'token', 'refresh_token'];

function limpar(registro) {
  if (registro === undefined || registro === null) return null;
  if (typeof registro !== 'object') return JSON.stringify(registro);
  const copia = { ...registro };
  for (const campo of CAMPOS_SENSIVEIS) delete copia[campo];
  return JSON.stringify(copia);
}

/** Quem e de onde, a partir da requisição (req.usuario é preenchido pela autenticação). */
function contexto(req) {
  return {
    idPessoa: req?.usuario?.id_pessoa ?? null,
    ip: req?.ip ?? null,
  };
}

const auditoriaService = {
  ACOES,
  contexto,

  /**
   * Grava um evento. Dentro de uma transação, passe a `conexao`: se a auditoria falhar, a operação inteira é desfeita.
   * @param {{ idPessoa?: number, ip?: string }} ctx  use auditoriaService.contexto(req)
   * @param {{ acao: string, tabela: string, idRegistro?: number, antes?: object, depois?: object }} evento
   */
  async registrar(ctx, { acao, tabela, idRegistro = null, antes, depois }, conexao) {
    return logsAuditoriaRepository.inserir(
      {
        id_pessoa: ctx?.idPessoa ?? null,
        acao,
        tabela,
        id_registro: idRegistro,
        dado_anterior: limpar(antes),
        dado_posterior: limpar(depois),
        ip: ctx?.ip ?? null,
      },
      conexao,
    );
  },

  /**
   * Registra que alguém ABRIU um documento clínico ou a ficha do paciente (VIEW).
   * Não interrompe a leitura se o log falhar, mas avisa no console.
   */
  async registrarAcesso(ctx, tabela, idRegistro) {
    try {
      await auditoriaService.registrar(ctx, { acao: ACOES.VIEW, tabela, idRegistro });
    } catch (erro) {
      console.error('[auditoria] falha ao registrar VIEW', tabela, idRegistro, erro.message);
    }
  },
};

module.exports = auditoriaService;
