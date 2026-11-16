// Utilitário de senhas (não acessa o banco: só gera texto/SQL para o dono executar).
//
//   npm run senha -w backend -- hash "MinhaSenha"
//       → imprime o hash bcrypt
//   npm run senha -w backend -- seed "SenhaDeDev"
//       → gera database/04_senhas_dev.sql com a mesma senha para todos os usuários do seed (só desenvolvimento)
//   npm run senha -w backend -- primeiro-usuario "Nome Completo" email@dominio "Senha"
//       → imprime o SQL do primeiro usuário (professor coordenador) para um banco recém-criado
const fs = require('node:fs');
const path = require('node:path');
const { gerarHash } = require('../src/shared/senha');

const [comando, ...args] = process.argv.slice(2);
const aspas = (texto) => `'${String(texto).replace(/'/g, "''")}'`;

async function main() {
  if (comando === 'hash' && args[0]) {
    console.log(await gerarHash(args[0]));
    return;
  }

  if (comando === 'seed' && args[0]) {
    const seed = fs.readFileSync(path.join(__dirname, '..', '..', 'database', '02_seed_dev.sql'), 'utf8');
    const hash = await gerarHash(args[0]);
    const linhas = [];
    for (const tabela of ['PROFESSORES', 'ALUNOS', 'FUNCIONARIOS']) {
      const bloco = seed.match(new RegExp(`INSERT INTO ${tabela} \\([^)]*\\) VALUES([\\s\\S]*?);`));
      if (!bloco) continue;
      for (const [, email] of bloco[1].matchAll(/'([^']+@[^']+)'/g)) {
        linhas.push(`UPDATE ${tabela} SET senha_hash = ${aspas(hash)} WHERE email_login = ${aspas(email)};`);
      }
    }
    const destino = path.join(__dirname, '..', '..', 'database', '04_senhas_dev.sql');
    fs.writeFileSync(destino, [
      '-- =====================================================================',
      '-- Senhas de DESENVOLVIMENTO para os usuários fictícios do 02_seed_dev.sql.',
      '-- Gerado por: npm run senha -w backend -- seed "<senha>"',
      '-- Rodar depois do 02_seed_dev.sql. NUNCA usar em produção.',
      '-- =====================================================================',
      '',
      'USE clinica_fonoaudiologia;',
      '',
      ...linhas,
      '',
    ].join('\n'));
    console.log(`Gerado ${path.relative(process.cwd(), destino)} com ${linhas.length} usuários.`);
    return;
  }

  if (comando === 'primeiro-usuario' && args.length === 3) {
    const [nome, email, senha] = args;
    const hash = await gerarHash(senha);
    console.log(`-- Primeiro usuário: professor coordenador (administra as permissões).
USE clinica_fonoaudiologia;
START TRANSACTION;
INSERT INTO PESSOAS (tipo_pessoa, nome_completo, email) VALUES ('PROFESSOR', ${aspas(nome)}, ${aspas(email)});
INSERT INTO PROFESSORES (id_pessoa, coordenador, email_login, senha_hash) VALUES (LAST_INSERT_ID(), 1, ${aspas(email)}, ${aspas(hash)});
COMMIT;`);
    return;
  }

  console.error('Uso:\n  senha hash "<senha>"\n  senha seed "<senha de dev>"\n  senha primeiro-usuario "<nome>" <email> "<senha>"');
  process.exit(1);
}

main();
