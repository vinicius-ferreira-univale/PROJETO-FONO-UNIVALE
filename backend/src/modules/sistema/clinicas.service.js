// Cadastro de clínicas (RF49). Inativar tira a clínica da agenda nova; atendimentos antigos continuam com ela.
const { withTransaction } = require('../../config/db');
const { notFound } = require('../../shared/errors');
const { mergeDefined } = require('../../shared/utils/objetos');
const auditoria = require('../auditoria/auditoria.service');
const clinicasRepository = require('./clinicas.repository');

const clinicasService = {
  async opcoes() {
    return clinicasRepository.opcoes();
  },

  async listar() {
    return clinicasRepository.listar();
  },

  async criar(dados, ctx) {
    return withTransaction(async (cx) => {
      const id = await clinicasRepository.inserir(dados, cx);
      const criada = await clinicasRepository.buscarPorId(id, cx);
      await auditoria.registrar(ctx, { acao: auditoria.ACOES.INSERT, tabela: 'CLINICAS', idRegistro: id, depois: criada }, cx);
      return criada;
    });
  },

  async atualizar(id, dados, ctx) {
    return withTransaction(async (cx) => {
      const antes = await clinicasRepository.buscarPorId(id, cx);
      if (!antes) throw notFound('Clínica não encontrada.');
      await clinicasRepository.atualizar(id, mergeDefined(antes, dados), cx);
      const depois = await clinicasRepository.buscarPorId(id, cx);
      await auditoria.registrar(ctx, { acao: auditoria.ACOES.UPDATE, tabela: 'CLINICAS', idRegistro: id, antes, depois }, cx);
      return depois;
    });
  },
};

module.exports = clinicasService;
