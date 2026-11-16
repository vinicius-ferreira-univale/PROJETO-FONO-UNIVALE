// Cliente HTTP único da aplicação. Só os arquivos features/<modulo>/api.js usam isto (via TanStack Query);
// as telas nunca chamam fetch diretamente.
//
// Respostas da API: sucesso { data, meta?, message? } · erro { error: { message, code?, details? } }.
// Autenticação: token de acesso em memória (Authorization: Bearer); renovação por cookie httpOnly (etapa 4.1).

const BASE = '/api';

export class ErroApi extends Error {
  constructor(status, { message, code, details } = {}) {
    super(message || 'Não foi possível concluir. Tente de novo.');
    this.name = 'ErroApi';
    this.status = status;
    this.code = code;
    this.details = details;
  }

  /** Erros por campo vindos da validação: { nome: 'Campo obrigatório.' } */
  get porCampo() {
    if (!Array.isArray(this.details)) return {};
    return Object.fromEntries(this.details.filter((d) => d.campo).map((d) => [d.campo, d.mensagem]));
  }
}

// Ganchos preenchidos pela sessão (features/auth) — mantém este arquivo sem depender do login.
const autenticacao = {
  obterToken: () => null,
  renovar: async () => false, // tenta renovar o token; true se conseguiu
  aoExpirar: () => {}, // sessão perdida: volta para o login
};

export function configurarAutenticacao(ganchos) {
  Object.assign(autenticacao, ganchos);
}

function montarUrl(caminho, params) {
  const url = `${BASE}${caminho}`;
  if (!params) return url;
  const busca = new URLSearchParams();
  for (const [chave, valor] of Object.entries(params)) {
    if (valor === undefined || valor === null || valor === '') continue;
    if (Array.isArray(valor)) valor.forEach((v) => busca.append(chave, v));
    else busca.append(chave, valor);
  }
  const texto = busca.toString();
  return texto ? `${url}?${texto}` : url;
}

async function lerCorpo(resposta) {
  if (resposta.status === 204) return null;
  const tipo = resposta.headers.get('content-type') || '';
  return tipo.includes('application/json') ? resposta.json() : null;
}

async function requisicao(metodo, caminho, { params, body, tentouRenovar = false } = {}) {
  const cabecalhos = { Accept: 'application/json' };
  const token = autenticacao.obterToken();
  if (token) cabecalhos.Authorization = `Bearer ${token}`;
  if (body !== undefined) cabecalhos['Content-Type'] = 'application/json';

  let resposta;
  try {
    resposta = await fetch(montarUrl(caminho, params), {
      method: metodo,
      headers: cabecalhos,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      credentials: 'same-origin',
    });
  } catch {
    throw new ErroApi(0, { message: 'Sem conexão com o servidor. Confira a internet e tente de novo.', code: 'SEM_CONEXAO' });
  }

  // Token de acesso vencido: renova uma vez e repete o pedido.
  if (resposta.status === 401 && !tentouRenovar && caminho !== '/auth/renovar' && caminho !== '/auth/entrar') {
    const renovou = await autenticacao.renovar();
    if (renovou) return requisicao(metodo, caminho, { params, body, tentouRenovar: true });
    autenticacao.aoExpirar();
  }

  const corpo = await lerCorpo(resposta);
  if (!resposta.ok) throw new ErroApi(resposta.status, corpo?.error);
  return corpo; // { data, meta?, message? }
}

export const api = {
  get: (caminho, params) => requisicao('GET', caminho, { params }),
  post: (caminho, body) => requisicao('POST', caminho, { body }),
  put: (caminho, body) => requisicao('PUT', caminho, { body }),
  patch: (caminho, body) => requisicao('PATCH', caminho, { body }),
  delete: (caminho) => requisicao('DELETE', caminho),
};
