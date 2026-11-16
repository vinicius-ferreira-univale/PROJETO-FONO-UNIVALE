# R-028 — Tela da agenda

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 6.4 — agenda dia/semana com filtros |
| Branch / commit | desenvolvimento / commit `feat(etapa-6.4-6.5a)` (ver git log; mesmo commit da 6.5a, que divide o arquivo de rotas) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). Etapa 6.4.

## O que foi feito
- `frontend/src/features/agenda/AgendaPage.jsx` (`/agenda`):
  - visão **semana** (padrão; dias úteis sempre, sábado/domingo só com atendimento) ou **dia**;
  - ◀ Hoje ▶; filtros de clínica e situação; **tudo guardado na URL**;
  - cada atendimento mostra hora, paciente, clínicas, professor responsável e situação (cancelado/remarcado aparecem apagados);
  - "hoje" em destaque; clicar abre o atendimento.
- `AgendarForm.jsx` — agendar: busca de paciente (só ativos), data, hora, clínicas.
- `EscolherClinicas.jsx` — clínicas como botões que ligam/desligam (bom no celular).
- `features/agenda/api.js` — agenda, detalhe, opções de clínicas, ações.
- `frontend/src/lib/datas.js` — somar dias, início da semana (segunda), dias entre datas, fim de semana.

## Decisões tomadas
- Filtros por professor e aluno ficaram para depois: a lista de professores depende da equipe (4.4). A API já aceita esses filtros.

## Ação necessária do dono
- [ ] Logar como `joana@exemplo.edu`, abrir a Agenda em novembro/2026 (os atendimentos do seed são de 05/11, 12/11 e 19/11) e agendar um novo.
- [ ] Logar como aluno: só aparecem os atendimentos dos seus pacientes.
- [ ] Validar a etapa 6.4.

## Verificação realizada
- `npm run build:front` ok; funções de data conferidas (semana começando na segunda, virada de ano).
- Tela não vista no navegador.
