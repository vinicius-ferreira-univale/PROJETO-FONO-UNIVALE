// Configuração efetiva do Google Drive (ADR-32): o que o técnico salvou na tela Técnico (CONFIGURACOES, segredos
// cifrados) vale primeiro; o que não foi salvo vem do .env. Cache curto; a tela invalida ao salvar.
const env = require('../../config/env');
const { decifrar } = require('../../shared/cifra');
const configuracoesRepository = require('../../modules/sistema/configuracoes.repository');

const CHAVES = [
  'drive_escrita_habilitada', 'google_auth_modo', 'google_sa_email', 'google_sa_chave_privada',
  'google_oauth_client_id', 'google_oauth_client_secret', 'google_oauth_refresh_token',
];
const VALIDADE_MS = 30_000;
let cache = { valor: null, ate: 0 };

/** @returns {Promise<{ escritaHabilitada, modo, contaServicoEmail, contaServicoChave, oauthClientId, oauthClientSecret, oauthRefreshToken, origem }>} */
async function configuracaoGoogle() {
  if (cache.valor && Date.now() < cache.ate) return cache.valor;
  const linhas = await configuracoesRepository.listar(CHAVES);
  const banco = Object.fromEntries(linhas.map((l) => [l.chave, l.valor]));
  const ler = (chave) => (banco[chave] ? decifrar(banco[chave]) : null);
  const g = env.google;
  const valor = {
    escritaHabilitada: banco.drive_escrita_habilitada ? banco.drive_escrita_habilitada === 'sim' : env.driveEscritaHabilitada,
    modo: ler('google_auth_modo') || g.modo,
    contaServicoEmail: ler('google_sa_email') || g.contaServicoEmail,
    contaServicoChave: ler('google_sa_chave_privada') || g.contaServicoChave,
    oauthClientId: ler('google_oauth_client_id') || g.oauthClientId,
    oauthClientSecret: ler('google_oauth_client_secret') || g.oauthClientSecret,
    oauthRefreshToken: ler('google_oauth_refresh_token') || g.oauthRefreshToken,
    origem: Object.keys(banco).length ? 'sistema' : 'env',
  };
  cache = { valor, ate: Date.now() + VALIDADE_MS };
  return valor;
}

/** Chamado ao salvar uma configuração técnica: a próxima leitura busca de novo. */
function invalidar() {
  cache = { valor: null, ate: 0 };
}

module.exports = { configuracaoGoogle, invalidar, CHAVES };
