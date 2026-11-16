# R-029 — Tela do atendimento

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 6.5a — dados, clínicas, equipe (leitura), remarcar, cancelar |
| Branch / commit | desenvolvimento / commit `feat(etapa-6.4-6.5a)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). A 6.5 foi dividida:
- **6.5a** (feita);
- **6.5b** (🔒 P2): montar a equipe, registrar realização e falta, alerta de faltas. Depende da 6.3.

## O que foi feito
- `frontend/src/features/agenda/AtendimentoPage.jsx` (`/atendimentos/:id`):
  - paciente (link para a ficha), data e hora, situação e o motivo, quando cancelado ou remarcado;
  - clínicas (com "Alterar"), equipe só para leitura;
  - **Remarcar**: nova data e hora, depois abre o atendimento novo;
  - **Cancelar**: justificativa obrigatória, lembrando que a evolução continua obrigatória;
  - ações só para AGENDADO e para quem tem `ATENDIMENTO_AGENDAR`;
  - "Voltar" leva para a agenda no dia do atendimento.
- `rotas.jsx` — `/agenda` e `/atendimentos/:id`.

## Ação necessária do dono
- [ ] Abrir um atendimento agendado (ex.: 19/11 da Laura no seed): alterar clínicas, remarcar, cancelar outro.
- [ ] Validar a etapa 6.5a.
- [ ] **Responder a P2** (quem monta a equipe) para liberar 6.3 e 6.5b. É o que permite registrar o atendimento como REALIZADO e as faltas.

## Verificação realizada
- `npm run build:front` ok. Regras da API testadas na 6.2. Tela não vista no navegador.
