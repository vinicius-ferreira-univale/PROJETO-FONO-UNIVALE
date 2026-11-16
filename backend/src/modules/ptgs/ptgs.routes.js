// PTG: /api/pacientes/:id/ptg (um por paciente).
const { Router } = require('express');
const { validate, campos, opcional, z } = require('../../shared/validate');
const { protegido } = require('../../middlewares/exigirPermissao');
const controller = require('./ptgs.controller');

const router = Router({ mergeParams: true });
const paramId = z.object({ id: campos.id });
const textoLongo = opcional(z.string().max(20000));

router.get('/', ...protegido('DOCUMENTO_LER'), validate({ params: paramId }), controller.obter);

router.put('/', ...protegido(['DOCUMENTO_EDITAR', 'DOCUMENTO_APROVAR']), validate({
  params: paramId,
  body: z.object({
    data_avaliacao: opcional(campos.data),
    hipotese_diagnostica: opcional(z.string().trim().max(500)),
    alteracao: textoLongo,
    objetivo_especifico: textoLongo,
    estrategia: textoLongo,
    acao: z.enum(['SALVAR_RASCUNHO', 'ENVIAR', 'APROVAR'], { error: 'Ação inválida.' }),
  }),
}), controller.salvar);

module.exports = router;
