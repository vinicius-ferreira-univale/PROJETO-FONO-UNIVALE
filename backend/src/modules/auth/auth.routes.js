const { Router } = require('express');
const { validate, z } = require('../../shared/validate');
const { autenticar } = require('../../middlewares/autenticar');
const authController = require('./auth.controller');

const router = Router();

const esquemaEntrar = z.object({
  email: z.string().trim().toLowerCase().email('Informe um e-mail válido.'),
  senha: z.string().min(1, 'Informe a senha.').max(200),
});

// Públicas
router.post('/entrar', validate({ body: esquemaEntrar }), authController.entrar);
router.post('/renovar', authController.renovar);
router.post('/sair', authController.sair);

// Com login
router.get('/eu', autenticar, authController.eu);

module.exports = router;
