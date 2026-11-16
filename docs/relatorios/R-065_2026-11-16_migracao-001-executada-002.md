# R-065 — Migração 001 executada; 002 proposta (resposta da P19)

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 1.3 — permissões (P19) |
| Branch / commit | desenvolvimento / commit `chore(etapa-1.3)` (ver git log) |
| Status | 001 executada; 002 aguardando o dono executar |

## Pedido
O dono informou que executou a 001 e respondeu à P19: "sim, podem". Ou seja, a secretária também cadastra e os alunos também publicam aviso.

## O que foi feito
- A `001_permissoes_cadastros_avisos.sql` foi movida para `migrations/APPROVED/`, com `Status: Executada` e a data local no cabeçalho e no índice.
- Nova proposta `migrations/PENDING/002_permissoes_secretaria_alunos.sql`:
  - **secretária (FUNCIONARIO):** `USUARIO_GERENCIAR` (equipe, bloqueio e senha) e `CLINICA_GERENCIAR`;
  - **aluno:** `AVISO_PUBLICAR`.
  - Acadêmico e situação do paciente continuam só com coordenação e professores.
- A P19 saiu das pendências e virou a **ADR-13** em `docs/decisoes.md`. Os documentos dos módulos M03, M04, M11 e M13 foram atualizados.

## Ação necessária do dono
- [ ] Executar `database/migrations/PENDING/002_permissoes_secretaria_alunos.sql` e avisar.
- [ ] Se a intenção era outra (ex.: secretária só cadastra alunos, sem professores), me diga antes de executar.
