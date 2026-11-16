const { Router } = require('express');
const { validate, campos, z } = require('../../shared/validate');
const { protegido } = require('../../middlewares/exigirPermissao');
const controller = require('./modelosTexto.controller');

const router = Router();

const esquema = z.object({
  nome_botao: campos.textoObrigatorio(50),
  texto: z.string().trim().min(1, 'Escreva o texto do modelo.').max(5000),
  ordem: z.coerce.number().int().min(0).max(999),
});
// Atenção (Zod 4): `.default()` também vale dentro de `.partial()`; por isso o padrão fica só no esquema de criação.
const esquemaCriar = esquema.extend({ ordem: esquema.shape.ordem.default(0) });

// Quem escreve evolução precisa ver os botões; quem gerencia vê também os inativos (?todos=1).
router.get('/', ...protegido(['DOCUMENTO_EDITAR', 'MODELO_TEXTO_GERENCIAR']), validate({
  query: z.object({ todos: z.enum(['0', '1']).transform((v) => v === '1').optional() }),
}), controller.listar);
router.post('/', ...protegido('MODELO_TEXTO_GERENCIAR'), validate({ body: esquemaCriar }), controller.criar);
router.put('/:id', ...protegido('MODELO_TEXTO_GERENCIAR'), validate({
  params: z.object({ id: campos.id }),
  body: esquema.partial().extend({ situacao: z.enum(['ATIVO', 'INATIVO']).optional() }),
}), controller.atualizar);

module.exports = router;
