# Backend — API do APP FONO

Node.js 22 + Express 5. Convenções completas: [HARNESS.md](../HARNESS.md#convenções-de-código).

## Rodar
```bash
npm install                 # na raiz do projeto (workspaces)
cp backend/.env.example backend/.env   # e ajustar
npm run dev:back            # recarrega ao salvar (node --watch)
```
Teste: <http://localhost:3001/api/health> → `{ "data": { "status": "ok", ... } }`

## Estrutura
```
src/
  server.js            carrega o .env e sobe a API
  app.js               Express: middlewares globais e rotas de /api
  modules/<modulo>/    <modulo>.routes.js → <modulo>.controller.js → <modulo>.service.js → <tabela>.repository.js
```
Próximas etapas da fundação: `config/` (banco, 2.2), `shared/` (erros, respostas, validação, 2.3–2.4), auditoria (2.5).

## Respostas
- Sucesso: `{ data, meta?, message? }`
- Erro: `{ error: { message, code?, details? } }`
