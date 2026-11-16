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
  // Sessão: token de acesso curto (Bearer) + token de renovação em cookie httpOnly.
  auth: {
    segredoAcesso: process.env.JWT_SEGREDO || 'dev-somente-local-troque-em-producao',
    segredoRenovacao: process.env.JWT_SEGREDO_RENOVACAO || 'dev-renovacao-somente-local-troque',
    validadeAcesso: process.env.JWT_VALIDADE || '15m',
    diasRenovacao: Number(process.env.SESSAO_DIAS) || 7,
  },
  // Trava de escrita no Google Drive (HARNESS, regra 6): só "true" liga.
  driveEscritaHabilitada: process.env.DRIVE_ESCRITA_HABILITADA === 'true',
};

// Em produção, nada de padrão silencioso para o banco nem para os segredos da sessão.
if (env.producao) {
  const faltando = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME', 'JWT_SEGREDO', 'JWT_SEGREDO_RENOVACAO']
    .filter((chave) => !process.env[chave]);
  if (faltando.length) {
    throw new Error(`Variáveis obrigatórias ausentes no ambiente: ${faltando.join(', ')}`);
  }
  // Segredos fracos ou repetidos permitem forjar sessões: a API não sobe.
  const { segredoAcesso, segredoRenovacao } = env.auth;
  if (segredoAcesso.length < 32 || segredoRenovacao.length < 32 || segredoAcesso === segredoRenovacao) {
    throw new Error('JWT_SEGREDO e JWT_SEGREDO_RENOVACAO precisam ter 32+ caracteres e ser diferentes entre si.');
  }
  if (env.driveEscritaHabilitada) console.warn('[env] Escrita no Google Drive LIGADA (DRIVE_ESCRITA_HABILITADA=true).');
}

module.exports = env;
