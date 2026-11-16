// Clínicas: só a lista para seleção (agenda). O cadastro completo entra na etapa 6.1.
const { Router } = require('express');
const { protegido } = require('../../middlewares/exigirPermissao');
const atendimentosController = require('../atendimentos/atendimentos.controller');

const router = Router();

// Qualquer usuário logado pode ver os nomes das clínicas ativas (não é dado de paciente).
router.get('/opcoes', ...protegido(), atendimentosController.clinicasOpcoes);

module.exports = router;
