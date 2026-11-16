const { version } = require('../../../package.json');

const healthController = {
  verificar(req, res) {
    res.json({
      data: {
        status: 'ok',
        servico: 'app-fono-api',
        versao: version,
        data_hora: new Date().toISOString(),
      },
    });
  },
};

module.exports = healthController;
