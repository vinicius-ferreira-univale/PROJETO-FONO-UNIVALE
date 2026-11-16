// Evolução: /api/atendimentos/:id/evolucao (uma por atendimento) e a folha do paciente: /api/pacientes/:id/evolucoes/folha.
const { Router } = require('express');
const { validate, campos, z } = require('../../shared/validate');
const { protegido } = require('../../middlewares/exigirPermissao');
const controller = require('./evolucoes.controller');

const router = Router({ mergeParams: true });
const paramId = z.object({ id: campos.id });

router.get('/', ...protegido('DOCUMENTO_LER'), validate({ params: paramId }), controller.obter);

// Aprovar exige DOCUMENTO_APROVAR e perfil professor (conferido no núcleo de documentos).
router.put('/', ...protegido(['DOCUMENTO_EDITAR', 'DOCUMENTO_APROVAR']), validate({
  params: paramId,
  body: z.object({
    texto: z.string().trim().min(1, 'Escreva a evolução.').max(20000),
    acao: z.enum(['SALVAR_RASCUNHO', 'ENVIAR', 'APROVAR'], { error: 'Ação inválida.' }),
    autores: z.array(campos.id).max(20).optional(),
  }),
}), controller.salvar);

// Folha de evolução do paciente (impressão, RF25): só evoluções aprovadas.
const doPaciente = Router({ mergeParams: true });
doPaciente.get('/folha', ...protegido('DOCUMENTO_LER'), validate({ params: paramId }), controller.folha);

module.exports = { porAtendimento: router, doPaciente };
