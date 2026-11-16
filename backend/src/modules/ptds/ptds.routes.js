// PTD: /api/atendimentos/:id/ptd (um por atendimento).
const { Router } = require('express');
const { validate, campos, opcional, z } = require('../../shared/validate');
const { protegido } = require('../../middlewares/exigirPermissao');
const controller = require('./ptds.controller');

const router = Router({ mergeParams: true });
const paramId = z.object({ id: campos.id });
const textoLongo = opcional(z.string().max(20000));

router.get('/', ...protegido('DOCUMENTO_LER'), validate({ params: paramId }), controller.obter);

router.put('/', ...protegido(['DOCUMENTO_EDITAR', 'DOCUMENTO_APROVAR']), validate({
  params: paramId,
  body: z.object({
    diagnostico_fonoaudiologico: opcional(z.string().trim().max(500)),
    alteracao: textoLongo,
    objetivo_especifico: textoLongo,
    estrategia: textoLongo,
    resultado: textoLongo,
    referencia: textoLongo,
    acao: z.enum(['SALVAR_RASCUNHO', 'ENVIAR', 'APROVAR'], { error: 'Ação inválida.' }),
  }),
}), controller.salvar);

module.exports = router;
