# R-005 — Erros ao executar seed e consultas

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 1.4 — execução no MySQL local (dono) |
| Branch / commit | desenvolvimento / commit `docs(etapa-1.4)` (ver git log) |
| Status | Concluído — aguardando o dono reexecutar |

## Pedido
O dono executou `02_seed_dev.sql` e `03_consultas_apoio.sql` no MySQL Workbench e recebeu:
- `Error 1054: Unknown column 'data_inicio'` no INSERT em `PERIODOS_LETIVOS`;
- `Error 1146: Table 'vw_permissoes_pessoa' doesn't exist` na C1.

## Diagnóstico
O banco local foi criado com a versão **anterior** do schema, e não com o `01_schema.sql` atual:
- na versão anterior, `PERIODOS_LETIVOS` tinha `data_inicial`/`data_final`;
- a versão anterior tinha um erro de sintaxe em `PERMISSOES` (o comentário `-- ...` engolia a vírgula). O script parava ali, então `PERFIS_PERMISSOES`, as FKs, as views e a carga inicial não eram criadas;
- as tabelas criadas antes desse ponto existiam, e por isso os INSERTs anteriores do seed funcionaram.

O `01_schema.sql` atual tem `data_inicio`/`data_fim`, cria as 3 views e não tem esse erro. Seed e consultas não precisam de correção.

## O que foi feito
- `database/README.md`: seção "Recriar o banco de desenvolvimento" (DROP só em dev, consulta para conferir 30 tabelas + 3 views, dica do Workbench).

## Ação necessária do dono
- [ ] No MySQL **local**: `DROP DATABASE IF EXISTS clinica_fonoaudiologia;`
- [ ] Abrir o `database/01_schema.sql` **do projeto** (não uma aba antiga do editor) e executar.
- [ ] Conferir: 30 tabelas (BASE TABLE) e 3 views.
- [ ] Executar `02_seed_dev.sql` e depois `03_consultas_apoio.sql`; informar o resultado ou o primeiro erro.

## Verificação realizada
- Conferido no arquivo atual: colunas de `PERIODOS_LETIVOS`, as 3 `CREATE VIEW` e a definição de `PERMISSOES`. O SQL não foi executado pelo agente (regra 1).
