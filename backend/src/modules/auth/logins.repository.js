// Login das três categorias que acessam o sistema (view VW_LOGINS) e dados da sessão.
const db = require('../../config/db');
const { agora } = require('../../shared/utils/datas');

// Perfil → tabela/PK da categoria (lista fechada: nunca montar nome de tabela com texto vindo do cliente).
const CATEGORIAS = {
  PROFESSOR: { tabela: 'PROFESSORES', pk: 'id_professor' },
  ALUNO: { tabela: 'ALUNOS', pk: 'id_aluno' },
  FUNCIONARIO: { tabela: 'FUNCIONARIOS', pk: 'id_funcionario' },
};

const loginsRepository = {
  CATEGORIAS,

  /** Todas as contas com este e-mail (o banco não impede o mesmo e-mail em categorias diferentes — RN04). */
  async buscarPorEmail(email) {
    return db.query(
      `SELECT l.perfil, l.id_pessoa, l.id_categoria, l.email_login, l.senha_hash, l.situacao, p.nome_completo
         FROM VW_LOGINS l
         JOIN PESSOAS p ON p.id_pessoa = l.id_pessoa
        WHERE l.email_login = ?`,
      [email],
    );
  },

  /** A conta da sessão (para conferir a cada pedido se ainda está ativa). */
  async buscarConta(idPessoa, perfil) {
    const [conta] = await db.query(
      `SELECT l.perfil, l.id_pessoa, l.id_categoria, l.email_login, l.situacao, p.nome_completo
         FROM VW_LOGINS l
         JOIN PESSOAS p ON p.id_pessoa = l.id_pessoa
        WHERE l.id_pessoa = ? AND l.perfil = ?`,
      [idPessoa, perfil],
    );
    return conta || null;
  },

  /** true se o professor é coordenador (soma o perfil COORDENADOR). */
  async ehCoordenador(idPessoa) {
    const [linha] = await db.query('SELECT coordenador FROM PROFESSORES WHERE id_pessoa = ?', [idPessoa]);
    return Boolean(linha?.coordenador);
  },

  async buscarHash(perfil, idCategoria) {
    const categoria = CATEGORIAS[perfil];
    if (!categoria) return null;
    const [linha] = await db.query(`SELECT senha_hash FROM ${categoria.tabela} WHERE ${categoria.pk} = ?`, [idCategoria]);
    return linha?.senha_hash ?? null;
  },

  async atualizarSenha(perfil, idCategoria, senhaHash, conexao) {
    const categoria = CATEGORIAS[perfil];
    await db.query(`UPDATE ${categoria.tabela} SET senha_hash = ? WHERE ${categoria.pk} = ?`, [senhaHash, idCategoria], conexao);
  },

  async registrarAcesso(perfil, idCategoria) {
    const categoria = CATEGORIAS[perfil];
    if (!categoria) return;
    await db.query(`UPDATE ${categoria.tabela} SET ultimo_acesso = ? WHERE ${categoria.pk} = ?`, [agora(), idCategoria]);
  },
};

module.exports = loginsRepository;
