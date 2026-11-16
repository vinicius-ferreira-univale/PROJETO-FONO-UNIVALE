# R-046 — Relatório de faltas por paciente e período

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 8.10 — relatório de faltas (RF45, consulta C3) |
| Branch / commit | desenvolvimento / commit `feat(etapa-8.10)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono).

## O que foi feito
- **Backend** (`backend/src/modules/relatorios/relatorios.*`):
  - `GET /api/relatorios/faltas?inicio&fim`: pacientes com falta no período, com as faltas justificadas e as não justificadas, mais quantos atendimentos contam (agendado, realizado, faltou). Os que têm mais faltas não justificadas vêm primeiro;
  - `GET /api/relatorios/faltas/:idPaciente?inicio&fim`: as datas das faltas, com justificativa e quem registrou;
  - permissão `RELATORIO_VER`, com o mesmo filtro de escopo das outras consultas; período de no máximo 400 dias.
- **Tela** `Relatórios`, com abas **Faltas** e **Extensionistas** (esta entra na 8.11) e período "De/Até" na URL.
  - Começa no **semestre atual**: em novembro, de 01/07 a 31/12.
  - Faltas: busca por nome ou prontuário, tabela no computador e cartões no celular.
  - O selo das não justificadas fica **amarelo com 2** e **vermelho com 3 ou mais**, o limite interno da RN24.
  - Tocar no paciente mostra as datas das faltas; cada data abre o atendimento.
  - Ex.: "a Laura faltou na terça, sem atestado" aparece como 1 não justificada, com a data e quem registrou.

## Decisões tomadas
- O período é por datas, e não por período letivo: o cadastro de períodos (5.1–5.3) está bloqueado pela B-01. Quando existir, basta trocar o padrão "semestre atual" pelo período letivo vigente.
- O relatório **só mostra**. Desligar o paciente continua sendo decisão da clínica, como o C3 já dizia.

## Ação necessária do dono
- [ ] Entrar como professor e conferir com o seed: no período do seed, o paciente com falta deve aparecer.
- [ ] Validar a etapa 8.10.

## Verificação realizada
- `require` do app OK; `npm run conferir` OK (81 trechos SQL); `npm run build` do front OK.
