# R-010 — Catálogo de erros do banco

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 2.4 — catálogo de erros do banco |
| Branch / commit | desenvolvimento / commit `feat(etapa-2.4)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). Etapa 2.4: erro de UNIQUE/CHECK/FK do MySQL nunca vira 500; vira mensagem em português.

## O que foi feito
- `backend/src/shared/errosBanco.js` — `traduzirErroBanco(err)`:
  - **UNIQUE (1062)** → 409, com a mensagem da constraint. Ex.: `uk_pacientes_alunos_um_atual` → "Este paciente já tem um aluno responsável atual.";
  - **CHECK (3819)** → 400, mensagem da regra. Ex.: `chk_ptds_fases`;
  - **FK pai inexistente (1452)** → 400, "Não foi possível salvar: a clínica informada não existe.";
  - **FK em uso (1451)** → 409, "Não é possível excluir: este registro está em uso (atendimentos).";
  - campo nulo (1048), texto longo demais (1406) e valor inválido (1292/1366/3140) → 400;
  - banco fora do ar ou credencial errada → 503.
- Mensagens para **todas** as 34 UNIQUE e 34 CHECK do schema, e nome amigável das 30 tabelas.
- `backend/src/middlewares/errorHandler.js` — usa o catálogo antes de cair no 500.
- `backend/scripts/conferir-erros-banco.js` + `npm run conferir:erros -w backend` — acusa constraint do schema sem mensagem, ou mensagem de constraint que não existe mais.

## Ação necessária do dono
- [ ] Ler as mensagens em `errosBanco.js` (são o que a secretária e os alunos vão ver) e ajustar o tom, se quiser.

## Verificação realizada
- `npm run conferir:erros` → "OK: 68 constraints e 30 tabelas com mensagem."
- Tradução testada com mensagens reais do MySQL 8 para 1062, 3819, 1452, 1451, 1048 e conexão recusada; erro que não é do banco → `null` (vai para o 500 genérico).
- Critério de aceite da fundação (SPEC §4.4) "violação de `uk_pacientes_alunos_um_atual` vira mensagem, não 500" atendido no nível do tradutor; o teste de ponta a ponta depende do módulo de pacientes (5.4).
