const { withTransaction } = require('../../config/db');
const { notFound } = require('../../shared/errors');
const { limites, meta } = require('../../shared/paginacao');
const { escolher, mergeDefined } = require('../../shared/utils/objetos');
const auditoria = require('../auditoria/auditoria.service');
const pessoasRepository = require('../pessoas/pessoas.repository');
const responsaveisRepository = require('./responsaveis.repository');
const responsaveisPacientesRepository = require('./responsaveisPacientes.repository');

async function obterOuFalhar(idResponsavel, conexao) {
  const responsavel = await responsaveisRepository.buscarPorId(idResponsavel, conexao);
  if (!responsavel) throw notFound('Responsável não encontrado.');
  return responsavel;
}

const responsaveisService = {
  async listar(filtros) {
    const { itens, total } = await responsaveisRepository.listar({ busca: filtros.busca, ...limites(filtros) });
    return { itens, meta: meta(filtros, total) };
  },

  /** Ficha do responsável (CPF, contato, pacientes vinculados): abrir grava VIEW (LGPD). */
  async obter(idResponsavel, ctx) {
    const responsavel = await obterOuFalhar(idResponsavel);
    await auditoria.registrarAcesso(ctx, 'RESPONSAVEIS', idResponsavel);
    return { ...responsavel, pacientes: await responsaveisPacientesRepository.listarDoResponsavel(idResponsavel) };
  },

  async criar(dados, ctx) {
    return withTransaction(async (cx) => {
      const idPessoa = await pessoasRepository.inserir('RESPONSAVEL', dados, cx);
      const idResponsavel = await responsaveisRepository.inserir(idPessoa, cx);
      const criado = await responsaveisRepository.buscarPorId(idResponsavel, cx);
      await auditoria.registrar(ctx, { acao: auditoria.ACOES.INSERT, tabela: 'RESPONSAVEIS', idRegistro: idResponsavel, depois: criado }, cx);
      return criado;
    });
  },

  async atualizar(idResponsavel, dados, ctx) {
    return withTransaction(async (cx) => {
      const antes = await obterOuFalhar(idResponsavel, cx);
      const novo = mergeDefined(escolher(antes, pessoasRepository.CAMPOS), escolher(dados, pessoasRepository.CAMPOS));
      await pessoasRepository.atualizar(antes.id_pessoa, novo, cx);
      if (dados.situacao && dados.situacao !== antes.situacao) {
        await responsaveisRepository.atualizarSituacao(idResponsavel, dados.situacao, cx);
      }
      const depois = await responsaveisRepository.buscarPorId(idResponsavel, cx);
      await auditoria.registrar(ctx, { acao: auditoria.ACOES.UPDATE, tabela: 'RESPONSAVEIS', idRegistro: idResponsavel, antes, depois }, cx);
      return depois;
    });
  },
};

module.exports = responsaveisService;
