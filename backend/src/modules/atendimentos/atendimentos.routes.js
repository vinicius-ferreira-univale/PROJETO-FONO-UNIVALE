const { Router } = require('express');
const { validate, campos, z } = require('../../shared/validate');
const { protegido } = require('../../middlewares/exigirPermissao');
const controller = require('./atendimentos.controller');
const evolucoesRoutes = require('../evolucoes/evolucoes.routes');
const ptdsRoutes = require('../ptds/ptds.routes');

const router = Router();

const SITUACOES = ['AGENDADO', 'REALIZADO', 'CANCELADO', 'FALTOU', 'REMARCADO'];
const paramId = z.object({ id: campos.id });
// '2026-11-12 14:00' ou '2026-11-12T14:00' → '2026-11-12 14:00:00'
const dataHora = campos.dataHora.transform((v) => `${v.replace('T', ' ').slice(0, 16)}:00`);
const listaClinicas = z.array(campos.id, { error: 'Escolha as clínicas.' }).min(1, 'Escolha pelo menos uma clínica.').max(10);
const justificativa = (obrigatoria) => (obrigatoria
  ? z.string().trim().min(3, 'Informe a justificativa.').max(500)
  : z.string().trim().max(500).optional());

router.get('/', ...protegido('PACIENTE_VER'), validate({
  query: z.object({
    inicio: campos.data,
    fim: campos.data,
    id_clinica: campos.id.optional(),
    id_professor: campos.id.optional(),
    id_aluno: campos.id.optional(),
    id_paciente: campos.id.optional(),
    situacao: z.enum(SITUACOES).optional(),
  }),
}), controller.agenda);
router.get('/:id', ...protegido('PACIENTE_VER'), validate({ params: paramId }), controller.obter);

router.post('/', ...protegido('ATENDIMENTO_AGENDAR'), validate({
  body: z.object({ id_paciente: campos.id, data_hora_agendada: dataHora, clinicas: listaClinicas }),
}), controller.agendar);
router.put('/:id/remarcar', ...protegido('ATENDIMENTO_AGENDAR'), validate({
  params: paramId, body: z.object({ data_hora_agendada: dataHora, justificativa: justificativa(false) }),
}), controller.remarcar);
router.put('/:id/cancelar', ...protegido('ATENDIMENTO_AGENDAR'), validate({
  params: paramId, body: z.object({ justificativa: justificativa(true) }),
}), controller.cancelar);
router.put('/:id/clinicas', ...protegido('ATENDIMENTO_AGENDAR'), validate({
  params: paramId, body: z.object({ clinicas: listaClinicas }),
}), controller.trocarClinicas);

// Documentos do atendimento
router.use('/:id/evolucao', evolucoesRoutes.porAtendimento);
router.use('/:id/ptd', ptdsRoutes);

module.exports = router;
