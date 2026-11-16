// Ponto de entrada: sobe a API e fecha o pool do banco ao encerrar.
const env = require('./config/env');
const db = require('./config/db');
const { criarApp } = require('./app');

const servidor = criarApp().listen(env.porta, () => {
  console.log(`APP FONO API ouvindo em http://localhost:${env.porta}/api (${env.nodeEnv})`);
});

function encerrar() {
  servidor.close(async () => {
    await db.encerrar().catch(() => {});
    process.exit(0);
  });
}

process.on('SIGINT', encerrar);
process.on('SIGTERM', encerrar);
