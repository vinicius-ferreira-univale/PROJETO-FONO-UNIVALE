const { Router } = require('express');
const { validate, campos, opcional, z } = require('../../shared/validate');
const { protegido } = require('../../middlewares/exigirPermissao');
const { esquemaPaginacao } = require('../../shared/paginacao');
const { camposPessoa, esquemaPessoa } = require('../pessoas/pessoas.esquemas');
const controller = require('./pacientes.controller');
const ptgsRoutes = require('../ptgs/ptgs.routes');
const anamnesesRoutes = require('../anamneses/anamneses.routes');
const evolucoesRoutes = require('../evolucoes/evolucoes.routes');

const router = Router();

const SITUACOES = ['ATIVO', 'INATIVO', 'ALTA', 'DESLIGADO', 'ARQUIVADO'];
// Lista fechada (12.15): o mesmo texto que a tela mostra. Espelho em frontend/src/lib/dominio.js (GRAUS_PARENTESCO).
const GRAUS_PARENTESCO = ['Mãe', 'Pai', 'Avó', 'Avô', 'Madrasta', 'Padrasto', 'Tia', 'Tio', 'Irmã', 'Irmão',
  'Prima', 'Primo', 'Tutor(a) legal', 'Cônjuge', 'Filha', 'Filho', 'Outro'];

const esquemaPaciente = z.object({
  ...camposPessoa,
  cod_prontuario: opcional(z.string().trim().max(20)), // opcional desde a migração 006
  local_fisico_prontuario: opcional(z.string().trim().max(200)),
  cns: opcional(campos.digitos(15, 15, 'O Cartão Nacional de Saúde tem 15 números.')),
});

const esquemaVinculo = z.object({
  id_responsavel: campos.id.optional(),
  novo: esquemaPessoa.optional(),
  grau_parentesco: opcional(z.enum(GRAUS_PARENTESCO, { error: 'Escolha o grau de parentesco na lista.' })),
  observacao: opcional(z.string().trim().max(500)),
});

const paramId = z.object({ id: campos.id });
const paramVinculo = z.object({ id: campos.id, idVinculo: campos.id });

router.get('/', ...protegido('PACIENTE_VER'), validate({
  query: z.object({ busca: z.string().trim().max(100).optional(), situacao: z.enum(SITUACOES).optional(), ...esquemaPaginacao }),
}), controller.listar);
router.get('/:id', ...protegido('PACIENTE_VER'), validate({ params: paramId }), controller.obter);
router.post('/', ...protegido('PACIENTE_CADASTRAR'), validate({ body: esquemaPaciente }), controller.criar);
router.put('/:id', ...protegido('PACIENTE_CADASTRAR'), validate({ params: paramId, body: esquemaPaciente.partial() }), controller.atualizar);

// Situação do paciente (alta, desligamento…): motivo obrigatório, histórico (RF14, RN11). Permissão da migração 001.
router.put('/:id/situacao', ...protegido('PACIENTE_SITUACAO_ALTERAR'), validate({
  params: paramId,
  body: z.object({
    situacao: z.enum(SITUACOES, { error: 'Situação inválida.' }),
    motivo: z.string().trim().min(3, 'Informe o motivo.').max(500),
  }),
}), controller.mudarSituacao);

// Aluno responsável (com histórico; troca exige motivo)
router.put('/:id/aluno-responsavel', ...protegido('ALUNO_RESPONSAVEL_TROCAR'), validate({
  params: paramId,
  body: z.object({ id_aluno: campos.id, motivo: opcional(z.string().trim().max(500)) }),
}), controller.trocarAlunoResponsavel);

// Responsáveis do paciente
router.post('/:id/responsaveis', ...protegido('RESPONSAVEL_CADASTRAR'), validate({ params: paramId, body: esquemaVinculo }), controller.vincularResponsavel);
router.put('/:id/responsaveis/:idVinculo', ...protegido('RESPONSAVEL_CADASTRAR'), validate({ params: paramVinculo, body: esquemaVinculo.pick({ grau_parentesco: true, observacao: true }) }), controller.atualizarVinculo);
router.delete('/:id/responsaveis/:idVinculo', ...protegido('RESPONSAVEL_CADASTRAR'), validate({ params: paramVinculo }), controller.desvincular);

// Documentos do paciente
router.use('/:id/ptg', ptgsRoutes);
router.use('/:id/anamneses', anamnesesRoutes.doPaciente);
router.use('/:id/evolucoes', evolucoesRoutes.doPaciente);

module.exports = router;
