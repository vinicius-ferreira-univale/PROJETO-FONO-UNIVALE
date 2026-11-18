// Confere se toda UNIQUE/CHECK e toda tabela de database/01_schema.sql tem mensagem em shared/errosBanco.js.
// Uso: npm run conferir:erros -w backend   (só lê arquivos; não acessa o banco)
const fs = require('node:fs');
const path = require('node:path');
const { UNICIDADE, REGRAS, TABELAS } = require('../src/shared/errosBanco');

// Schema + migrações (PENDING e APPROVED): tabela nova proposta já vale para a conferência antes de entrar no 01_schema.sql.
function lerSchema(raizBanco) {
  const pasta = (sub) => path.join(raizBanco, 'migrations', sub);
  const migracoes = ['APPROVED', 'PENDING'].flatMap((sub) => (fs.existsSync(pasta(sub))
    ? fs.readdirSync(pasta(sub)).filter((f) => f.endsWith('.sql')).sort().map((f) => fs.readFileSync(path.join(pasta(sub), f), 'utf8'))
    : []));
  return [fs.readFileSync(path.join(raizBanco, '01_schema.sql'), 'utf8'), ...migracoes].join('\n');
}

const sql = lerSchema(path.join(__dirname, '..', '..', 'database'));
const nomes = [...sql.matchAll(/CONSTRAINT ((?:uk|chk)_\w+)/g)].map((m) => m[1]);
const tabelas = [...sql.matchAll(/CREATE TABLE (\w+)/g)].map((m) => m[1]);

const faltando = [
  ...nomes.filter((n) => !(n in UNICIDADE) && !(n in REGRAS)),
  ...tabelas.filter((t) => !(t in TABELAS)).map((t) => `tabela ${t}`),
];
const sobrando = [...Object.keys(UNICIDADE), ...Object.keys(REGRAS)].filter((n) => !nomes.includes(n));

if (faltando.length) console.error('Sem mensagem:', faltando.join(', '));
if (sobrando.length) console.error('Mensagem para constraint que não existe mais:', sobrando.join(', '));
if (faltando.length || sobrando.length) process.exit(1);
console.log(`OK: ${nomes.length} constraints e ${tabelas.length} tabelas com mensagem.`);
