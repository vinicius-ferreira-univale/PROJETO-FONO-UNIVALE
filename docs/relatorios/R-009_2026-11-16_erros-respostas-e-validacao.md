# R-009 — Erros, respostas e validação

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 2.3 — shared: erros, respostas, validação, utilitários |
| Branch / commit | desenvolvimento / commit `feat(etapa-2.3)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
O dono autorizou execução contínua das etapas do roadmap até o fim da janela de uso, sem parar para validar entre elas.
Etapas que dependem de decisão do dono/clínica são puladas; nenhum SQL é executado; nada de push.

## O que foi feito
- `backend/src/shared/errors.js` — `AppError` + `badRequest`, `unauthorized`, `forbidden`, `notFound`, `conflict` (status e `code` estáveis).
- `backend/src/shared/http.js` — `ok(res, data, { meta, message })` e `created(...)` → `{ data, meta?, message? }`.
- `backend/src/shared/validate.js`:
  - `validate({ params, query, body })` com Zod 4, mensagens em português;
  - junta os erros de todas as partes numa resposta só, `details: [{ campo, mensagem }]`;
  - valores convertidos em `req.validado`;
  - peças prontas em `campos`: `id`, `data`, `dataHora`, `textoObrigatorio`, `textoOpcional`, `cpf`.
- `backend/src/shared/utils/objetos.js` — `mergeDefined` e `escolher`.
- `backend/src/shared/utils/datas.js` — `hoje()`, `agora()`, `periodo(inicio, fim)` no fuso de Brasília.
- `backend/src/middlewares/errorHandler.js`:
  - `AppError` → resposta no status do erro;
  - JSON inválido → 400; corpo grande demais → 413;
  - qualquer outro erro → 500, com mensagem genérica em produção e erro registrado no console;
  - `naoEncontrado` para rotas inexistentes.
- `backend/src/app.js` — usa os dois; `trust proxy` para registrar o IP real na auditoria.
- `HARNESS.md` — convenções atualizadas (Express 5 sem `wrapAll`, onde ficam os helpers).
- `docs/decisoes.md` — execução contínua autorizada pelo dono.
- Dependência: `zod` 4.

## Decisões tomadas
- Express 5 encaminha erros de funções `async` ao `errorHandler`: o `wrapAll` do padrão do ERP não é necessário.
- Como `req.query`/`req.params` não podem ser reatribuídos no Express 5, os valores validados ficam em `req.validado`.

## Ação necessária do dono
- [ ] Validar a etapa 2.3 (revisão de código).

## Verificação realizada
- `node --check` em todos os arquivos.
- App de teste com rotas fictícias:
  - POST válido → 201 com o CPF normalizado e o nome sem espaços;
  - id e nome inválidos → 400 com os dois erros juntos;
  - JSON quebrado → 400 `JSON_INVALIDO`;
  - `notFound` → 404;
  - erro inesperado → 500 `ERRO_INTERNO`.
- `mergeDefined`, `hoje`, `agora` e `periodo` conferidos.
