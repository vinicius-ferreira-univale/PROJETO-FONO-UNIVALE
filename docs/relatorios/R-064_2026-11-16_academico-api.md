# R-064 — Períodos letivos, grupos e matrículas (API)

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 5.1 (períodos e grupos) + 5.2 (matrículas e troca de grupo) — RF10, RF11, RN13 |
| Branch / commit | desenvolvimento / commit `feat(etapa-5.1-5.2)` (ver git log) |
| Status | Concluído — funciona depois da migração 001. As telas (5.3) ficam para o próximo prompt |

## Pedido
Continuação do desenvolvimento (uma hora, autorizada pelo dono).

## O que foi feito
- Novo módulo `backend/src/modules/academico/` (um repository por tabela: períodos, grupos, matrículas).
- **Períodos letivos:** listar (com quantos alunos ativos), criar e editar, inclusive encerrar ou cancelar o período.
  - Data final antes da inicial → recusado.
  - Nome repetido ("2026/2") → mensagem da constraint.
- **Grupos:** listar, criar, editar e inativar.
- **Matrículas:**
  - matricular um aluno num grupo do período;
  - se o aluno **já tem grupo ativo** naquele período, é uma **troca**: a matrícula atual é encerrada hoje e a nova criada na mesma transação (RN13). Ex.: o Patrick sai do GP1 e vai para o GP3, e o GP1 fica no histórico com data final;
  - período e grupo inativos, aluno inativo ou "já está neste grupo" → recusado com mensagem clara;
  - trancar, cancelar ou encerrar uma matrícula ativa.
- Ler períodos e grupos basta estar logado; gravar e ver matrículas exige `ACADEMICO_GERENCIAR`. Tudo com auditoria e sem exclusão.

## Ação necessária do dono
- [ ] Executar a migração 001 (ela também libera esta parte para a coordenação).
- [ ] Validar as etapas 5.1 e 5.2. As telas ficam na 5.3.

## Verificação realizada
- `require` do app OK; `npm run conferir` OK (113 trechos SQL conferidos contra o schema).
