# Backend — API do APP FONO

Node.js 22 + Express 5. Convenções completas: [HARNESS.md](../HARNESS.md#convenções-de-código).

## Rodar
```bash
npm install                 # na raiz do projeto (workspaces)
cp backend/.env.example backend/.env   # e ajustar
npm run dev:back            # recarrega ao salvar (node --watch)
```
Teste: <http://localhost:3001/api/health>
- `200 { "data": { "status": "ok", "banco": "ok", ... } }` — API e banco no ar;
- `503 { "data": { "status": "degradado", "banco": "indisponivel", ... } }` — API no ar, banco não responde (confira o `.env`).

### Usuário do banco para a API (o dono executa)
Em desenvolvimento dá para usar o `root`; o recomendado (e obrigatório em produção) é um usuário só da aplicação:
```sql
CREATE USER 'app_fono'@'localhost' IDENTIFIED BY 'troque-esta-senha';
GRANT SELECT, INSERT, UPDATE, DELETE ON clinica_fonoaudiologia.* TO 'app_fono'@'localhost';
```
A API não cria nem altera tabelas: só lê e grava dados.

## Estrutura
```
src/
  server.js            sobe a API; fecha o pool do banco ao encerrar
  app.js               Express: middlewares globais e rotas de /api
  config/env.js        única leitura do .env (valores convertidos; em produção exige DB_*)
  config/db.js         pool mysql2: query(sql, params, conexao?), withTransaction(fn), bancoDisponivel()
  modules/<modulo>/    <modulo>.routes.js → <modulo>.controller.js → <modulo>.service.js → <tabela>.repository.js
```
Próximas etapas da fundação: `shared/` (erros, respostas, validação, 2.3–2.4), auditoria (2.5).

## Banco
- SQL sempre com `?`; nomes de tabela exatamente como no `database/01_schema.sql` (MAIÚSCULAS).
- Datas voltam como **texto** (`'2026-11-12'`, `'2026-11-12 14:00:00'`, horário de Brasília); a formatação para a tela fica no front.
- Fluxo que grava em mais de uma tabela usa transação; o repository recebe a conexão como último parâmetro:
```js
await withTransaction(async (cx) => {
  const idPessoa = await pessoasRepository.inserir(pessoa, cx);
  await alunosRepository.inserir({ ...aluno, id_pessoa: idPessoa }, cx);
});
```

## Respostas
- Sucesso: `{ data, meta?, message? }`
- Erro: `{ error: { message, code?, details? } }`
