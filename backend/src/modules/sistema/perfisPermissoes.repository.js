const db = require('../../config/db');

const perfisPermissoesRepository = {
  async listarPerfis(conexao) {
    return db.query('SELECT pf.id_perfil, pf.codigo, pf.descricao FROM PERFIS pf ORDER BY pf.id_perfil', [], conexao);
  },

  async listarPermissoes(conexao) {
    return db.query(
      'SELECT pm.id_permissao, pm.codigo, pm.modulo, pm.descricao, pm.usa_escopo FROM PERMISSOES pm ORDER BY pm.modulo, pm.id_permissao',
      [],
      conexao,
    );
  },

  /** A grade: cada linha é um perfil que tem uma permissão, com o escopo e quem alterou por último. */
  async listarConcessoes(conexao) {
    return db.query(
      `SELECT pp.id_perfil_permissao, pp.id_perfil, pp.id_permissao, pp.escopo, pp.data_hora_alteracao,
              pe.nome_completo AS alterado_por
         FROM PERFIS_PERMISSOES pp
         LEFT JOIN PESSOAS pe ON pe.id_pessoa = pp.id_pessoa_alteracao`,
      [],
      conexao,
    );
  },

  async buscarPerfil(idPerfil, conexao) {
    const [linha] = await db.query('SELECT pf.id_perfil, pf.codigo FROM PERFIS pf WHERE pf.id_perfil = ?', [idPerfil], conexao);
    return linha || null;
  },

  async buscarPermissao(idPermissao, conexao) {
    const [linha] = await db.query(
      'SELECT pm.id_permissao, pm.codigo, pm.usa_escopo FROM PERMISSOES pm WHERE pm.id_permissao = ?',
      [idPermissao],
      conexao,
    );
    return linha || null;
  },

  /** Linha atual do par perfil × permissão, travada para alterar. */
  async buscarConcessao(idPerfil, idPermissao, conexao) {
    const [linha] = await db.query(
      `SELECT pp.id_perfil_permissao, pp.id_perfil, pp.id_permissao, pp.escopo
         FROM PERFIS_PERMISSOES pp
        WHERE pp.id_perfil = ? AND pp.id_permissao = ?
        FOR UPDATE`,
      [idPerfil, idPermissao],
      conexao,
    );
    return linha || null;
  },

  async inserir({ idPerfil, idPermissao, escopo, idPessoa }, conexao) {
    const resultado = await db.query(
      'INSERT INTO PERFIS_PERMISSOES (id_perfil, id_permissao, escopo, id_pessoa_alteracao) VALUES (?, ?, ?, ?)',
      [idPerfil, idPermissao, escopo, idPessoa],
      conexao,
    );
    return resultado.insertId;
  },

  async atualizarEscopo(idPerfilPermissao, { escopo, idPessoa }, conexao) {
    await db.query(
      'UPDATE PERFIS_PERMISSOES SET escopo = ?, id_pessoa_alteracao = ? WHERE id_perfil_permissao = ?',
      [escopo, idPessoa, idPerfilPermissao],
      conexao,
    );
  },

  async remover(idPerfilPermissao, conexao) {
    await db.query('DELETE FROM PERFIS_PERMISSOES WHERE id_perfil_permissao = ?', [idPerfilPermissao], conexao);
  },

  /** Pessoas ativas que ficam com o código (visão C1) — usada para não deixar o sistema sem administrador. */
  async contarPessoasCom(codigoPermissao, conexao) {
    const [linha] = await db.query(
      'SELECT COUNT(DISTINCT v.id_pessoa) AS total FROM VW_PERMISSOES_PESSOA v WHERE v.codigo_permissao = ?',
      [codigoPermissao],
      conexao,
    );
    return Number(linha.total);
  },

  async pessoaTem(idPessoa, codigoPermissao, conexao) {
    const [linha] = await db.query(
      'SELECT 1 AS tem FROM VW_PERMISSOES_PESSOA v WHERE v.id_pessoa = ? AND v.codigo_permissao = ? LIMIT 1',
      [idPessoa, codigoPermissao],
      conexao,
    );
    return Boolean(linha);
  },
};

module.exports = perfisPermissoesRepository;
