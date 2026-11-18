// Exames dentro das clínicas (ADR-20, migração 003). Cadastro com CLINICA_GERENCIAR; tudo com auditoria.
const { withTransaction } = require('../../config/db');
const { badRequest, notFound } = require('../../shared/errors');
const { mergeDefined } = require('../../shared/utils/objetos');
const auditoria = require('../auditoria/auditoria.service');
const clinicasRepository = require('./clinicas.repository');
const examesRepository = require('./exames.repository');
const clinicasExamesRepository = require('./clinicasExames.repository');

const examesService = {
  async opcoes() {
    return examesRepository.opcoes();
  },

  /** Exames + vínculos: { exames: [{ …, clinicas: [{ id_clinica, clinica }] }], vinculos }. */
  async listar() {
    const [exames, vinculos] = await Promise.all([examesRepository.listar(), clinicasExamesRepository.listar()]);
    return {
      exames: exames.map((e) => ({
        ...e,
        clinicas: vinculos.filter((v) => v.id_exame === e.id_exame).map(({ id_clinica, clinica }) => ({ id_clinica, clinica })),
      })),
      vinculos,
    };
  },

  async criar(dados, ctx) {
    return withTransaction(async (cx) => {
      const id = await examesRepository.inserir(dados, cx);
      const criado = await examesRepository.buscarPorId(id, cx);
      await auditoria.registrar(ctx, { acao: auditoria.ACOES.INSERT, tabela: 'EXAMES', idRegistro: id, depois: criado }, cx);
      return criado;
    });
  },

  async atualizar(id, dados, ctx) {
    return withTransaction(async (cx) => {
      const antes = await examesRepository.buscarPorId(id, cx);
      if (!antes) throw notFound('Exame não encontrado.');
      await examesRepository.atualizar(id, mergeDefined(antes, dados), cx);
      const depois = await examesRepository.buscarPorId(id, cx);
      await auditoria.registrar(ctx, { acao: auditoria.ACOES.UPDATE, tabela: 'EXAMES', idRegistro: id, antes, depois }, cx);
      return depois;
    });
  },

  /** Define quais exames a clínica oferece (substitui a lista). */
  async definirDaClinica(idClinica, idsExames, ctx) {
    return withTransaction(async (cx) => {
      const clinica = await clinicasRepository.buscarPorId(idClinica, cx);
      if (!clinica) throw notFound('Clínica não encontrada.');
      const unicos = [...new Set(idsExames)];
      const existentes = await examesRepository.existentes(unicos, cx);
      if (existentes.length !== unicos.length) {
        throw badRequest('Algum exame escolhido não existe.', [{ campo: 'exames', mensagem: 'Exame inválido.' }]);
      }
      const antes = await clinicasExamesRepository.daClinica(idClinica, cx);
      await clinicasExamesRepository.substituir(idClinica, unicos, cx);
      await auditoria.registrar(ctx, {
        acao: auditoria.ACOES.UPDATE, tabela: 'CLINICAS_EXAMES', idRegistro: idClinica, antes: { exames: antes }, depois: { exames: unicos },
      }, cx);
      return clinicasExamesRepository.daClinica(idClinica, cx);
    });
  },
};

module.exports = examesService;
