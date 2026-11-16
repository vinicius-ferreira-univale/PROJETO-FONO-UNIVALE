const { ok } = require('../../shared/http');
const alunosRepository = require('./alunos.repository');

const alunosController = {
  async opcoesProfessores(req, res) {
    return ok(res, await alunosRepository.opcoesProfessores(req.validado.query.busca));
  },

  async opcoes(req, res) {
    return ok(res, await alunosRepository.opcoes(req.validado.query.busca));
  },
};

module.exports = alunosController;
