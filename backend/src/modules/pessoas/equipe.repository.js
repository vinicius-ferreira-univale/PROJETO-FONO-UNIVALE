// Equipe com login (professores, alunos, funcionários): o subtipo de PESSOAS de cada categoria.
// Tabela e colunas vêm deste mapa fechado (nunca do cliente).
const db = require('../../config/db');
const { escolher } = require('../../shared/utils/objetos');

const CATEGORIAS = Object.freeze({
  PROFESSOR: { tabela: 'PROFESSORES', pk: 'id_professor', proprios: ['registro_crfa', 'coordenador'] },
  ALUNO: { tabela: 'ALUNOS', pk: 'id_aluno', proprios: ['ra'] },
  FUNCIONARIO: { tabela: 'FUNCIONARIOS', pk: 'id_funcionario', proprios: ['cargo'] },
});

// Lista unificada: um identificador por categoria (CRFa, RA ou cargo) para diferenciar homônimos.
const UNIAO = `
  SELECT 'PROFESSOR' AS tipo, p.id_professor AS id, p.id_pessoa, p.email_login, p.situacao, p.ultimo_acesso,
         p.registro_crfa AS identificador, p.coordenador
    FROM PROFESSORES p
  UNION ALL
  SELECT 'ALUNO', a.id_aluno, a.id_pessoa, a.email_login, a.situacao, a.ultimo_acesso, a.ra, 0
    FROM ALUNOS a
  UNION ALL
  SELECT 'FUNCIONARIO', f.id_funcionario, f.id_pessoa, f.email_login, f.situacao, f.ultimo_acesso, f.cargo, 0
    FROM FUNCIONARIOS f`;

const equipeRepository = {
  CATEGORIAS,

  async listar({ tipo, busca, situacao, limite, deslocamento }) {
    const condicoes = [];
    const params = [];
    if (tipo) { condicoes.push('e.tipo = ?'); params.push(tipo); }
    if (situacao) { condicoes.push('e.situacao = ?'); params.push(situacao); }
    if (busca) {
      condicoes.push('(pe.nome_completo LIKE ? OR e.email_login LIKE ? OR e.identificador LIKE ? OR pe.cpf = ?)');
      params.push(`%${busca}%`, `%${busca}%`, `%${busca}%`, busca.replace(/\D/g, ''));
    }
    const where = condicoes.length ? `WHERE ${condicoes.join(' AND ')}` : '';
    const base = `FROM (${UNIAO}) e JOIN PESSOAS pe ON pe.id_pessoa = e.id_pessoa ${where}`;
    const [{ total }] = await db.query(`SELECT COUNT(*) AS total ${base}`, params);
    const itens = await db.query(
      `SELECT e.tipo, e.id, e.id_pessoa, e.email_login, e.situacao, e.ultimo_acesso, e.identificador, e.coordenador,
              pe.nome_completo, pe.telefone
         ${base}
        ORDER BY pe.nome_completo, e.tipo
        LIMIT ? OFFSET ?`,
      [...params, limite, deslocamento],
    );
    return { total, itens };
  },

  /** Ficha de um membro: pessoa + subtipo (sem o hash da senha). */
  async buscar(tipo, id, conexao) {
    const { tabela, pk, proprios } = CATEGORIAS[tipo];
    const [linha] = await db.query(
      `SELECT '${tipo}' AS tipo, s.${pk} AS id, s.id_pessoa, s.email_login, s.situacao, s.ultimo_acesso,
              ${proprios.map((c) => `s.${c}`).join(', ')},
              pe.nome_completo, pe.cpf, pe.data_nascimento, pe.email, pe.telefone, pe.whatsapp, pe.tipo_pessoa
         FROM ${tabela} s
         JOIN PESSOAS pe ON pe.id_pessoa = s.id_pessoa
        WHERE s.${pk} = ?`,
      [id],
      conexao,
    );
    return linha || null;
  },

  /** Quem já usa este e-mail de login, em qualquer categoria (RN04). */
  async donosDoEmail(email, conexao) {
    return db.query('SELECT l.perfil AS tipo, l.id_categoria AS id FROM VW_LOGINS l WHERE l.email_login = ?', [email], conexao);
  },

  async inserir(tipo, idPessoa, dados, senhaHash, conexao) {
    const { tabela, proprios } = CATEGORIAS[tipo];
    const linha = escolher(dados, proprios);
    const colunas = ['id_pessoa', 'email_login', 'senha_hash', ...Object.keys(linha)];
    const resultado = await db.query(
      `INSERT INTO ${tabela} (${colunas.join(', ')}) VALUES (${colunas.map(() => '?').join(', ')})`,
      [idPessoa, dados.email_login, senhaHash, ...Object.values(linha)],
      conexao,
    );
    return resultado.insertId;
  },

  /** Atualiza só colunas permitidas do subtipo (próprias + email_login + situacao). */
  async atualizar(tipo, id, dados, conexao) {
    const { tabela, pk, proprios } = CATEGORIAS[tipo];
    const linha = escolher(dados, [...proprios, 'email_login', 'situacao']);
    const colunas = Object.keys(linha);
    if (!colunas.length) return;
    await db.query(
      `UPDATE ${tabela} SET ${colunas.map((c) => `${c} = ?`).join(', ')} WHERE ${pk} = ?`,
      [...colunas.map((c) => linha[c]), id],
      conexao,
    );
  },

  async gravarSenha(tipo, id, senhaHash, conexao) {
    const { tabela, pk } = CATEGORIAS[tipo];
    await db.query(`UPDATE ${tabela} SET senha_hash = ? WHERE ${pk} = ?`, [senhaHash, id], conexao);
  },
};

module.exports = equipeRepository;
