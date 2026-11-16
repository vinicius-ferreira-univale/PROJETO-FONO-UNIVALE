# R-060 — Permissões que faltavam (migração 001)

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 1.3 — catálogo de permissões (B-01) |
| Branch / commit | desenvolvimento / commit `feat(etapa-1.3)` (ver git log) |
| Status | Proposta — **aguardando o dono executar a migração 001** |

## Pedido
O dono pediu para continuar avançando as etapas por uma hora. A 1.3 travava 12 etapas; o agente **propôs** a mudança (regra 1: quem executa é o dono).

## O que foi feito
- `database/migrations/PENDING/001_permissoes_cadastros_avisos.sql` cria 5 códigos de permissão. Cada um vai só para o perfil mínimo:

| Código | Para quê | Quem recebe (proposta) | Etapas que destrava |
|---|---|---|---|
| `USUARIO_GERENCIAR` | Cadastrar professores, alunos e funcionários, bloquear e redefinir senha | Coordenação | 4.4, 4.5, 4.8b |
| `ACADEMICO_GERENCIAR` | Períodos letivos, grupos e matrículas | Coordenação | 5.1–5.3 |
| `CLINICA_GERENCIAR` | Cadastro de clínicas | Coordenação | 6.1 |
| `PACIENTE_SITUACAO_ALTERAR` | Alta, desligamento, arquivamento | Professores | 5.4b, 5.5b |
| `AVISO_PUBLICAR` | Aviso manual no quadro | Professores (o coordenador também é professor) | 8.7 |

- Os mesmos códigos entraram em `backend/src/shared/permissoes.js` e `frontend/src/lib/permissoes.js`. **Até a migração rodar, ninguém tem esses códigos**, então as ações respondem "sem permissão" e nada quebra.
- `npm run conferir:permissoes` passou a somar os códigos das migrações em `PENDING/` e `APPROVED/`, além do schema.
- Índice de migrações em `database/README.md`, B-01 no backlog e nova pergunta **P19** em pendências.

## Decisões tomadas
- Distribuição mínima: ampliar depois é só uma linha em `PERFIS_PERMISSOES`, mas tirar um acesso que já foi usado é mais delicado. A pergunta sobre a secretária e os alunos fica na P19.

## Ação necessária do dono
- [ ] Revisar e **executar** `database/migrations/PENDING/001_permissoes_cadastros_avisos.sql` no banco local e me avisar ("executei a 001").
- [ ] Levar a **P19** à clínica.
- [ ] Sair e entrar de novo no sistema depois de executar: as permissões são lidas a cada pedido, mas o menu usa as da sessão.

## Verificação realizada
- `npm run conferir` OK (20 permissões iguais no banco + migrações, no backend e no frontend).
