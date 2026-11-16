const db = require('../../config/db');
const { agora } = require('../../shared/utils/datas');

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
};

module.exports = notificacoesRepository;
