// Anamneses: lista/criação em /api/pacientes/:id/anamneses; leitura/edição em /api/anamneses/:id.
const { Router } = require('express');
const { validate, campos, z } = require('../../shared/validate');
const { protegido } = require('../../middlewares/exigirPermissao');
const controller = require('./anamneses.controller');

const TIPOS = ['TRIAGEM_INFANTIL_MO', 'TRIAGEM_ADULTO', 'ANAMNESE_VOCAL', 'ANAMNESE_LINGUAGEM_INFANTIL'];
const paramId = z.object({ id: campos.id });
const acao = z.enum(['SALVAR_RASCUNHO', 'ENVIAR', 'APROVAR'], { error: 'Ação inválida.' });
const resposta = z.record(z.string(), z.unknown(), { error: 'Respostas em formato inválido.' });
const editar = ['DOCUMENTO_EDITAR', 'DOCUMENTO_APROVAR'];

/** Montado em /api/pacientes/:id/anamneses */
const doPaciente = Router({ mergeParams: true });
doPaciente.get('/', ...protegido('DOCUMENTO_LER'), validate({ params: paramId }), controller.listar);
doPaciente.post('/', ...protegido(editar), validate({
  params: paramId,
  body: z.object({ tipo_formulario: z.enum(TIPOS), data_avaliacao: campos.data, id_atendimento: campos.id.optional(), resposta, acao }),
}), controller.criar);

/** Montado em /api/anamneses */
const porId = Router();
porId.get('/:id', ...protegido('DOCUMENTO_LER'), validate({ params: paramId }), controller.obter);
porId.put('/:id', ...protegido(editar), validate({
  params: paramId,
  body: z.object({ data_avaliacao: campos.data.optional(), resposta: resposta.optional(), acao }),
}), controller.atualizar);

// Inativar (12.15, migração 006): anamnese salva nunca é apagada; fica INATIVO com motivo, quem e quando.
porId.post('/:id/inativar', ...protegido(editar), validate({
  params: paramId,
  body: z.object({ motivo: campos.textoObrigatorio(500) }),
}), controller.inativar);

module.exports = { doPaciente, porId };
