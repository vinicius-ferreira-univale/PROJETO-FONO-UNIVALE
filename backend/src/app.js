// Monta o Express: middlewares globais, rotas de /api e tratamento único de erros.
const express = require('express');
const { errorHandler, naoEncontrado } = require('./middlewares/errorHandler');
const healthRoutes = require('./modules/health/health.routes');
const authRoutes = require('./modules/auth/auth.routes');

function criarApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1); // IP real atrás de proxy (auditoria)
  app.use(express.json({ limit: '1mb' }));

  app.use('/api/health', healthRoutes);
  app.use('/api/auth', authRoutes);

  app.use('/api', naoEncontrado);
  app.use(errorHandler);

  return app;
}

module.exports = { criarApp };
