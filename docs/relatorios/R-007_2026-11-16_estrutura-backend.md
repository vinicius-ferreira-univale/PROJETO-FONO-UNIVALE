# R-007 — Estrutura do monorepo e backend Express

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 2.1 — estrutura do monorepo e backend |
| Branch / commit | desenvolvimento / commit `feat(etapa-2.1)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
O dono validou a execução do banco (01, 02, 03 sem erros) e pediu para prosseguir. Etapas 0, 1.1, 1.2 e 1.4 marcadas como validadas;
a 1.3 (códigos de permissão que faltam) segue aguardando decisão de quem recebe cada um.

## O que foi feito
**Raiz**
- `package.json` — npm workspaces (`backend`; o `frontend` entra na 3.1), scripts `dev:back` e `start:back`, Node ≥ 22.
- `.nvmrc` — Node 22.

**Backend**
- `backend/package.json` — Express 5 (única dependência); `dev` com `node --watch` (sem nodemon).
- `backend/.env.example` — porta, banco (para a 2.2) e a trava `DRIVE_ESCRITA_HABILITADA=false`.
- `backend/src/server.js` — lê o `backend/.env` com `process.loadEnvFile` do próprio Node (sem dotenv) e sobe a API.
- `backend/src/app.js` — Express sem `x-powered-by`, JSON até 1 MB, rotas em `/api`, 404 no formato `{ error: { message, code } }`.
- `backend/src/modules/health/` — `GET /api/health` → `{ data: { status, servico, versao, data_hora } }` (routes → controller).
- `backend/README.md` — como rodar, estrutura e formato das respostas.

## Decisões tomadas
- Node 22 sem dotenv/nodemon: `process.loadEnvFile` e `node --watch` já fazem o mesmo, com menos dependências.
- Express 5 (versão atual; trata erros de funções `async` sozinho, o que simplifica a etapa 2.3).

## Ação necessária do dono
- [ ] Na raiz: `npm install`, depois `npm run dev:back`.
- [ ] Abrir <http://localhost:3001/api/health> e ver `"status": "ok"`.
- [ ] Validar a etapa 2.1.

## Verificação realizada
- `npm install` ok (66 pacotes); `node --check` em todos os arquivos.
- App testado numa porta temporária: `/api/health` → 200 com o corpo esperado; `/api/nada` → 404 no formato padrão.
- Ainda não há conexão com o banco (etapa 2.2).
