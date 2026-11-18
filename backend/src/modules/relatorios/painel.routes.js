const { Router } = require('express');
const { protegido } = require('../../middlewares/exigirPermissao');
const controller = require('./painel.controller');

const router = Router();

// Professor (escopo TODOS) vê a clínica inteira; aluno (VINCULADOS) vê só os pacientes dele.
router.get('/pendencias', ...protegido('DOCUMENTO_LER'), controller.pendencias);
// Dashboard (12.6): coordenação e secretaria (RELATORIO_VER), no escopo de quem pede.
router.get('/indicadores', ...protegido('RELATORIO_VER'), controller.indicadores);

module.exports = router;
