const { Router } = require('express');
const { validate, campos, z } = require('../../shared/validate');
const { protegido } = require('../../middlewares/exigirPermissao');
const { esquemaPaginacao } = require('../../shared/paginacao');
const controller = require('./notificacoes.controller');

const router = Router();

// O quadro é de todo usuário logado; abrir o registro de origem continua exigindo a permissão dele.
router.get('/', ...protegido(), validate({
  query: z.object({ ...esquemaPaginacao, novas: z.enum(['0', '1']).transform((v) => v === '1').optional() }),
}), controller.listar);
router.get('/novas', ...protegido(), controller.contarNovas);
router.put('/lidas', ...protegido(), controller.marcarTodasLidas);
router.put('/:id/lida', ...protegido(), validate({ params: z.object({ id: campos.id }) }), controller.marcarLida);

module.exports = router;
