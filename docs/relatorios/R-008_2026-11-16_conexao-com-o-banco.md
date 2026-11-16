# R-008 — Conexão com o banco

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 2.2 — config/db.js e config/env.js |
| Branch / commit | desenvolvimento / commit `feat(etapa-2.2)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Prosseguir para a próxima etapa (o dono deu sequência após a 2.1, que fica marcada como validada).

## O que foi feito
- `backend/src/config/env.js` — única leitura do `.env`: porta, banco e trava do Drive já convertidos. Em produção, recusa subir sem `DB_HOST/USER/PASSWORD/NAME`.
- `backend/src/config/db.js` — pool `mysql2`:
  - collation `utf8mb4_0900_ai_ci`, a mesma do banco;
  - fuso `-03:00`;
  - datas voltam como texto (`dateStrings`), para o JavaScript não trocar o dia por causa do fuso;
  - helpers: `query(sql, params, conexao?)`, `withTransaction(fn)` (COMMIT/ROLLBACK e libera a conexão), `bancoDisponivel()` e `encerrar()`.
- `backend/src/modules/health/` — agora routes → controller → service. Responde `200` com o banco no ar, ou `503` com `status: degradado, banco: indisponivel`.
- `backend/src/server.js` — usa `config/env`; fecha o pool ao encerrar (Ctrl+C).
- `backend/README.md` — banco, transação com exemplo, SQL sugerido para criar o usuário `app_fono` (o dono executa); `backend/.env.example` comentado.
- Dependência nova: `mysql2` 3.24.

## Decisões tomadas
- Datas como texto: o servidor grava e devolve no horário de Brasília sem conversão; o front formata (dd/mm/aaaa).
- `pool.query` (parâmetros `?` escapados pelo driver) em vez de `execute`: evita o problema conhecido do MySQL 8 com `LIMIT ?` em prepared statements, e continua parametrizado.
- O banco fora do ar não derruba a API: o health mostra o problema.

## Ação necessária do dono
- [ ] Criar `backend/.env` a partir do `.env.example` com o usuário e a senha do seu MySQL local.
- [ ] `npm install` na raiz e `npm run dev:back`. Abrir <http://localhost:3001/api/health> e confirmar `"banco": "ok"`.
- [ ] (Recomendado) Criar o usuário `app_fono` com o SQL do `backend/README.md`.
- [ ] Validar a etapa 2.2.

## Verificação realizada
- `node --check` em todos os arquivos do backend.
- Health testado com o banco **inacessível** (porta sem MySQL): `503` e `banco: indisponivel`.
- `NODE_ENV=production` sem variáveis do banco: a API se recusa a subir, com a lista do que falta.
- **Não testei com o seu MySQL**: o agente não acessa o banco (regra 1) e não há `backend/.env`. O teste com `"banco": "ok"` fica com o dono.
