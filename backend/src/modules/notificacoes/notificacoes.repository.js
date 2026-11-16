const db = require('../../config/db');
const { agora } = require('../../shared/utils/datas');

// RN45: sem perfil de destino = todos; com perfil = só quem tem aquele perfil na sessão (o coordenador também vê COORDENADOR).
const VISIVEL = (perfis) => `(n.id_perfil_destino IS NULL OR pf.codigo IN (${perfis.map(() => '?').join(', ')}))`;

// Onde abrir o registro de origem: evolução e PTD abrem no atendimento; PTG na ficha do paciente.
const ID_DESTINO = `
  CASE n.tabela_ref
    WHEN 'EVOLUCOES' THEN (SELECT e.id_atendimento FROM EVOLUCOES e WHERE e.id_evolucao = n.id_ref)
    WHEN 'PTDS'      THEN (SELECT p.id_atendimento FROM PTDS p WHERE p.id_ptd = n.id_ref)
    WHEN 'PTGS'      THEN (SELECT g.id_paciente FROM PTGS g WHERE g.id_ptg = n.id_ref)
    ELSE n.id_ref
  END`;

const notificacoesRepository = {
  /** perfilDestino: código do perfil (ex.: 'ALUNO') ou null para todos. */
  async inserir({ tipo_evento, mensagem, tabela_ref, id_ref, perfilDestino, id_pessoa_autor }, conexao) {
    const resultado = await db.query(
      `INSERT INTO NOTIFICACOES (tipo_evento, mensagem, tabela_ref, id_ref, id_perfil_destino, id_pessoa_autor, data_hora)
       VALUES (?, ?, ?, ?, (SELECT pf.id_perfil FROM PERFIS pf WHERE pf.codigo = ?), ?, ?)`,
      [tipo_evento, mensagem.slice(0, 255), tabela_ref ?? null, id_ref ?? null, perfilDestino ?? null, id_pessoa_autor, agora()],
      conexao,
    );
    return resultado.insertId;
  },

  /** C8: quadro da pessoa, mais recentes primeiro, com "nova" e o destino do link. */
  async listar({ idPessoa, perfis, somenteNovas, limite, deslocamento }) {
    const filtroNovas = somenteNovas ? 'AND nl.id_notificacao_leitura IS NULL' : '';
    const base = `
        FROM NOTIFICACOES n
        JOIN PESSOAS pa ON pa.id_pessoa = n.id_pessoa_autor
        LEFT JOIN PERFIS pf ON pf.id_perfil = n.id_perfil_destino
        LEFT JOIN NOTIFICACOES_LEITURAS nl ON nl.id_notificacao = n.id_notificacao AND nl.id_pessoa = ?
       WHERE ${VISIVEL(perfis)} ${filtroNovas}`;
    const params = [idPessoa, ...perfis];
    const [{ total }] = await db.query(`SELECT COUNT(*) AS total ${base}`, params);
    const itens = await db.query(
      `SELECT n.id_notificacao, n.tipo_evento, n.mensagem, n.tabela_ref, ${ID_DESTINO} AS id_destino, n.data_hora,
              pf.codigo AS perfil_destino, pa.nome_completo AS autor,
              (nl.id_notificacao_leitura IS NULL) AS nova
         ${base}
        ORDER BY n.data_hora DESC, n.id_notificacao DESC
        LIMIT ? OFFSET ?`,
      [...params, limite, deslocamento],
    );
    return { total, itens };
  },

  async contarNovas({ idPessoa, perfis }) {
    const [{ total }] = await db.query(
      `SELECT COUNT(*) AS total
         FROM NOTIFICACOES n
         LEFT JOIN PERFIS pf ON pf.id_perfil = n.id_perfil_destino
         LEFT JOIN NOTIFICACOES_LEITURAS nl ON nl.id_notificacao = n.id_notificacao AND nl.id_pessoa = ?
        WHERE ${VISIVEL(perfis)} AND nl.id_notificacao_leitura IS NULL`,
      [idPessoa, ...perfis],
    );
    return total;
  },

  async visivel({ idNotificacao, perfis }) {
    const [linha] = await db.query(
      `SELECT n.id_notificacao FROM NOTIFICACOES n
         LEFT JOIN PERFIS pf ON pf.id_perfil = n.id_perfil_destino
        WHERE n.id_notificacao = ? AND ${VISIVEL(perfis)}`,
      [idNotificacao, ...perfis],
    );
    return Boolean(linha);
  },

  /** Marca como lida; ler de novo não muda nada (a UNIQUE garante uma leitura por pessoa). */
  async marcarLida({ idNotificacao, idPessoa }, conexao) {
    await db.query(
      `INSERT INTO NOTIFICACOES_LEITURAS (id_notificacao, id_pessoa, data_hora_leitura) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE id_notificacao_leitura = id_notificacao_leitura`,
      [idNotificacao, idPessoa, agora()],
      conexao,
    );
  },

  /** Marca como lidas todas as que a pessoa vê e ainda não leu. */
  async marcarTodasLidas({ idPessoa, perfis }) {
    const resultado = await db.query(
      `INSERT INTO NOTIFICACOES_LEITURAS (id_notificacao, id_pessoa, data_hora_leitura)
       SELECT n.id_notificacao, ?, ?
         FROM NOTIFICACOES n
         LEFT JOIN PERFIS pf ON pf.id_perfil = n.id_perfil_destino
         LEFT JOIN NOTIFICACOES_LEITURAS nl ON nl.id_notificacao = n.id_notificacao AND nl.id_pessoa = ?
        WHERE ${VISIVEL(perfis)} AND nl.id_notificacao_leitura IS NULL`,
      [idPessoa, agora(), idPessoa, ...perfis],
    );
    return resultado.affectedRows;
  },
};

module.exports = notificacoesRepository;
