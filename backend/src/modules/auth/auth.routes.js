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

// Senha: mínimo 8 caracteres, com letra e número.
const senhaForte = z.string().min(8, 'Use pelo menos 8 caracteres.').max(200)
  .regex(/[A-Za-z]/, 'Use pelo menos uma letra.').regex(/\d/, 'Use pelo menos um número.');
const esquemaTrocarSenha = z.object({ senha_atual: z.string().min(1, 'Informe a senha atual.'), senha_nova: senhaForte });

// Com login
router.get('/eu', autenticar, authController.eu);
router.post('/senha', autenticar, validate({ body: esquemaTrocarSenha }), authController.trocarSenha);

module.exports = router;
