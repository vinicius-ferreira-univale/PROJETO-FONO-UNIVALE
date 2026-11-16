# R-006 — Collation do banco

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 1.4 — execução no MySQL local (dono) |
| Branch / commit | desenvolvimento / commit `fix(etapa-1.4)` (ver git log) |
| Status | Concluído — aguardando o dono reexecutar |

## Pedido
Depois de recriar o banco, só a C8 de `03_consultas_apoio.sql` falhou:
`Error 1267: Illegal mix of collations (utf8mb4_unicode_ci,IMPLICIT) and (utf8mb4_0900_ai_ci,IMPLICIT) for operation '='`.

## Diagnóstico
O banco era criado com `utf8mb4_unicode_ci`, mas a conexão do MySQL 8 usa `utf8mb4_0900_ai_ci`.
Na C8, `pf.codigo = @perfil` compara uma coluna com uma variável de sessão; as duas têm a mesma prioridade, e o MySQL recusa.

## O que foi feito
- `database/01_schema.sql`: banco criado com `utf8mb4_0900_ai_ci`, o padrão do MySQL 8 (não muda nenhuma tabela nem coluna).
- `.claude/skills/nova-migracao/SKILL.md`: tabela nova usa a mesma collation.
- `database/README.md`: requisito de collation anotado.
- `docs/roadmap.md` (etapa 2.2): a conexão da API usa a mesma collation.

## Ação necessária do dono
- [ ] Recriar o banco local: `DROP DATABASE IF EXISTS clinica_fonoaudiologia;`, depois `01`, `02`, `03`. `ALTER DATABASE` não basta, porque as colunas já criadas mantêm a collation antiga.
- [ ] Informar se as consultas rodaram sem erro.

## Verificação realizada
- Nenhuma outra comparação de texto com variável de sessão em `03_consultas_apoio.sql` (as demais usam ids numéricos). SQL não executado pelo agente.
