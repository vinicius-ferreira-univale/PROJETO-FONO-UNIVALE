// Clínicas: lista para seleção (agenda) e cadastro (etapa 6.1, permissão CLINICA_GERENCIAR — migração 001).
const { Router } = require('express');
const { validate, campos, z } = require('../../shared/validate');
const { protegido } = require('../../middlewares/exigirPermissao');
const controller = require('./clinicas.controller');
const examesController = require('./exames.controller');

const router = Router();
const nome = { clinica: campos.textoObrigatorio(50) };

// Qualquer usuário logado pode ver os nomes das clínicas ativas (não é dado de paciente).
router.get('/opcoes', ...protegido(), controller.opcoes);

router.get('/', ...protegido('CLINICA_GERENCIAR'), controller.listar);
router.post('/', ...protegido('CLINICA_GERENCIAR'), validate({ body: z.object(nome) }), controller.criar);
router.put('/:id', ...protegido('CLINICA_GERENCIAR'), validate({
  params: z.object({ id: campos.id }),
  body: z.object(nome).partial().extend({ situacao: z.enum(['ATIVO', 'INATIVO']).optional() }),
}), controller.atualizar);
// Exames que a clínica oferece (ADR-20, migração 003): substitui a lista.
router.put('/:id/exames', ...protegido('CLINICA_GERENCIAR'), validate({
  params: z.object({ id: campos.id }),
  body: z.object({ exames: z.array(campos.id, { error: 'Informe os exames.' }).max(100) }),
}), examesController.definirDaClinica);

module.exports = router;
