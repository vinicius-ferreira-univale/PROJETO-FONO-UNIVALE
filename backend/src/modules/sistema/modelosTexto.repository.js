const db = require('../../config/db');
const { escolher } = require('../../shared/utils/objetos');
const { agora } = require('../../shared/utils/datas');

const CAMPOS = ['nome_botao', 'texto', 'ordem', 'situacao'];

const modelosTextoRepository = {
  async listar({ somenteAtivos }) {
    return db.query(
      `SELECT m.id_modelo_texto, m.nome_botao, m.texto, m.ordem, m.situacao, m.data_hora_criacao, pe.nome_completo AS criado_por
         FROM MODELOS_TEXTO m
         JOIN PESSOAS pe ON pe.id_pessoa = m.id_pessoa_criacao
        ${somenteAtivos ? "WHERE m.situacao = 'ATIVO'" : ''}
        ORDER BY m.ordem, m.nome_botao`,
    );
  },

  async buscarPorId(id, conexao) {
    const [linha] = await db.query(
      'SELECT m.id_modelo_texto, m.nome_botao, m.texto, m.ordem, m.situacao FROM MODELOS_TEXTO m WHERE m.id_modelo_texto = ?',
      [id],
      conexao,
    );
    return linha || null;
  },

  async inserir({ nome_botao, texto, ordem }, idPessoa, conexao) {
    const resultado = await db.query(
      'INSERT INTO MODELOS_TEXTO (nome_botao, texto, ordem, id_pessoa_criacao, data_hora_criacao) VALUES (?, ?, ?, ?, ?)',
      [nome_botao, texto, ordem ?? 0, idPessoa, agora()],
      conexao,
    );
    return resultado.insertId;
  },

  async atualizar(id, dados, conexao) {
    const linha = escolher(dados, CAMPOS);
    const colunas = Object.keys(linha);
    if (!colunas.length) return;
    await db.query(
      `UPDATE MODELOS_TEXTO SET ${colunas.map((c) => `${c} = ?`).join(', ')} WHERE id_modelo_texto = ?`,
      [...colunas.map((c) => linha[c]), id],
      conexao,
    );
  },
};

module.exports = modelosTextoRepository;
