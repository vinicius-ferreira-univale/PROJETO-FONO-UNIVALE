// Permissões por perfil (RF04): GET /api/permissoes e PUT /api/permissoes/:idPerfil/:idPermissao.
const { Router } = require('express');
const { validate, campos, z } = require('../../shared/validate');
const { protegido } = require('../../middlewares/exigirPermissao');
const controller = require('./perfisPermissoes.controller');

const router = Router();

router.get('/', ...protegido('PERMISSAO_GERENCIAR'), controller.grade);
// escopo null = retirar a permissão do perfil
router.put('/:idPerfil/:idPermissao', ...protegido('PERMISSAO_GERENCIAR'), validate({
  params: z.object({ idPerfil: campos.id, idPermissao: campos.id }),
  body: z.object({ escopo: z.enum(['TODOS', 'VINCULADOS'], { error: 'Escopo inválido.' }).nullable() }),
}), controller.definir);

module.exports = router;
