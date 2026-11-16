// Configuração única da API: lê o backend/.env (se existir) e expõe valores já convertidos.
// Nenhum outro arquivo lê process.env diretamente.
const path = require('node:path');

try {
  process.loadEnvFile(path.join(__dirname, '..', '..', '.env'));
} catch {
  // Sem .env: usa as variáveis do ambiente e os padrões abaixo.
}

const nodeEnv = process.env.NODE_ENV || 'development';

const env = {
  nodeEnv,
  producao: nodeEnv === 'production',
  porta: Number(process.env.PORT) || 3001,
  db: {
    host: process.env.DB_HOST || 'localhost',
    porta: Number(process.env.DB_PORT) || 3306,
    usuario: process.env.DB_USER || 'root',
    senha: process.env.DB_PASSWORD || '',
    nome: process.env.DB_NAME || 'clinica_fonoaudiologia',
  },
  // Trava de escrita no Google Drive (HARNESS, regra 6): só "true" liga.
  driveEscritaHabilitada: process.env.DRIVE_ESCRITA_HABILITADA === 'true',
};

// Em produção, nada de padrão silencioso para o banco.
if (env.producao) {
  const faltando = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'].filter((chave) => !process.env[chave]);
  if (faltando.length) {
    throw new Error(`Variáveis obrigatórias ausentes no ambiente: ${faltando.join(', ')}`);
  }
}

module.exports = env;
