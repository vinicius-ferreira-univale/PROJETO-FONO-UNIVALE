const { Router } = require('express');
const { validate, campos, z } = require('../../shared/validate');
const { protegido } = require('../../middlewares/exigirPermissao');
const controller = require('./atendimentos.controller');
const evolucoesRoutes = require('../evolucoes/evolucoes.routes');
const ptdsRoutes = require('../ptds/ptds.routes');
const midiasRoutes = require('../midias/midias.routes');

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
// RN24: faltas não justificadas do paciente no semestre (mostradas ao agendar). Antes de '/:id'.
router.get('/faltas', ...protegido('PACIENTE_VER'), validate({
  query: z.object({ id_paciente: campos.id, data: campos.data.optional() }),
}), controller.faltasDoPaciente);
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

// Equipe, realização e falta (etapa 6.3). EQUIPE_GERENCIAR usa escopo (aluno só nos seus pacientes, se receber a permissão — P2).
const paramParticipante = z.object({ id: campos.id, idParticipante: campos.id });
const TIPOS_PARTICIPACAO = ['EXECUTOU', 'ACOMPANHOU', 'SUPERVISIONOU'];
const observacao = z.string().trim().max(500).nullish().transform((v) => (v === '' ? null : v));
router.post('/:id/equipe', ...protegido('EQUIPE_GERENCIAR'), validate({
  params: paramId,
  body: z.object({
    id_aluno: campos.id.optional(),
    id_professor: campos.id.optional(),
    tipo_participacao: z.enum(TIPOS_PARTICIPACAO, { error: 'Escolha a participação.' }),
    observacao,
  }).refine((d) => Boolean(d.id_aluno) !== Boolean(d.id_professor), { message: 'Escolha um aluno ou um professor.', path: ['id_aluno'] }),
}), controller.incluirParticipante);
router.put('/:id/equipe/:idParticipante', ...protegido('EQUIPE_GERENCIAR'), validate({
  params: paramParticipante,
  body: z.object({ tipo_participacao: z.enum(TIPOS_PARTICIPACAO).optional(), observacao: observacao.optional() }),
}), controller.alterarParticipante);
router.delete('/:id/equipe/:idParticipante', ...protegido('EQUIPE_GERENCIAR'), validate({ params: paramParticipante }), controller.removerParticipante);
router.put('/:id/realizar', ...protegido('EQUIPE_GERENCIAR'), validate({
  params: paramId, body: z.object({ data_hora_atendimento: dataHora.optional() }),
}), controller.realizar);
router.put('/:id/falta', ...protegido('FALTA_REGISTRAR'), validate({
  params: paramId,
  body: z.object({ justificada: z.boolean({ error: 'Informe se a falta é justificada.' }), justificativa: justificativa(false) }),
}), controller.registrarFalta);

// Documentos do atendimento
router.use('/:id/evolucao', evolucoesRoutes.porAtendimento);
router.use('/:id/ptd', ptdsRoutes);
router.use('/:id/midias', midiasRoutes);

module.exports = router;
