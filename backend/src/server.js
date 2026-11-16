// Ponto de entrada: carrega o .env (se existir) e sobe a API.
try {
  process.loadEnvFile(require('node:path').join(__dirname, '..', '.env'));
} catch {
  // Sem .env: usa as variáveis do ambiente e os padrões abaixo.
}

const { criarApp } = require('./app');

const porta = Number(process.env.PORT) || 3001;

criarApp().listen(porta, () => {
  console.log(`APP FONO API ouvindo em http://localhost:${porta}/api (${process.env.NODE_ENV || 'development'})`);
});
