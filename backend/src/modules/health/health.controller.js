const healthService = require('./health.service');

const healthController = {
  // 200 com o banco no ar; 503 se o banco não responde (a API em si está de pé).
  async verificar(req, res) {
    const data = await healthService.verificar();
    res.status(data.banco === 'ok' ? 200 : 503).json({ data });
  },
};

module.exports = healthController;
