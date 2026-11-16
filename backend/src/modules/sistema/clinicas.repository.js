// Clínicas ("exames", ADR-05): seleção na agenda e cadastro (etapa 6.1). Não se apaga: inativa.
const db = require('../../config/db');
const { escolher } = require('../../shared/utils/objetos');

const CAMPOS = ['clinica', 'situacao'];

const clinicasRepository = {
  async opcoes() {
    return db.query("SELECT c.id_clinica, c.clinica FROM CLINICAS c WHERE c.situacao = 'ATIVO' ORDER BY c.clinica");
  },

  /** Todas, com quantos atendimentos usam cada uma (para a tela de cadastro). */
  async listar() {
    return db.query(
      `SELECT c.id_clinica, c.clinica, c.situacao,
              (SELECT COUNT(*) FROM ATENDIMENTOS_CLINICAS ac WHERE ac.id_clinica = c.id_clinica) AS atendimentos
         FROM CLINICAS c
        ORDER BY c.situacao, c.clinica`,
    );
  },

  async buscarPorId(id, conexao) {
    const [linha] = await db.query('SELECT c.id_clinica, c.clinica, c.situacao FROM CLINICAS c WHERE c.id_clinica = ?', [id], conexao);
    return linha || null;
  },

  async inserir({ clinica }, conexao) {
    const resultado = await db.query('INSERT INTO CLINICAS (clinica) VALUES (?)', [clinica], conexao);
    return resultado.insertId;
  },

  async atualizar(id, dados, conexao) {
    const linha = escolher(dados, CAMPOS);
    const colunas = Object.keys(linha);
    if (!colunas.length) return;
    await db.query(
      `UPDATE CLINICAS SET ${colunas.map((c) => `${c} = ?`).join(', ')} WHERE id_clinica = ?`,
      [...colunas.map((c) => linha[c]), id],
      conexao,
    );
  },

  /** Quantas das clínicas informadas existem e estão ativas. */
  async contarAtivas(ids, conexao) {
    if (!ids.length) return 0;
    const [{ total }] = await db.query(
      `SELECT COUNT(*) AS total FROM CLINICAS c WHERE c.situacao = 'ATIVO' AND c.id_clinica IN (${ids.map(() => '?').join(', ')})`,
      ids,
      conexao,
    );
    return total;
  },
};

module.exports = clinicasRepository;
