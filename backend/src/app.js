// Monta o Express: middlewares globais e rotas de /api.
// Erros padronizados (AppError + errorHandler) entram na etapa 2.3.
const express = require('express');
const healthRoutes = require('./modules/health/health.routes');

function criarApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  app.use('/api/health', healthRoutes);

  // Rota inexistente em /api: resposta no formato padrão de erro.
  app.use('/api', (req, res) => {
    res.status(404).json({ error: { message: 'Rota não encontrada.', code: 'NAO_ENCONTRADO' } });
  });

  return app;
}

module.exports = { criarApp };
