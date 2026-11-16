# R-004 — Alinhamento do seed, das consultas e do dicionário ao schema

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 1.2 — complemento |
| Branch / commit | desenvolvimento / commit `docs(etapa-1.2)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Conferir se `02_seed_dev.sql` e `03_consultas_apoio.sql` têm erros depois da mudança do schema, alinhar os documentos e refazer
o dicionário conforme o `01_schema.sql`. O dono confirmou que vale o schema do disco (padrão de nomes), e não a versão anterior que veio anexada.

## O que foi feito
- **Seed** (`database/02_seed_dev.sql`), conferido por script:
  - colunas existem e cada linha tem a quantidade certa de valores;
  - nenhum NOT NULL fica sem valor;
  - os ids referenciados existem;
  - o subtipo bate com `tipo_pessoa`;
  - as regras de aprovação, fases do PTD, falta e responsável atual são respeitadas.
  - Resultado: 74 linhas em 25 tabelas, nenhum erro. Sem alteração.
- **Consultas** (`database/03_consultas_apoio.sql`): cada `alias.coluna` existe na tabela daquele alias. Nenhum erro, sem alteração.
- **Documentos** (módulos, SPEC, HARNESS, README, README do banco): toda tabela, coluna e constraint citada existe no schema. Nenhum erro.
- **Dicionário** (`database/dicionario-de-dados.md`) regenerado, agora com descrição de **todas** as colunas:
  - PK e FK descritas a partir do schema, incluindo o papel (quem criou, quem aprovou…);
  - valores permitidos tirados dos CHECK;
  - glossário para as demais colunas.
- `database/gerar_documentacao.py`: passa a falhar se alguma coluna nova ficar sem descrição.

## Ação necessária do dono
- [ ] Validar o dicionário.
- [ ] Executar os três SQL num MySQL 8 vazio (etapa 1.4).

## Verificação realizada
- Somente conferência estática por script. **O SQL não foi executado** (regra 1).
