// Mídias do atendimento: /api/atendimentos/:id/midias (M10).
const { Router } = require('express');
const { validate, campos, z } = require('../../shared/validate');
const { protegido } = require('../../middlewares/exigirPermissao');
const controller = require('./midias.controller');

const router = Router({ mergeParams: true });
const paramId = z.object({ id: campos.id });

// RF40: pasta do atendimento (ou null), para o botão "Abrir pasta no Drive".
router.get('/pasta', ...protegido(['MIDIA_ENVIAR', 'DOCUMENTO_LER']), validate({ params: paramId }), controller.obterPasta);
// RF39: cria a pasta no primeiro envio (ou devolve a existente). Respeita a trava do Drive.
router.post('/pasta', ...protegido('MIDIA_ENVIAR'), validate({ params: paramId }), controller.garantirPasta);

module.exports = router;
