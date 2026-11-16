# R-001 — Harness e reestruturação da documentação

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 0 e 1.1 — ponto de restauração, harness e documentação |
| Branch / commit | desenvolvimento / commit `chore(fase-0-1)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Reestruturar a documentação misturada (kit harness + docs do chat), eliminar ambiguidade e redundância, associar os arquivos,
organizar visualmente e criar o planejamento de fases em etapas pequenas. Decisões do dono nesta rodada: stack padrão Ser Chic;
criar git com ponto de restauração; apagar os docs 00–11 depois de migrar; remover o kit do projeto.

## O que foi feito

**Ponto de restauração**
- `git init`, branch `desenvolvimento`, commit `9b37321` com tudo como recebido.

**Harness (instanciado a partir do kit, preenchido para o APP FONO)**
- `HARNESS.md` — regras (banco do dono, etapa por prompt, relatório, trava do Google Drive, LGPD/dados fictícios), convenções Express/React adaptadas
  (catálogo de erros de constraint, permissões + escopo VINCULADOS, auditoria, nomes de tabela v9, sem compartilhar dados clínicos por WhatsApp).
- `CLAUDE.md`, `AGENTS.md`, `.gitignore`, `.gitattributes`.
- `.claude/settings.json`, `.claude/hooks/exigir-relatorio.js`, `.claude/skills/novo-relatorio/`, `.claude/skills/nova-migracao/`.

**Documentação — para onde foi cada arquivo antigo**

| Antigo | Novo |
|---|---|
| `README.md` | `README.md` (porta de entrada + mapas visuais) e `database/README.md` (instruções do banco) |
| `docs/00-visao-geral.md`, `01-glossario.md` | `docs/SPEC.md` §1, §3, §4, §5 |
| `docs/02-requisitos.md` | RF → cada `docs/modulos/mNN-*.md`; RNF → `docs/SPEC.md` §2 |
| `docs/03-regras-de-negocio.md` | RN → cada módulo (RN26–30 em `transversal-documentos-clinicos.md`) |
| `docs/04-modelo-de-dados.md` | `database/dicionario-de-dados.md` (com aviso de que descreve a v8) |
| `docs/05-fluxos-e-estados.md` | diagramas → M03, M04, M05, M07 e documentos clínicos |
| `docs/06-permissoes.md` | `docs/modulos/m01-acesso-e-permissoes.md` |
| `docs/07-integracoes.md` | Drive → M10; Vivver → M06; notificações → M11; auditoria → `transversal-auditoria-lgpd.md` |
| `docs/08-formularios.md` | evolução → M06; PTD → M07; PTG → M08; anamneses → M09 |
| `docs/09-decisoes.md` | `docs/decisoes.md` (tabela + ADR-01..11 na íntegra) |
| `docs/10-pendencias.md` | `docs/pendencias.md` (P1–P10 + P11–P16 vindos da v9) |
| `docs/11-modulos-e-backlog.md` | critérios de aceite → cada módulo; M00 → SPEC §4.4; ordem → `docs/roadmap.md` |
| `referencias/` | `docs/legado/` (formularios, reuniao) |
| `SKILL.md`, `LEIA-ME.md`, `PROMPT-CHAT-CLAUDE.md`, `modelos/` | removidos (o kit vive em `~/.claude/skills/iniciar-harness`) |

**Novos**
- `docs/roadmap.md` — 11 fases, cerca de 75 etapas (uma por prompt), com camada, referência, bloqueios por pendência e marcos.
- `docs/backlog.md` (B-01..B-13), `docs/seguranca.md`, `docs/relatorios/` (índice, R-000, R-001), `database/migrations/`.

**Banco**
- Nenhuma alteração. `database/01_schema.sql` e `03_consultas_apoio.sql` estavam sendo editados pelo dono (v9) e **ficaram fora deste commit**.

## Decisões tomadas
- As 14 decisões de 2026-11-16 em [decisoes.md](../decisoes.md) (stack, harness, trava do Drive, docs, v9 como fonte, ordem de clínicas/modelos, esquemas compartilhados — proposta).
- `pendencias.md` mantido como arquivo próprio (o modelo do harness só tinha "perguntas em aberto" por módulo): uma lista única facilita levar à clínica; os módulos apenas apontam.
- Nomes de tabela nos módulos já escritos como na v9 (maiúsculas); o dicionário fica em v8 até a etapa 1.2.

## Ação necessária do dono
- [ ] Ler `README.md`, `docs/SPEC.md` e `docs/roadmap.md` e validar a estrutura e as fases.
- [ ] Commitar a v9 do schema quando terminar (`database/01_schema.sql`, `03_consultas_apoio.sql`) e avisar — libera as etapas 1.2 e 1.3.
- [ ] Levar à clínica as pendências bloqueantes (etapa 1.5).

## Pendências / próximos passos
- Etapa 1.2 (docs × v9) e 1.3 (propostas de banco), depois Fases 2 e 3.

## Verificação realizada
- Links relativos conferidos por script (ver commit). Nenhum código para compilar. O hook foi copiado do kit sem alteração e não foi executado isoladamente.
