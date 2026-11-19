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
  // Chave que cifra os segredos guardados no banco (credenciais do Google salvas na tela Técnico — ADR-32).
  chaveConfiguracao: process.env.CONFIG_CHAVE || '',
  // Acesso ao Google (P8): conta de serviço (Drive compartilhado) ou OAuth de uma conta da clínica.
  // Desde a ADR-32 o técnico pode salvar tudo na tela Técnico (cifrado no banco); o .env vale para o que não foi salvo.
  google: {
    modo: process.env.GOOGLE_AUTH_MODO || 'conta_servico',
    contaServicoEmail: process.env.GOOGLE_SA_EMAIL || '',
    // No .env a chave vem numa linha só, com "\n" escrito no lugar das quebras.
    contaServicoChave: (process.env.GOOGLE_SA_CHAVE_PRIVADA || '').replace(/\\n/g, '\n'),
    oauthClientId: process.env.GOOGLE_OAUTH_CLIENT_ID || '',
    oauthClientSecret: process.env.GOOGLE_OAUTH_CLIENT_SECRET || '',
    oauthRefreshToken: process.env.GOOGLE_OAUTH_REFRESH_TOKEN || '',
  },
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
