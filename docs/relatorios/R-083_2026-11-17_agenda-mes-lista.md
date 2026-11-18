# R-083 — Agenda com visões Mês e Lista e resumo do agendamento

| Campo | Valor |
|---|---|
| Data | 2026-11-17 |
| Fase / etapa | 12.5 |
| Branch / commit | desenvolvimento / commit `feat(etapa-12.5)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Da análise do protótipo:
- agenda com alternância **Lista / Calendário** e calendário do mês com "+" em cada dia;
- janela de "Novo atendimento" com **resumo**.

## O que foi feito
**Frontend**
- `frontend/src/features/agenda/AgendaPage.jsx`:
  - **quatro visões**: Dia, Semana (como antes), **Mês** e **Lista**. Anterior, Hoje e Próximo andam por dia, semana ou mês, conforme a visão;
  - **Mês** (computador): grade de segunda a domingo, com até 3 cartões por dia **na cor da situação** (hora, primeiro nome e clínica) e "+N mais". O **número do dia** abre aquele dia, e o **"+"** (ao passar o mouse) agenda naquele dia. Hoje fica destacado. No celular, vira a lista dos dias com atendimento;
  - **Lista**: tabela do mês com Data/hora, Paciente (com prontuário), Professor, Clínica, Situação e o ícone Ver;
  - **sem lixeira e sem "editar" genérico**: cancelar, remarcar, realizado e faltou continuam na tela do atendimento (ADR-19);
  - **também**: filtros e visões num cartão; título "Agenda de atendimentos" com a contagem do período; "+" em cada dia nas visões Dia e Semana.
- `frontend/src/features/agenda/AgendarForm.jsx`:
  - título "Novo atendimento";
  - **resumo do agendamento** (paciente, dia e hora, clínicas), com o aviso de que nasce "Agendado".
- `frontend/src/lib/datas.js`: `inicioMes`, `fimMes` e `somarMeses`.
- `frontend/src/lib/format.js`: `mesAno` ("novembro de 2026").

**Backend / banco:** nada. A grade do mês tem 42 dias, dentro do limite de 62 da API.

## Decisões tomadas
- **Situação e professor não ficam no formulário de agendar**, ao contrário do protótipo:
  - **situação:** todo agendamento nasce "Agendado";
  - **equipe:** continua na tela do atendimento, porque depende da permissão `EQUIPE_GERENCIAR` (P2) e da regra do professor responsável.
- **Não houve "Observações"**: a coluna não existe no banco e depende da clínica.

## Ação necessária do dono
- [ ] Na **Agenda**:
  - em **Mês**, conferir as cores por situação, o "+" em um dia (abre o agendamento já com a data) e o número do dia (abre o dia);
  - em **Lista**, conferir a tabela do mês.
- [ ] Em "Novo atendimento", conferir o resumo.
- [ ] Validar a etapa 12.5.

## Verificação realizada
- `npm run build -w frontend` OK.
- Conferência de componentes e hooks importados OK.
- **Datas testadas:** fim de mês, fevereiro bissexto, virada de ano e grade de 6 semanas.
- **Não** visto no navegador.
