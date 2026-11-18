# R-080 — Exames dentro das clínicas (migração 003)

| Campo | Valor |
|---|---|
| Data | 2026-11-17 |
| Fase / etapa | 12.8 (nova) |
| Branch / commit | desenvolvimento / commit `feat(etapa-12.8)` (ver git log) |
| Status | Concluído — aguardando a migração 003 e a validação |

## Pedido
"Pode prosseguir, e vamos colocar exames dentro das clínicas; logo precisarão ser cadastrados e vinculados." Isso veio depois da análise do protótipo (telas Clínicas e Exames).

## O que foi feito
**Banco (proposta; o dono executa)**
- `database/migrations/PENDING/003_exames_clinicas.sql`:
  - tabela `EXAMES` (exame, descrição, situação);
  - tabela `CLINICAS_EXAMES` (vínculo N:N com PK própria e `UNIQUE` do par);
  - chaves estrangeiras e reversão;
  - bloco **opcional e comentado** com exames fictícios para a demonstração.
- `database/README.md`: linha 003 no índice.

**Backend**
- `backend/src/modules/sistema/`: módulo de exames (`exames.repository`, `clinicasExames.repository`, `exames.service`, `exames.controller`, `exames.routes`). Rotas:
  - `GET/POST/PUT /api/exames` e `GET /api/exames/opcoes`;
  - `PUT /api/clinicas/:id/exames` (define os exames da clínica, numa transação, com auditoria).
- `backend/src/shared/errosBanco.js`:
  - mensagens das constraints e tabelas novas;
  - **tabela inexistente (erro 1146) vira o aviso "falta executar uma atualização do banco"**, em vez de erro técnico.
- `backend/scripts/conferir-sql.js` e `conferir-erros-banco.js`: passam a ler também os `CREATE TABLE` das migrações, para conferir tabela nova antes de ela entrar no `01_schema.sql`.

**Frontend**
- **Clínicas:**
  - coluna e etiquetas com os **exames de cada clínica**;
  - no "Ver", a lista de exames oferecidos;
  - no formulário, a caixa **Exames oferecidos** para marcar e desmarcar.
- **Exames** (`ExamesPage.jsx`, menu Cadastros → Exames): lista com Ver / Editar / Inativar e **as clínicas que oferecem cada exame**.
- `frontend/src/features/sistema/api.js`: hooks `useExames`, `useSalvarExame`, `useDefinirExamesClinica`.

**Docs**
- `docs/decisoes.md`: ADR-20.
- `docs/pendencias.md`: **P20** (registrar exame no atendimento?).
- `docs/modulos/m13-sistema.md`.
- `docs/roadmap.md`: 12.8.

## Decisões tomadas
- **ADR-20:**
  - **o que muda:** o vínculo é N:N e fica no cadastro da clínica; o exame é inativado, não apagado;
  - **permissão:** a mesma do cadastro de clínicas;
  - **o que ainda não entra:** ligar o exame ao atendimento (P20).
- **Antes da migração nada quebra:** a tela de Clínicas funciona como antes e só mostra o aviso no lugar dos exames.

## Ação necessária do dono
- [ ] **Executar a migração 003** (`database/migrations/PENDING/003_exames_clinicas.sql`). Se quiser os exames de exemplo na demonstração, tirar os comentários do bloco opcional no fim do arquivo.
- [ ] Avisar que executou, para eu mover o arquivo para `APPROVED/`.
- [ ] Testar:
  - **Exames:** cadastrar um exame;
  - **Clínicas:** editar a clínica, marcar o exame e conferir a etiqueta na lista;
  - **Exames:** ver a clínica na coluna "Clínicas".
- [ ] Levar à clínica a **P20**.
- [ ] Validar a etapa 12.8.

## Verificação realizada
- `require` do app OK.
- `npm run conferir -w backend` OK: 154 trechos SQL, 71 constraints e 32 tabelas com mensagem.
- `npm run build -w frontend` OK.
- Conferência de componentes e hooks importados OK.
- **Não** executado no banco nem visto no navegador.
