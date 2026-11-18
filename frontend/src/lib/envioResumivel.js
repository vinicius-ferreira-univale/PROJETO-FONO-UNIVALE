// Envio resumível direto para o Google Drive (M10, RNF05): o arquivo vai do aparelho para o Google em partes,
// sem passar pelo servidor do portal. Se a conexão cair, `retomar` pergunta ao Google até onde chegou e continua.
// XMLHttpRequest só aqui: o fetch não informa o progresso do envio. Dados da nossa API continuam via TanStack Query.

const PARTE = 8 * 1024 * 1024; // 8 MB (múltiplo de 256 KB, exigência do Google)

class ErroEnvio extends Error {
  constructor(mensagem, { retomavel, enviado }) {
    super(mensagem);
    this.retomavel = retomavel;
    this.enviado = enviado;
  }
}

function put(url, { corpo, contentRange, onProgresso, sinal }) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url);
    xhr.setRequestHeader('Content-Range', contentRange);
    if (onProgresso) xhr.upload.onprogress = (e) => onProgresso(e.loaded);
    xhr.onload = () => resolve({ status: xhr.status, range: xhr.getResponseHeader('Range'), texto: xhr.responseText });
    xhr.onerror = () => reject(new Error('rede'));
    xhr.onabort = () => reject(new Error('cancelado'));
    sinal?.addEventListener('abort', () => xhr.abort(), { once: true });
    xhr.send(corpo ?? null);
  });
}

/** "bytes=0-1048575" → 1048576 (próximo byte a enviar). */
const proximoByte = (range) => (range ? Number(range.split('-')[1]) + 1 : null);

function concluido(r) {
  try {
    return JSON.parse(r.texto); // { id, name, parents… }
  } catch {
    return {};
  }
}

async function enviarAPartirDe(url, arquivo, inicio, { onProgresso, sinal }) {
  const total = arquivo.size;
  let enviado = inicio;
  while (enviado < total) {
    const fim = Math.min(enviado + PARTE, total);
    let r;
    try {
      r = await put(url, {
        corpo: arquivo.slice(enviado, fim),
        contentRange: `bytes ${enviado}-${fim - 1}/${total}`,
        onProgresso: (n) => onProgresso?.(Math.min(enviado + n, total), total),
        sinal,
      });
    } catch (e) {
      if (e.message === 'cancelado') throw new ErroEnvio('Envio cancelado.', { retomavel: true, enviado });
      throw new ErroEnvio('A conexão caiu. Toque em "Retomar" quando a internet voltar.', { retomavel: true, enviado });
    }
    if (r.status === 200 || r.status === 201) {
      onProgresso?.(total, total);
      return concluido(r);
    }
    if (r.status === 308) {
      enviado = proximoByte(r.range) ?? fim;
      onProgresso?.(enviado, total);
    } else if (r.status >= 500) {
      throw new ErroEnvio('O Drive ficou indisponível no meio do envio. Toque em "Retomar".', { retomavel: true, enviado });
    } else {
      // 404/410: a sessão de envio expirou (dura cerca de uma semana) — precisa começar de novo.
      throw new ErroEnvio('Este envio expirou. Remova e envie o arquivo de novo.', { retomavel: false, enviado });
    }
  }
  return {};
}

/** Envia o arquivo inteiro para a URL da sessão. Devolve o arquivo criado no Drive ({ id, … }). */
export function enviarResumivel(url, arquivo, opcoes = {}) {
  return enviarAPartirDe(url, arquivo, 0, opcoes);
}

/** Pergunta ao Google até onde o arquivo chegou e continua dali. */
export async function retomarEnvio(url, arquivo, opcoes = {}) {
  let r;
  try {
    r = await put(url, { contentRange: `bytes */${arquivo.size}` });
  } catch {
    throw new ErroEnvio('Ainda sem conexão. Tente de novo em instantes.', { retomavel: true, enviado: 0 });
  }
  if (r.status === 200 || r.status === 201) return concluido(r);
  if (r.status !== 308) throw new ErroEnvio('Este envio expirou. Remova e envie o arquivo de novo.', { retomavel: false, enviado: 0 });
  return enviarAPartirDe(url, arquivo, proximoByte(r.range) ?? 0, opcoes);
}
