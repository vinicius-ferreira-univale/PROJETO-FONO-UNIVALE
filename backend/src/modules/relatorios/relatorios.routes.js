const { Router } = require('express');
const { validate, campos, z } = require('../../shared/validate');
const { protegido } = require('../../middlewares/exigirPermissao');
const controller = require('./relatorios.controller');

const router = Router();
const periodo = z.object({ inicio: campos.data, fim: campos.data });

router.get('/faltas', ...protegido('RELATORIO_VER'), validate({ query: periodo }), controller.faltas);
router.get('/faltas/:idPaciente', ...protegido('RELATORIO_VER'), validate({
  params: z.object({ idPaciente: campos.id }),
  query: periodo,
}), controller.faltasDoPaciente);
router.get('/atendimentos', ...protegido('RELATORIO_VER'), validate({
  query: periodo.extend({
    id_clinica: campos.id.optional(),
    situacao: z.enum(['AGENDADO', 'REALIZADO', 'CANCELADO', 'FALTOU', 'REMARCADO']).optional(),
  }),
}), controller.atendimentos);
router.get('/pacientes', ...protegido('RELATORIO_VER'), validate({ query: periodo }), controller.pacientes);
router.get('/academico', ...protegido('RELATORIO_VER'), validate({ query: periodo }), controller.academico);
router.get('/documentos', ...protegido('RELATORIO_VER'), validate({ query: periodo }), controller.documentos);
router.get('/cancelamentos', ...protegido('RELATORIO_VER'), validate({ query: periodo }), controller.cancelamentos);
router.get('/extensionistas', ...protegido('RELATORIO_VER'), validate({ query: periodo }), controller.extensionistas);

module.exports = router;
