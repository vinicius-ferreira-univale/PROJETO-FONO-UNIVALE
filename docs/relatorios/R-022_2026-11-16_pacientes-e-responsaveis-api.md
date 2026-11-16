# R-022 — Pacientes e responsáveis na API

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 4.6 — pacientes, responsáveis, vínculo, busca |
| Branch / commit | desenvolvimento / commit `feat(etapa-4.6)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). **4.4 e 4.5 (equipe) puladas**: dependem da P11 (e-mail único entre categorias) e da etapa 1.3 (não há código de permissão para cadastrar professores/alunos/funcionários).

## O que foi feito
- `backend/scripts/conferir-sql.js` + `npm run conferir:sql` (e `npm run conferir`, que roda as três conferências). Lê todo o SQL do backend e confere tabelas, colunas de INSERT/UPDATE e cada `alias.coluna` contra o schema. É a forma de pegar erro de SQL sem executar nada no banco.
- `backend/src/shared/paginacao.js` (`pagina`, `porPagina` ≤ 100, `meta`) e, em `validate.js`: `opcional()` (`""` apaga, ausente mantém), `campos.digitos`, `campos.email`.
- `modules/pessoas/` — `pessoas.repository.js` (PESSOAS) e `pessoas.esquemas.js` (campos de pessoa reutilizados por pacientes, responsáveis e, depois, equipe).
- `modules/pacientes/`:
  - repositories de pacientes, responsáveis e vínculos;
  - `pacientes.service.js`: lista com escopo; ficha com VIEW na auditoria; criar/editar em transação (PESSOAS + PACIENTES); ligar responsável existente **ou novo** na mesma operação; editar/desfazer vínculo;
  - `responsaveis.service.js`; controllers e rotas `/api/pacientes` e `/api/responsaveis`.
- `docs/modulos/m02-cadastros.md` — seção API; `HARNESS.md` — rodar `npm run conferir` depois de escrever SQL.

## Decisões tomadas
- A situação do paciente (alta, desligamento…) **não** muda por aqui: entra na 5.4, com histórico e motivo (RN11).
- Desfazer vínculo com responsável é permitido e auditado (não é registro clínico).
- Listar/buscar responsáveis exige `RESPONSAVEL_CADASTRAR` (é a tela de quem cadastra).

## Ação necessária do dono
- [ ] Testar com o banco local (login como `joana@exemplo.edu`, secretária), por exemplo:
  `GET /api/pacientes?busca=laura` e `POST /api/pacientes` (ou pela tela, etapa 4.7).
- [ ] Validar a etapa 4.6.

## Verificação realizada
- `npm run conferir` → SQL (28 trechos), mensagens de erro e permissões OK; app monta com as rotas novas.
- Fluxo HTTP com repositories em memória (sem banco) — 11 cenários:
  - criar com CPF/WhatsApp normalizados;
  - validação com 4 erros de uma vez;
  - edição parcial: mantém o nome, apaga CPF com `""`;
  - responsável novo + vínculo; vínculo sem responsável → 400; editar vínculo;
  - desvincular de outro paciente → 404; desvincular;
  - aluno lista com escopo VINCULADOS; aluno cadastrar → 403;
  - `porPagina` > 100 → 400;
  - auditoria registrou todas as alterações.
- **SQL não executado** contra o MySQL; o teste real (busca, transações, erros de UNIQUE como prontuário repetido) fica com o dono.
