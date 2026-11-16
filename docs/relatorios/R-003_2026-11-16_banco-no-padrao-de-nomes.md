# R-003 — Banco no padrão de nomes do dono

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 1.2 — banco no padrão de nomes |
| Branch / commit | desenvolvimento / commit `feat(etapa-1.2)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Separador é `_`. Aplicar agora as regras de nomes no banco (tabelas no plural, atributos no singular, PK simples `id_<tabela>`,
sem chaves compostas), sem guardar a versão anterior como legado nem registrar histórico de mudança de padrão.
O dono autorizou nesta conversa a edição direta do `01_schema.sql` (banco ainda não criado).

## O que foi feito

**Banco**
- `database/01_schema.sql` reescrito:
  - sem chaves estrangeiras compostas: os subtipos ligam por `id_pessoa`; pasta do Drive e anamnese ligam por `id_atendimento`. As colunas `tipo_pessoa` dos subtipos e o UNIQUE auxiliar saíram.
  - atributos no singular: `alteracao`, `objetivo_especifico`, `estrategia`, `referencia`, `resposta`, `observacao`, `dado_anterior`/`dado_posterior`.
  - tabelas `EVOLUCOES_HISTORICOS` e `PACIENTES_SITUACOES_HISTORICOS` no plural.
  - `PERFIS_PERMISSOES` liga por `id_perfil`/`id_permissao`; `NOTIFICACOES.id_perfil_destino` é FK para `PERFIS`; view e carga inicial ajustadas.
  - datas padronizadas: `data_inicio`/`data_fim`, e `data_hora_*` para DATETIME.
  - nomes de constraint com o nome da tabela; histórico de situação com `ON DELETE RESTRICT`; erro de sintaxe corrigido em `PERMISSOES` (o comentário engolia a vírgula).
- `02_seed_dev.sql` e `03_consultas_apoio.sql` com os nomes novos (mesmos dados fictícios).
- `database/gerar_documentacao.py` (novo): gera `dicionario-de-dados.md` e `der.mmd` a partir do schema. Os dois foram gerados.
- Removidos: `der.png` (desatualizado), `docs/legado/reuniao/schema_v1_original.sql` e `der_v1_original.png`.

**Docs**
- Módulos, SPEC, HARNESS, README, decisões (ADR-01/03/05 sem referência a versões antigas), pendências, segurança, roadmap e skill `nova-migracao` com os nomes novos e sem menção a versões.
- `docs/backlog.md` refeito só com o que está aberto (B-01 a B-06).

## Decisões tomadas
- RN01 (subtipo bate com `tipo_pessoa`) e RN43 (pasta/anamnese do mesmo paciente do atendimento) passam para a API — B-02 e B-04.
- Mantidos os `UNIQUE` em pares (ex.: `RESPONSAVEIS_PACIENTES (id_responsavel, id_paciente)`): são regra de negócio, não chave.
- Dicionário e DER passam a ser gerados por script, sem edição manual.

## Ação necessária do dono
- [ ] Executar em um MySQL 8 **vazio**: `01_schema.sql`, `02_seed_dev.sql`, `03_consultas_apoio.sql` (etapa 1.4) e informar o resultado.
- [ ] Gerar o PNG do DER se precisar (mermaid.live ou extensão do VS Code): a geração automática pelo `npx` foi bloqueada pelas permissões desta sessão.

## Verificação realizada
- Script que confere cada tabela e coluna usada no seed, nas consultas e nos documentos contra o schema: nenhuma divergência.
- **O SQL não foi executado** em nenhum banco (regra 1). Erros que só o MySQL acusa, como restrições de FK em colunas geradas ou CHECK, só aparecem na etapa 1.4.
