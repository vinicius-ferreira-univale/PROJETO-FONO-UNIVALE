const { Router } = require('express');
const { validate, z } = require('../../shared/validate');
const { protegido } = require('../../middlewares/exigirPermissao');
const controller = require('./configuracoes.controller');
const { CHAVES } = require('./configuracoes.catalogo');

const router = Router();

router.get('/', ...protegido('CONFIGURACAO_GERENCIAR'), controller.listar);
router.get('/publicas', ...protegido(), controller.publicas);
router.put('/:chave', ...protegido('CONFIGURACAO_GERENCIAR'), validate({
  params: z.object({ chave: z.enum(CHAVES, { error: 'Configuração desconhecida.' }) }),
  body: z.object({ valor: z.string({ error: 'Informe o valor.' }) }), // a regra de cada chave fica no catálogo
}), controller.alterar);

module.exports = router;
