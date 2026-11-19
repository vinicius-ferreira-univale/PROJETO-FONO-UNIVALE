// Login, renovação e dados da sessão (docs/modulos/m01-acesso-e-permissoes.md).
const jwt = require('jsonwebtoken');
const env = require('../../config/env');
const { unauthorized, forbidden, conflict, badRequest } = require('../../shared/errors');
const { conferir, gerarHash } = require('../../shared/senha');
const auditoria = require('../auditoria/auditoria.service');
const loginsRepository = require('./logins.repository');
const permissoesRepository = require('./permissoes.repository');

const MSG_CREDENCIAIS = 'E-mail ou senha incorretos.';
const MSG_SESSAO = 'Sua sessão terminou. Entre de novo.';

// Hash qualquer para gastar o mesmo tempo quando o e-mail não existe (não revela quais e-mails têm conta).
let hashFicticio;
async function conferirFicticio(senha) {
  hashFicticio = hashFicticio || (await gerarHash('senha-ficticia-para-tempo-constante'));
  await conferir(senha, hashFicticio);
}

function gerarTokens(conta) {
  const dados = { sub: String(conta.id_pessoa), perfil: conta.perfil };
  return {
    tokenAcesso: jwt.sign(dados, env.auth.segredoAcesso, { expiresIn: env.auth.validadeAcesso }),
    tokenRenovacao: jwt.sign({ ...dados, tipo: 'renovacao' }, env.auth.segredoRenovacao, { expiresIn: `${env.auth.diasRenovacao}d` }),
  };
}

/** Dados do usuário logado que a API e as telas usam. */
async function montarUsuario(conta) {
  const perfis = [conta.perfil];
  if (conta.perfil === 'PROFESSOR' && (await loginsRepository.ehCoordenador(conta.id_pessoa))) perfis.push('COORDENADOR');
  const permissoes = await permissoesRepository.efetivas(conta.id_pessoa);
  if (permissoes.SISTEMA_TECNICO) perfis.push('TECNICO'); // perfil extra da pessoa (PESSOAS_PERFIS, migração 009)
  return {
    id_pessoa: conta.id_pessoa,
    nome: conta.nome_completo,
    email: conta.email_login,
    perfil: conta.perfil,
    perfis,
    id_categoria: conta.id_categoria, // id_professor, id_aluno ou id_funcionario
    permissoes,
  };
}

function exigirAtiva(conta) {
  if (conta.situacao === 'ATIVO') return;
  throw forbidden(conta.situacao === 'BLOQUEADO'
    ? 'Usuário bloqueado. Procure a coordenação da clínica.'
    : 'Usuário inativo. Procure a coordenação da clínica.');
}

const authService = {
  async entrar({ email, senha }, ctx) {
    const contas = await loginsRepository.buscarPorEmail(email);
    if (!contas.length) {
      await conferirFicticio(senha);
      await auditoria.registrar(ctx, { acao: auditoria.ACOES.LOGIN_FALHA, tabela: 'VW_LOGINS', depois: { email } });
      throw unauthorized(MSG_CREDENCIAIS);
    }

    const validas = [];
    for (const conta of contas) {
      if (await conferir(senha, conta.senha_hash)) validas.push(conta);
    }
    if (!validas.length) {
      await auditoria.registrar(
        { ...ctx, idPessoa: contas.length === 1 ? contas[0].id_pessoa : null },
        { acao: auditoria.ACOES.LOGIN_FALHA, tabela: 'VW_LOGINS', depois: { email } },
      );
      throw unauthorized(MSG_CREDENCIAIS);
    }
    if (validas.length > 1) {
      throw conflict('Este e-mail está ligado a mais de um cadastro. Procure a coordenação da clínica.');
    }

    const conta = validas[0];
    const ctxPessoa = { ...ctx, idPessoa: conta.id_pessoa };
    try {
      exigirAtiva(conta);
    } catch (erro) {
      await auditoria.registrar(ctxPessoa, { acao: auditoria.ACOES.LOGIN_FALHA, tabela: 'VW_LOGINS', depois: { email, situacao: conta.situacao } });
      throw erro;
    }

    await loginsRepository.registrarAcesso(conta.perfil, conta.id_categoria);
    await auditoria.registrar(ctxPessoa, { acao: auditoria.ACOES.LOGIN, tabela: 'VW_LOGINS', idRegistro: conta.id_pessoa, depois: { perfil: conta.perfil } });
    return { usuario: await montarUsuario(conta), ...gerarTokens(conta) };
  },

  /** Troca o token de renovação (cookie) por um novo par de tokens, se a conta continua ativa. */
  async renovar(tokenRenovacao) {
    let dados;
    try {
      dados = jwt.verify(tokenRenovacao, env.auth.segredoRenovacao);
    } catch {
      throw unauthorized(MSG_SESSAO);
    }
    if (dados.tipo !== 'renovacao') throw unauthorized(MSG_SESSAO);
    const conta = await loginsRepository.buscarConta(Number(dados.sub), dados.perfil);
    if (!conta || conta.situacao !== 'ATIVO') throw unauthorized(MSG_SESSAO);
    return { usuario: await montarUsuario(conta), ...gerarTokens(conta) };
  },

  /** Troca da própria senha: confere a atual antes. */
  async trocarSenha(usuario, { senha_atual, senha_nova }, ctx) {
    const hash = await loginsRepository.buscarHash(usuario.perfil, usuario.id_categoria);
    if (!(await conferir(senha_atual, hash))) {
      const erro = badRequest('A senha atual não confere.', [{ campo: 'senha_atual', mensagem: 'A senha atual não confere.' }]);
      erro.code = 'SENHA_ATUAL_INCORRETA';
      throw erro;
    }
    if (senha_atual === senha_nova) {
      throw badRequest('A nova senha precisa ser diferente da atual.', [{ campo: 'senha_nova', mensagem: 'Use uma senha diferente da atual.' }]);
    }
    await loginsRepository.atualizarSenha(usuario.perfil, usuario.id_categoria, await gerarHash(senha_nova));
    await auditoria.registrar(ctx, {
      acao: auditoria.ACOES.UPDATE, tabela: loginsRepository.CATEGORIAS[usuario.perfil].tabela, idRegistro: usuario.id_categoria,
      depois: { alteracao: 'senha trocada pelo próprio usuário' },
    });
  },

  /** Usuário do token de acesso, conferido no banco a cada pedido (bloqueado perde o acesso na hora). */
  async usuarioDoToken(tokenAcesso) {
    let dados;
    try {
      dados = jwt.verify(tokenAcesso, env.auth.segredoAcesso);
    } catch (erro) {
      const e = unauthorized(erro.name === 'TokenExpiredError' ? MSG_SESSAO : 'Faça login para continuar.');
      if (erro.name === 'TokenExpiredError') e.code = 'TOKEN_EXPIRADO';
      throw e;
    }
    const conta = await loginsRepository.buscarConta(Number(dados.sub), dados.perfil);
    if (!conta) throw unauthorized(MSG_SESSAO);
    exigirAtiva(conta);
    return montarUsuario(conta);
  },
};

module.exports = authService;
