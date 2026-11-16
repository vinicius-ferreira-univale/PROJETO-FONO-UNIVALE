const { version } = require('../../../package.json');
const db = require('../../config/db');

const healthService = {
  async verificar() {
    const bancoOk = await db.bancoDisponivel();
    return {
      status: bancoOk ? 'ok' : 'degradado',
      servico: 'app-fono-api',
      versao: version,
      banco: bancoOk ? 'ok' : 'indisponivel',
      data_hora: new Date().toISOString(),
    };
  },
};

module.exports = healthService;
