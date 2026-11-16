// Seleção de alunos em outras telas (aluno responsável, equipe do atendimento).
// O cadastro completo da equipe entra na etapa 4.4.
const { Router } = require('express');
const { validate, z } = require('../../shared/validate');
const { protegido } = require('../../middlewares/exigirPermissao');
const controller = require('./alunos.controller');

const router = Router();

router.get('/opcoes', ...protegido(['ALUNO_RESPONSAVEL_TROCAR', 'EQUIPE_GERENCIAR', 'ACADEMICO_GERENCIAR']), validate({
  query: z.object({ busca: z.string().trim().max(100).optional() }),
}), controller.opcoes);

// Professores para escolher (supervisor): GET /api/alunos/professores-opcoes.
router.get('/professores-opcoes', ...protegido('EQUIPE_GERENCIAR'), validate({
  query: z.object({ busca: z.string().trim().max(100).optional() }),
}), controller.opcoesProfessores);

module.exports = router;
