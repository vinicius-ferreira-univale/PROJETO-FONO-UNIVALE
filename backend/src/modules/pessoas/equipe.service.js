// Equipe (docs/modulos/m02-cadastros.md, m01): professores, alunos e funcionários com login.
// PESSOAS + subtipo na mesma transação (RN01/P14); e-mail de login único entre as categorias (RN04/P11).
const { withTransaction } = require('../../config/db');
const { badRequest, conflict, forbidden, notFound } = require('../../shared/errors');
const { limites, meta } = require('../../shared/paginacao');
const { mergeDefined } = require('../../shared/utils/objetos');
const { gerarHash } = require('../../shared/senha');
const auditoria = require('../auditoria/auditoria.service');
const pessoasRepository = require('./pessoas.repository');
const equipeRepository = require('./equipe.repository');

const { CATEGORIAS } = equipeRepository;

async function exigirEmailLivre(email, proprio, cx) {
  const donos = await equipeRepository.donosDoEmail(email, cx);
  const outro = donos.find((d) => !(proprio && d.tipo === proprio.tipo && d.id === proprio.id));
  if (outro) {
    throw conflict('Este e-mail de login já é usado por outro cadastro.', [{ campo: 'email_login', mensagem: 'E-mail de login já em uso.' }]);
  }
}

/** Só quem administra permissões (coordenação) define quem é coordenador: evita alguém se dar poderes. */
function exigirPodeDefinirCoordenador(usuario, dados) {
  if (dados.coordenador !== undefined && !usuario.permissoes?.PERMISSAO_GERENCIAR) {
    throw forbidden('Só a coordenação pode definir quem é coordenador.');
  }
}

async function obterOuFalhar(tipo, id, cx) {
  const membro = await equipeRepository.buscar(tipo, id, cx);
  if (!membro) throw notFound('Cadastro não encontrado.');
  return membro;
}

const equipeService = {
  async listar(filtros) {
    const { itens, total } = await equipeRepository.listar({ ...filtros, ...limites(filtros) });
    return { itens: itens.map((m) => ({ ...m, coordenador: Boolean(m.coordenador) })), meta: meta(filtros, total) };
  },

  obter: (tipo, id) => obterOuFalhar(tipo, id),

  async criar(usuario, { tipo, senha, ...dados }, ctx) {
    if (tipo === 'PROFESSOR') exigirPodeDefinirCoordenador(usuario, dados);
    return withTransaction(async (cx) => {
      await exigirEmailLivre(dados.email_login, null, cx);
      const idPessoa = await pessoasRepository.inserir(tipo, dados, cx);
      const id = await equipeRepository.inserir(tipo, idPessoa, dados, await gerarHash(senha), cx);
      const criado = await equipeRepository.buscar(tipo, id, cx);
      await auditoria.registrar(ctx, { acao: auditoria.ACOES.INSERT, tabela: CATEGORIAS[tipo].tabela, idRegistro: id, depois: criado }, cx);
      return criado;
    });
  },

  async atualizar(usuario, tipo, id, dados, ctx) {
    if (tipo === 'PROFESSOR') exigirPodeDefinirCoordenador(usuario, dados);
    return withTransaction(async (cx) => {
      const antes = await obterOuFalhar(tipo, id, cx);
      if (dados.email_login && dados.email_login !== antes.email_login) await exigirEmailLivre(dados.email_login, { tipo, id }, cx);
      const novo = mergeDefined(antes, dados);
      await pessoasRepository.atualizar(antes.id_pessoa, novo, cx);
      await equipeRepository.atualizar(tipo, id, { ...novo, situacao: undefined }, cx);
      const depois = await equipeRepository.buscar(tipo, id, cx);
      await auditoria.registrar(ctx, { acao: auditoria.ACOES.UPDATE, tabela: CATEGORIAS[tipo].tabela, idRegistro: id, antes, depois }, cx);
      return depois;
    });
  },

  /** RF03: ativar, inativar ou bloquear o acesso. Bloqueado perde o acesso no pedido seguinte. */
  async mudarSituacao(usuario, tipo, id, situacao, ctx) {
    return withTransaction(async (cx) => {
      const antes = await obterOuFalhar(tipo, id, cx);
      if (antes.id_pessoa === usuario.id_pessoa && situacao !== 'ATIVO') throw badRequest('Você não pode bloquear ou inativar o próprio acesso.');
      await equipeRepository.atualizar(tipo, id, { situacao }, cx);
      const depois = await equipeRepository.buscar(tipo, id, cx);
      await auditoria.registrar(ctx, {
        acao: auditoria.ACOES.UPDATE, tabela: CATEGORIAS[tipo].tabela, idRegistro: id, antes: { situacao: antes.situacao }, depois: { situacao },
      }, cx);
      return depois;
    });
  },

  /** RF05: redefinir a senha (ex.: aluno esqueceu). Senha nunca vai para o log. */
  async redefinirSenha(tipo, id, senha, ctx) {
    return withTransaction(async (cx) => {
      await obterOuFalhar(tipo, id, cx);
      await equipeRepository.gravarSenha(tipo, id, await gerarHash(senha), cx);
      await auditoria.registrar(ctx, {
        acao: auditoria.ACOES.UPDATE, tabela: CATEGORIAS[tipo].tabela, idRegistro: id, depois: { senha: 'redefinida pelo administrador' },
      }, cx);
      return { id };
    });
  },
};

module.exports = equipeService;
