// Exames (ADR-20, migração 003): /api/exames. Mesma permissão do cadastro de clínicas.
const { Router } = require('express');
const { validate, campos, z } = require('../../shared/validate');
const { protegido } = require('../../middlewares/exigirPermissao');
const controller = require('./exames.controller');

const router = Router();
// Sem .default() (Zod 4 aplica default dentro do .partial()).
const descricao = z.string().trim().max(500).nullish().transform((v) => (v === '' ? null : v));
const esquema = z.object({ exame: campos.textoObrigatorio(100), descricao });

router.get('/opcoes', ...protegido(), controller.opcoes);
router.get('/', ...protegido('CLINICA_GERENCIAR'), controller.listar);
router.post('/', ...protegido('CLINICA_GERENCIAR'), validate({ body: esquema }), controller.criar);
router.put('/:id', ...protegido('CLINICA_GERENCIAR'), validate({
  params: z.object({ id: campos.id }),
  body: esquema.partial().extend({ situacao: z.enum(['ATIVO', 'INATIVO']).optional() }),
}), controller.atualizar);

module.exports = router;
