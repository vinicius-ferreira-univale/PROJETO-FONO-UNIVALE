const db = require('../../config/db');

const permissoesRepository = {
  /**
   * Permissões efetivas de uma pessoa ativa (consulta C1). Se o mesmo código vier com TODOS e VINCULADOS, vale TODOS.
   * @returns {Promise<Record<string, 'TODOS'|'VINCULADOS'>>}
   */
  async efetivas(idPessoa) {
    const linhas = await db.query(
      `SELECT codigo_permissao,
              CASE WHEN SUM(escopo = 'TODOS') > 0 THEN 'TODOS' ELSE 'VINCULADOS' END AS escopo
         FROM VW_PERMISSOES_PESSOA
        WHERE id_pessoa = ?
        GROUP BY codigo_permissao`,
      [idPessoa],
    );
    return Object.fromEntries(linhas.map((l) => [l.codigo_permissao, l.escopo]));
  },
};

module.exports = permissoesRepository;
