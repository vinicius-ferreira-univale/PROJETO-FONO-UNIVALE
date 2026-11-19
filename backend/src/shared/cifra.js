// Cifra de segredos guardados no banco (ADR-32): AES-256-GCM com chave derivada de CONFIG_CHAVE (só no .env).
// Formato gravado: "v1:" + base64(iv 12 bytes | tag 16 bytes | texto cifrado). Sem CONFIG_CHAVE, nada é cifrado.
const crypto = require('node:crypto');
const env = require('../config/env');
const { AppError } = require('./errors');

const PREFIXO = 'v1:';

function chave() {
  if (!env.chaveConfiguracao) {
    throw new AppError('Defina CONFIG_CHAVE no .env do servidor (uma frase longa e secreta) para guardar credenciais. Avise o responsável técnico.', 503, 'CONFIG_CHAVE_AUSENTE');
  }
  return crypto.createHash('sha256').update(env.chaveConfiguracao, 'utf8').digest();
}

const cifrado = (valor) => typeof valor === 'string' && valor.startsWith(PREFIXO);

function cifrar(texto) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', chave(), iv);
  const corpo = Buffer.concat([c.update(String(texto), 'utf8'), c.final()]);
  return PREFIXO + Buffer.concat([iv, c.getAuthTag(), corpo]).toString('base64');
}

/** Decifra; valor que não está cifrado volta como está. Chave errada → erro claro (não devolve lixo). */
function decifrar(valor) {
  if (!cifrado(valor)) return valor;
  const dados = Buffer.from(valor.slice(PREFIXO.length), 'base64');
  try {
    const d = crypto.createDecipheriv('aes-256-gcm', chave(), dados.subarray(0, 12));
    d.setAuthTag(dados.subarray(12, 28));
    return Buffer.concat([d.update(dados.subarray(28)), d.final()]).toString('utf8');
  } catch (erro) {
    if (erro instanceof AppError) throw erro;
    throw new AppError('Não foi possível ler uma credencial guardada: a CONFIG_CHAVE do servidor mudou. Cadastre a credencial de novo na tela Técnico.', 503, 'CONFIG_CHAVE_INVALIDA');
  }
}

module.exports = { cifrar, decifrar, cifrado };
