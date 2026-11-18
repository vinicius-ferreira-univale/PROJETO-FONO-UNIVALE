// Vínculo clínica × exame (N:N, migração 003). O vínculo é configuração: pode ser desfeito.
const db = require('../../config/db');

const clinicasExamesRepository = {
  /** Todos os vínculos com os nomes (a tela monta "exames da clínica" e "clínicas do exame"). */
  async listar() {
    return db.query(
      `SELECT ce.id_clinica_exame, ce.id_clinica, c.clinica, ce.id_exame, e.exame, e.situacao AS situacao_exame
         FROM CLINICAS_EXAMES ce
         JOIN CLINICAS c ON c.id_clinica = ce.id_clinica
         JOIN EXAMES e   ON e.id_exame   = ce.id_exame
        ORDER BY c.clinica, e.exame`,
    );
  },

  async daClinica(idClinica, conexao) {
    const linhas = await db.query('SELECT ce.id_exame FROM CLINICAS_EXAMES ce WHERE ce.id_clinica = ? ORDER BY ce.id_exame', [idClinica], conexao);
    return linhas.map((l) => l.id_exame);
  },

  async substituir(idClinica, idsExames, conexao) {
    await db.query('DELETE FROM CLINICAS_EXAMES WHERE id_clinica = ?', [idClinica], conexao);
    for (const idExame of idsExames) {
      await db.query('INSERT INTO CLINICAS_EXAMES (id_clinica, id_exame) VALUES (?, ?)', [idClinica, idExame], conexao);
    }
  },
};

module.exports = clinicasExamesRepository;
