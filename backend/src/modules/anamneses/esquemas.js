// Leitura dos esquemas de formulário (pasta formularios/ na raiz) e validação das respostas (regra 4 de versão).
const fs = require('node:fs');
const path = require('node:path');

const PASTA = path.join(__dirname, '..', '..', '..', '..', 'formularios');
const cache = new Map();

function versaoAtual(tipo) {
  const versoes = JSON.parse(fs.readFileSync(path.join(PASTA, 'versoes.json'), 'utf8'));
  return versoes[tipo] ?? null;
}

/** Esquema de um tipo/versão, ou null se não existe. Nomes vêm de lista fechada (tipo do CHECK; versão "N.N"). */
function obterEsquema(tipo, versao) {
  if (!/^[A-Z_]+$/.test(tipo) || !/^\d+\.\d+$/.test(String(versao))) return null;
  const chave = `${tipo}@${versao}`;
  if (!cache.has(chave)) {
    const arquivo = path.join(PASTA, 'esquemas', tipo, `${versao}.json`);
    cache.set(chave, fs.existsSync(arquivo) ? JSON.parse(fs.readFileSync(arquivo, 'utf8')) : null);
  }
  return cache.get(chave);
}

const LIMITES_TEXTO = { texto: 500, texto_longo: 5000, assinatura: 200 };
const vazio = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)
  || (typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 0);

function validarCampo(campo, valor) {
  const { tipo } = campo;
  if (tipo in LIMITES_TEXTO) {
    if (typeof valor !== 'string') return 'Deve ser um texto.';
    if (valor.length > (campo.max || LIMITES_TEXTO[tipo])) return 'Texto longo demais.';
    return null;
  }
  if (tipo === 'data') return /^\d{4}-\d{2}-\d{2}$/.test(valor) ? null : 'Data inválida (use AAAA-MM-DD).';
  if (tipo === 'numero' || tipo === 'escala') {
    if (typeof valor !== 'number' || Number.isNaN(valor)) return 'Deve ser um número.';
    if (campo.min !== undefined && valor < campo.min) return `Mínimo ${campo.min}.`;
    if (campo.max !== undefined && valor > campo.max) return `Máximo ${campo.max}.`;
    return null;
  }
  if (tipo === 'sim_nao') return typeof valor === 'boolean' ? null : 'Responda sim ou não.';
  if (tipo === 'escolha_unica') {
    if (campo.outro && valor && typeof valor === 'object' && valor.valor === 'outro') {
      return typeof valor.texto === 'string' && valor.texto.length <= 500 ? null : 'Descreva a opção "outro".';
    }
    return campo.opcoes.includes(valor) ? null : 'Opção inválida.';
  }
  if (tipo === 'multipla_escolha') {
    if (!Array.isArray(valor)) return 'Deve ser uma lista.';
    for (const item of valor) {
      if (campo.outro && item && typeof item === 'object' && typeof item.outro === 'string') continue;
      if (!campo.opcoes.includes(item)) return 'Opção inválida.';
    }
    return null;
  }
  if (tipo === 'lista_itens') {
    if (!valor || typeof valor !== 'object' || Array.isArray(valor)) return 'Formato inválido.';
    for (const [item, resposta] of Object.entries(valor)) {
      if (!campo.itens.includes(item)) return `Item desconhecido: ${item}.`;
      if (!campo.opcoes.includes(resposta)) return `Resposta inválida em ${item}.`;
    }
    return null;
  }
  return `Tipo de campo desconhecido no esquema: ${tipo}.`;
}

/**
 * Valida as respostas contra o esquema.
 * @param {object} esquema
 * @param {object} resposta  { idCampo: valor }
 * @param {{ exigirObrigatorios: boolean }} opcoes  obrigatórios só ao enviar/aprovar
 * @returns {Array<{ campo, mensagem }>}  vazio = válido
 */
function validarResposta(esquema, resposta, { exigirObrigatorios }) {
  const erros = [];
  const campos = new Map(esquema.secoes.flatMap((s) => s.campos.map((c) => [c.id, c])));
  for (const chave of Object.keys(resposta)) {
    if (!campos.has(chave)) erros.push({ campo: `resposta.${chave}`, mensagem: 'Campo não existe nesta versão do formulário.' });
  }
  for (const campo of campos.values()) {
    const valor = resposta[campo.id];
    if (vazio(valor)) {
      if (exigirObrigatorios && campo.obrigatorio) erros.push({ campo: `resposta.${campo.id}`, mensagem: `Preencha: ${campo.rotulo}.` });
      continue;
    }
    const problema = validarCampo(campo, valor);
    if (problema) erros.push({ campo: `resposta.${campo.id}`, mensagem: problema });
  }
  return erros;
}

/** Texto legível de uma resposta (para as colunas próprias): rótulo da opção, texto do "outro", listas separadas por vírgula. */
function textoLegivel(campo, valor) {
  const rotulo = (v) => campo.rotulos?.[v] ?? String(v).replace(/_/g, ' ');
  if (Array.isArray(valor)) return valor.map((v) => (v && typeof v === 'object' ? v.outro : rotulo(v))).join(', ');
  if (valor && typeof valor === 'object') return valor.texto ?? '';
  if (campo.opcoes) return rotulo(valor);
  return String(valor);
}

/** Valores que também vão para as colunas próprias (campo com "coluna"). */
function colunasDaResposta(esquema, resposta) {
  const colunas = {};
  for (const campo of esquema.secoes.flatMap((s) => s.campos)) {
    if (campo.coluna && !vazio(resposta[campo.id])) colunas[campo.coluna] = textoLegivel(campo, resposta[campo.id]);
  }
  return colunas;
}

module.exports = { versaoAtual, obterEsquema, validarResposta, colunasDaResposta };
