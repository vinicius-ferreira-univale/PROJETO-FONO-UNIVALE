const { Router } = require('express');
const { protegido } = require('../../middlewares/exigirPermissao');
const controller = require('./painel.controller');

const router = Router();

// Professor (escopo TODOS) vê a clínica inteira; aluno (VINCULADOS) vê só os pacientes dele.
router.get('/pendencias', ...protegido('DOCUMENTO_LER'), controller.pendencias);

module.exports = router;
