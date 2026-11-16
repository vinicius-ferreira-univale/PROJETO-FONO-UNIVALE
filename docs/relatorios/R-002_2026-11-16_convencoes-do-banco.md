# R-002 — Convenções de nomes do banco

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 1.1 — complemento (documentação) |
| Branch / commit | desenvolvimento / commit `docs(etapa-1.1)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
O dono explicou que a v9 do banco foi refeita para seguir as boas práticas dele: tabelas no plural, atributos no singular,
sem chaves compostas, PK simples `id_` + tabela no singular, palavras compostas separadas.

## O que foi feito
- Regras registradas como seção "Banco de dados" das convenções — `HARNESS.md`.
- Skill de migração passa a exigir as regras — `.claude/skills/nova-migracao/SKILL.md`.
- Decisão registrada — `docs/decisoes.md`.
- Auditoria da v9 contra as regras (script, só leitura): **PKs, tabelas e separador já conformes em todas as 30 tabelas.** Desvios restantes → `docs/backlog.md` B-14 a B-17; roadmap 1.2/1.3 apontam para eles.

## Decisões tomadas
- "Separadas por hífen" registrado como `_` (snake_case): é o que a v9 usa, e hífen em nome de tabela/coluna exige crase em todo SQL.

## Ação necessária do dono
- [ ] Confirmar `_` como separador.
- [ ] Decidir B-14 (FKs compostas que garantem RN01/RN43 no banco: manter como exceção ou trocar por FK simples + API).
- [ ] Decidir B-15 a B-17 (atributos no plural, ligação por código em `PERFIS_PERMISSOES`, nomes de data).

## Verificação realizada
- Leitura do `01_schema.sql` por script; nenhum SQL alterado ou executado. Os SQL em edição pelo dono seguem fora do commit.
