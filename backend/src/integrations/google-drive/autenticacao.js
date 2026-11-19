// Token de acesso ao Google Drive (P8 ainda aberta: os dois jeitos ficam prontos, escolhidos por GOOGLE_AUTH_MODO).
//  - conta_servico: Drive compartilhado da UNIVALE + conta de serviço (JWT assinado com a chave privada);
//  - oauth: "Meu Drive" de uma conta da clínica (refresh token gerado uma vez pelo dono).
// Sem biblioteca do Google: duas chamadas REST bastam. O token fica em memória até perto de expirar.
const jwt = require('jsonwebtoken');
const { configuracaoGoogle } = require('./configuracao');
const { AppError } = require('../../shared/errors');

const URL_TOKEN = 'https://oauth2.googleapis.com/token';
const ESCOPO = 'https://www.googleapis.com/auth/drive';

let cache = { token: null, expiraEm: 0, credencial: '' };

function falhaConfiguracao(detalhe) {
  return new AppError('O acesso ao Google Drive não está configurado no servidor. Avise o responsável técnico.', 503, 'DRIVE_SEM_CONFIGURACAO', detalhe);
}

function corpoDoPedido(g) {
  if (g.modo === 'oauth') {
    if (!g.oauthClientId || !g.oauthClientSecret || !g.oauthRefreshToken) throw falhaConfiguracao('GOOGLE_OAUTH_* incompleto');
    return new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: g.oauthClientId,
      client_secret: g.oauthClientSecret,
      refresh_token: g.oauthRefreshToken,
    });
  }
  if (g.modo === 'conta_servico') {
    if (!g.contaServicoEmail || !g.contaServicoChave) throw falhaConfiguracao('GOOGLE_SA_* incompleto');
    const agoraSeg = Math.floor(Date.now() / 1000);
    const assertion = jwt.sign(
      { iss: g.contaServicoEmail, scope: ESCOPO, aud: URL_TOKEN, iat: agoraSeg, exp: agoraSeg + 3600 },
      g.contaServicoChave,
      { algorithm: 'RS256' },
    );
    return new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion });
  }
  throw falhaConfiguracao(`GOOGLE_AUTH_MODO desconhecido: ${g.modo}`);
}

/** Token de acesso válido (renova 1 minuto antes de expirar). Só é chamado com a trava ligada. */
async function tokenDeAcesso() {
  const g = await configuracaoGoogle();
  // Credencial trocada na tela Técnico → token novo.
  const credencial = [g.modo, g.contaServicoEmail, g.contaServicoChave.length, g.oauthClientId, g.oauthRefreshToken.slice(-8)].join('|');
  if (cache.token && cache.credencial === credencial && Date.now() < cache.expiraEm - 60_000) return cache.token;
  const resposta = await fetch(URL_TOKEN, { method: 'POST', body: corpoDoPedido(g) });
  const corpo = await resposta.json().catch(() => ({}));
  if (!resposta.ok || !corpo.access_token) {
    console.error('[drive] falha ao obter token', resposta.status, corpo.error, corpo.error_description);
    throw new AppError('Não foi possível conectar ao Google Drive agora. Tente de novo em instantes.', 502, 'DRIVE_FALHOU', `${corpo.error || resposta.status}: ${corpo.error_description || ''}`.trim());
  }
  cache = { token: corpo.access_token, expiraEm: Date.now() + (corpo.expires_in || 3600) * 1000, credencial };
  return cache.token;
}

module.exports = { tokenDeAcesso };
