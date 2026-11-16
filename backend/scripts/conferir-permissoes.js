// Confere se os catálogos de permissão do backend e do frontend batem com a tabela PERMISSOES do schema.
// Uso: npm run conferir:permissoes -w backend   (só lê arquivos)
const fs = require('node:fs');
const path = require('node:path');
const { PERMISSOES } = require('../src/shared/permissoes');

const raiz = path.join(__dirname, '..', '..');
const sql = fs.readFileSync(path.join(raiz, 'database', '01_schema.sql'), 'utf8');
const bloco = sql.match(/INSERT INTO PERMISSOES[\s\S]*?;/)[0];
const banco = [...bloco.matchAll(/\('([A-Z_]+)'/g)].map((m) => m[1]).sort();

const front = fs.readFileSync(path.join(raiz, 'frontend', 'src', 'lib', 'permissoes.js'), 'utf8');
const frontend = [...front.matchAll(/^\s+([A-Z_]+): '\1'/gm)].map((m) => m[1]).sort();
const backend = Object.keys(PERMISSOES).sort();

const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let ok = true;
for (const [nome, lista] of [['backend', backend], ['frontend', frontend]]) {
  if (!igual(lista, banco)) {
    ok = false;
    console.error(`${nome} diferente do banco.`);
    console.error('  só no banco:', banco.filter((c) => !lista.includes(c)).join(', ') || '—');
    console.error(`  só no ${nome}:`, lista.filter((c) => !banco.includes(c)).join(', ') || '—');
  }
}
if (!ok) process.exit(1);
console.log(`OK: ${banco.length} permissões iguais no banco, no backend e no frontend.`);
