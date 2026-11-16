// Confere os esquemas de formulário (formularios/): JSON válido, ids únicos, tipos conhecidos, opções presentes,
// colunas permitidas, e versoes.json apontando para arquivos que existem. Uso: npm run conferir:formularios -w backend
const fs = require('node:fs');
const path = require('node:path');

const PASTA = path.join(__dirname, '..', '..', 'formularios');
const TIPOS_CAMPO = ['texto', 'texto_longo', 'assinatura', 'data', 'numero', 'sim_nao', 'escolha_unica', 'multipla_escolha', 'escala', 'lista_itens'];
const COLUNAS = ['queixa_principal', 'encaminhado_por'];
const ORIGENS = ['paciente.nome_completo', 'paciente.data_nascimento', 'paciente.idade', 'paciente.cod_prontuario', 'paciente.responsaveis'];

const problemas = [];
let total = 0;
const versoes = JSON.parse(fs.readFileSync(path.join(PASTA, 'versoes.json'), 'utf8'));
const pastaEsquemas = path.join(PASTA, 'esquemas');

for (const [tipo, versao] of Object.entries(versoes)) {
  if (versao && !fs.existsSync(path.join(pastaEsquemas, tipo, `${versao}.json`))) problemas.push(`versoes.json: ${tipo} aponta para ${versao}, que não existe.`);
}

if (fs.existsSync(pastaEsquemas)) {
  for (const tipo of fs.readdirSync(pastaEsquemas)) {
    for (const arquivo of fs.readdirSync(path.join(pastaEsquemas, tipo))) {
      const rel = `${tipo}/${arquivo}`;
      total += 1;
      let esquema;
      try {
        esquema = JSON.parse(fs.readFileSync(path.join(pastaEsquemas, tipo, arquivo), 'utf8'));
      } catch (e) {
        problemas.push(`${rel}: JSON inválido (${e.message})`);
        continue;
      }
      if (esquema.tipo !== tipo) problemas.push(`${rel}: "tipo" deveria ser ${tipo}.`);
      if (`${esquema.versao}.json` !== arquivo) problemas.push(`${rel}: "versao" não bate com o nome do arquivo.`);
      const ids = new Set();
      for (const secao of esquema.secoes || []) {
        for (const campo of secao.campos || []) {
          const onde = `${rel} › ${secao.id} › ${campo.id}`;
          if (!campo.id || !/^[a-z0-9_]+$/.test(campo.id)) problemas.push(`${onde}: id inválido (use minúsculas, números e _).`);
          if (ids.has(campo.id)) problemas.push(`${onde}: id repetido no formulário.`);
          ids.add(campo.id);
          if (!campo.rotulo) problemas.push(`${onde}: sem rótulo.`);
          if (!TIPOS_CAMPO.includes(campo.tipo)) problemas.push(`${onde}: tipo desconhecido "${campo.tipo}".`);
          if (['escolha_unica', 'multipla_escolha', 'lista_itens'].includes(campo.tipo) && !(campo.opcoes || []).length) problemas.push(`${onde}: faltam opções.`);
          if (campo.tipo === 'lista_itens' && !(campo.itens || []).length) problemas.push(`${onde}: faltam itens.`);
          for (const chave of Object.keys((campo.opcoes && campo.rotulos) || {})) {
            if (!(campo.opcoes || []).includes(chave)) problemas.push(`${onde}: rótulo para opção inexistente "${chave}".`);
          }
          if (campo.coluna && !COLUNAS.includes(campo.coluna)) problemas.push(`${onde}: coluna "${campo.coluna}" não existe.`);
          if (campo.origem && !ORIGENS.includes(campo.origem)) problemas.push(`${onde}: origem "${campo.origem}" desconhecida.`);
        }
      }
    }
  }
}

if (problemas.length) {
  console.error(problemas.join('\n'));
  process.exit(1);
}
console.log(`OK: ${total} esquema(s) de formulário conferido(s).`);
