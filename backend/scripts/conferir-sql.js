// Confere o SQL escrito no backend contra database/01_schema.sql, sem acessar o banco:
// tabelas existem; colunas de INSERT/UPDATE existem na tabela; cada `alias.coluna` existe na tabela do alias.
// Uso: npm run conferir:sql -w backend
const fs = require('node:fs');
const path = require('node:path');

// Schema + migrações (PENDING e APPROVED): tabela nova proposta já vale para a conferência antes de entrar no 01_schema.sql.
function lerSchema(raizBanco) {
  const pasta = (sub) => path.join(raizBanco, 'migrations', sub);
  const migracoes = ['APPROVED', 'PENDING'].flatMap((sub) => (fs.existsSync(pasta(sub))
    ? fs.readdirSync(pasta(sub)).filter((f) => f.endsWith('.sql')).sort().map((f) => fs.readFileSync(path.join(pasta(sub), f), 'utf8'))
    : []));
  return [fs.readFileSync(path.join(raizBanco, '01_schema.sql'), 'utf8'), ...migracoes].join('\n');
}

const raiz = path.join(__dirname, '..');
const schema = lerSchema(path.join(raiz, '..', 'database'));

const colunas = {};
for (const m of schema.matchAll(/CREATE TABLE (\w+) \(([\s\S]*?)\n\)[^;]*;/g)) {
  colunas[m[1]] = new Set([...m[2].matchAll(/^\s+([a-z_]+)\s+(?:INT|VARCHAR|CHAR|DATE|DATETIME|TEXT|TINYINT|JSON)/gm)].map((c) => c[1]));
}
// Colunas novas das migrações: ALTER TABLE X ADD COLUMN c ..., ADD COLUMN d ...;
for (const m of schema.matchAll(/ALTER TABLE (\w+)\s+([^;]*ADD COLUMN[^;]*);/g)) {
  if (!colunas[m[1]]) continue;
  for (const c of m[2].matchAll(/ADD COLUMN\s+([a-z_]+)/g)) colunas[m[1]].add(c[1]);
}
colunas.VW_LOGINS =new Set(['perfil', 'id_pessoa', 'id_categoria', 'email_login', 'senha_hash', 'situacao']);
colunas.VW_ACESSO_ALUNO_PACIENTE = new Set(['id_aluno', 'id_paciente', 'origem_acesso']);
colunas.VW_PERMISSOES_PESSOA = new Set(['id_pessoa', 'perfil', 'codigo_permissao', 'escopo']);

const PALAVRAS = new Set(['ON', 'WHERE', 'JOIN', 'LEFT', 'INNER', 'GROUP', 'ORDER', 'LIMIT', 'AND', 'OR', 'SET', 'USING', 'AS', 'UNION', 'HAVING']);

function arquivos(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? arquivos(p) : (p.endsWith('.js') ? [p] : []);
  });
}

const problemas = [];
let consultas = 0;
for (const arquivo of arquivos(path.join(raiz, 'src'))) {
  const codigo = fs.readFileSync(arquivo, 'utf8');
  const rel = path.relative(raiz, arquivo);
  // Trechos SQL: template strings e strings que começam com comando SQL.
  const trechos = [...codigo.matchAll(/`([^`]*\b(?:SELECT|INSERT INTO|UPDATE|DELETE FROM)\b[^`]*)`/g)].map((m) => m[1])
    .concat([...codigo.matchAll(/'((?:SELECT|INSERT INTO|UPDATE|DELETE FROM)\b[^']*)'/g)].map((m) => m[1]));
  for (const bruto of trechos) {
    consultas += 1;
    const sql = bruto.replace(/\$\{[^}]*\}/g, ' X ');
    const apelidos = {};
    for (const m of sql.matchAll(/\b(?:FROM|JOIN|UPDATE|INTO)\s+([A-Z][A-Z_]+)(?:\s+(?:AS\s+)?([a-z][a-z0-9_]*))?/g)) {
      const [, tabela, apelido] = m;
      if (!colunas[tabela]) { problemas.push(`${rel}: tabela inexistente ${tabela}`); continue; }
      if (apelido && !PALAVRAS.has(apelido.toUpperCase())) apelidos[apelido] = tabela;
    }
    for (const m of sql.matchAll(/\b([a-z][a-z0-9_]*)\.([a-z_]+)\b/g)) {
      const [, apelido, coluna] = m;
      const tabela = apelidos[apelido];
      if (!tabela) continue; // alias de subconsulta/derivada: fora do alcance desta conferência
      if (!colunas[tabela].has(coluna)) problemas.push(`${rel}: ${tabela} (${apelido}) não tem a coluna ${coluna}`);
    }
    for (const m of sql.matchAll(/INSERT INTO ([A-Z_]+) \(([^)]*)\)/g)) {
      for (const c of m[2].split(',').map((x) => x.trim())) {
        if (colunas[m[1]] && !colunas[m[1]].has(c)) problemas.push(`${rel}: INSERT em ${m[1]} com coluna inexistente ${c}`);
      }
    }
    for (const m of sql.matchAll(/UPDATE ([A-Z_]+)(?: [a-z]+)? SET ([\s\S]*?)(?:WHERE|$)/g)) {
      for (const c of [...m[2].matchAll(/(?:^|,)\s*(?:[a-z]+\.)?([a-z_]+)\s*=/g)].map((x) => x[1])) {
        if (colunas[m[1]] && !colunas[m[1]].has(c)) problemas.push(`${rel}: UPDATE em ${m[1]} com coluna inexistente ${c}`);
      }
    }
  }
}

if (problemas.length) {
  console.error([...new Set(problemas)].join('\n'));
  process.exit(1);
}
console.log(`OK: ${consultas} trechos SQL conferidos contra o schema.`);
