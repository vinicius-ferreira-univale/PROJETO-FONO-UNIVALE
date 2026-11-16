const { Router } = require('express');
const healthController = require('./health.controller');

const router = Router();

// Pública: diz se a API e o banco estão no ar.
router.get('/', healthController.verificar);

module.exports = router;
