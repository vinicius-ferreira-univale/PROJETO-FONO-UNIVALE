const { ok, created } = require('../../shared/http');
const auditoria = require('../auditoria/auditoria.service');
const academicoService = require('./academico.service');

const { periodos, grupos, matriculas } = academicoService;

const academicoController = {
  listarPeriodos: async (req, res) => ok(res, await periodos.listar()),
  criarPeriodo: async (req, res) => created(res, await periodos.criar(req.body, auditoria.contexto(req)), { message: 'Período letivo criado.' }),
  atualizarPeriodo: async (req, res) => ok(res, await periodos.atualizar(req.validado.params.id, req.body, auditoria.contexto(req)), { message: 'Período letivo atualizado.' }),

  listarGrupos: async (req, res) => ok(res, await grupos.listar()),
  criarGrupo: async (req, res) => created(res, await grupos.criar(req.body, auditoria.contexto(req)), { message: 'Grupo criado.' }),
  atualizarGrupo: async (req, res) => ok(res, await grupos.atualizar(req.validado.params.id, req.body, auditoria.contexto(req)), { message: 'Grupo atualizado.' }),

  listarMatriculas: async (req, res) => ok(res, await matriculas.listar(req.validado.params.id)),
  async matricular(req, res) {
    const r = await matriculas.matricular({ ...req.body, id_periodo_letivo: req.validado.params.id }, auditoria.contexto(req));
    return created(res, r.matricula, { message: r.trocou ? 'Aluno trocado de grupo.' : 'Aluno matriculado.' });
  },
  finalizarMatricula: async (req, res) => ok(
    res,
    await matriculas.finalizar(req.validado.params.id, req.body.situacao, auditoria.contexto(req)),
    { message: 'Matrícula atualizada.' },
  ),
};

module.exports = academicoController;
