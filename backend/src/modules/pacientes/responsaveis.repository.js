const db = require('../../config/db');

const SELECT_RESPONSAVEL = `
  SELECT r.id_responsavel, r.id_pessoa, r.situacao,
         pe.nome_completo, pe.cpf, pe.data_nascimento, pe.email, pe.telefone, pe.whatsapp
    FROM RESPONSAVEIS r
    JOIN PESSOAS pe ON pe.id_pessoa = r.id_pessoa`;

const responsaveisRepository = {
  async listar({ busca, limite, deslocamento }) {
    const condicoes = ['1 = 1'];
    const params = [];
    if (busca) {
      const digitos = busca.replace(/\D/g, '');
      condicoes.push(`(pe.nome_completo LIKE ?${digitos ? ' OR pe.cpf LIKE ? OR pe.whatsapp LIKE ? OR pe.telefone LIKE ?' : ''})`);
      params.push(`%${busca}%`);
      if (digitos) params.push(`%${digitos}%`, `%${digitos}%`, `%${digitos}%`);
    }
    const where = condicoes.join(' AND ');
    const [{ total }] = await db.query(
      `SELECT COUNT(*) AS total FROM RESPONSAVEIS r JOIN PESSOAS pe ON pe.id_pessoa = r.id_pessoa WHERE ${where}`,
      params,
    );
    // Na lista, também quantos pacientes cada responsável tem (tela de Responsáveis, 12.4).
    const comContagem = SELECT_RESPONSAVEL.replace(
      'pe.whatsapp',
      'pe.whatsapp, (SELECT COUNT(*) FROM RESPONSAVEIS_PACIENTES rp WHERE rp.id_responsavel = r.id_responsavel) AS pacientes',
    );
    const itens = await db.query(`${comContagem} WHERE ${where} ORDER BY r.situacao, pe.nome_completo LIMIT ? OFFSET ?`, [...params, limite, deslocamento]);
    return { itens, total };
  },

  async buscarPorId(idResponsavel, conexao) {
    const [linha] = await db.query(`${SELECT_RESPONSAVEL} WHERE r.id_responsavel = ?`, [idResponsavel], conexao);
    return linha || null;
  },

  async inserir(idPessoa, conexao) {
    const resultado = await db.query('INSERT INTO RESPONSAVEIS (id_pessoa) VALUES (?)', [idPessoa], conexao);
    return resultado.insertId;
  },

  async atualizarSituacao(idResponsavel, situacao, conexao) {
    await db.query('UPDATE RESPONSAVEIS SET situacao = ? WHERE id_responsavel = ?', [situacao, idResponsavel], conexao);
  },
};

module.exports = responsaveisRepository;
