const { Router } = require('express');
const { validate, campos, z } = require('../../shared/validate');
const { protegido } = require('../../middlewares/exigirPermissao');
const { esquemaPaginacao } = require('../../shared/paginacao');
const { esquemaPessoa } = require('../pessoas/pessoas.esquemas');
const controller = require('./responsaveis.controller');

const router = Router();
const paramId = z.object({ id: campos.id });

router.get('/', ...protegido('RESPONSAVEL_CADASTRAR'), validate({
  query: z.object({ busca: z.string().trim().max(100).optional(), ...esquemaPaginacao }),
}), controller.listar);
router.get('/:id', ...protegido('RESPONSAVEL_CADASTRAR'), validate({ params: paramId }), controller.obter);
router.post('/', ...protegido('RESPONSAVEL_CADASTRAR'), validate({ body: esquemaPessoa }), controller.criar);
router.put('/:id', ...protegido('RESPONSAVEL_CADASTRAR'), validate({
  params: paramId,
  body: esquemaPessoa.partial().extend({ situacao: z.enum(['ATIVO', 'INATIVO']).optional() }),
}), controller.atualizar);

module.exports = router;
