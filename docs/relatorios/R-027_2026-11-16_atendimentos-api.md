# R-027 — Atendimentos na API

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 6.2 — agendar, remarcar, cancelar, clínicas, agenda com escopo |
| Branch / commit | desenvolvimento / commit `feat(etapa-6.2)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). **6.1 (cadastro de clínicas) pulada**: sem código de permissão (B-01, etapa 1.3). Para agendar basta a lista de clínicas, que o seed já tem.

## O que foi feito
- `modules/atendimentos/`:
  - `atendimentos.repository.js` — agenda com filtros por período, clínica, professor, aluno, paciente e situação; para cada atendimento, as clínicas e o professor responsável; trava `FOR UPDATE` para mudar a situação;
  - `atendimentosClinicas.repository.js`, `atendimentosParticipantes.repository.js` (equipe, só leitura);
  - service, controller e rotas.
- Regras:
  - agenda de até 62 dias, a data final inclui o dia todo;
  - agendar exige paciente existente e pelo menos uma clínica ativa (repetidas são ignoradas);
  - **remarcar** = atual vira REMARCADO (com quem e quando) e nasce um novo AGENDADO com as mesmas clínicas, na mesma transação;
  - **cancelar** exige justificativa;
  - só AGENDADO pode ser alterado (outro estado → 409);
  - atendimento fora do escopo do aluno → 404;
  - auditoria em tudo.
- `modules/sistema/clinicas.*` — `GET /api/clinicas/opcoes` (clínicas ativas; basta login).
- `docs/modulos/m05-agenda-e-atendimentos.md` — seção API.

## Decisões tomadas
- Avisos de agenda (`ATENDIMENTO_AGENDADO`/`CANCELADO`) **não** foram ligados: a lista final de eventos é a pendência P9.
- Agendar paciente com alta ou desligado não foi bloqueado (não há regra documentada). Se a clínica quiser, vira pergunta.

## Ação necessária do dono
- [ ] Testar com o banco: login `joana@exemplo.edu`; `GET /api/atendimentos?inicio=2026-11-01&fim=2026-11-30`; agendar, remarcar e cancelar (ou pela tela, 6.4/6.5).
- [ ] Validar a etapa 6.2.

## Verificação realizada
- `npm run conferir` OK (45 trechos SQL); app monta com as rotas.
- Regras testadas com repositórios falsos — 10 cenários com o resultado esperado:
  - período ajustado ao dia inteiro; período invertido e de 90 dias → 400;
  - agendar com clínica repetida (vira única); clínica inexistente → 400; paciente inexistente → 404;
  - remarcar leva as clínicas para o novo; remarcar/cancelar o que já mudou → 409;
  - cancelar grava a justificativa.
- `GROUP_CONCAT`, `FIELD` e `FOR UPDATE` só se confirmam no MySQL.
