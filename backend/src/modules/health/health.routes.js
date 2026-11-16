const { Router } = require('express');
const healthController = require('./health.controller');

const router = Router();

// Pública: usada para saber se a API está no ar (o banco entra na etapa 2.2).
router.get('/', healthController.verificar);

module.exports = router;
