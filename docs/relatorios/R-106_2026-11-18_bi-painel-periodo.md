# R-106 — BI: painel do período comparado ao período anterior

| Campo | Valor |
|---|---|
| Data | 2026-11-18 |
| Fase / etapa | 13.6 (13.6b registrada) |
| Branch / commit | desenvolvimento / commit `feat(etapa-13.6)` (ver git log) |
| Status | Concluído — aguardando validação; 13.6b aguarda decisão |

## Pedido
Fase 13: "relatórios para todo tipo de listagem, estatística e **BI**, com PDF e impressão". O dono está ausente e autorizou seguir.

## O que foi feito
- **Nova aba "Visão geral" → Painel do período**, a tela que abre primeiro em Relatórios:
  - **7 indicadores**: atendimentos, realizados, faltas, presença, cancelados, remarcados e pacientes;
  - cada um comparado ao **período anterior de mesmo tamanho**, com a variação em % (em pontos percentuais na presença);
  - a cor diz se a mudança é boa: em faltas, cancelamentos e remarcações, subir aparece em vermelho;
  - **gráfico por mês** (realizados, agendados, cancelados), o mesmo do dashboard;
  - **rankings**: clínicas e professores com mais atendimentos, com a presença.
- `bi.js` (novo): indicadores, variação, comparação e série mensal (meses sem atendimento aparecem com zero).
- `api.js`: `useRelatorioComparativo` busca o período e o anterior numa consulta só. Usa a rota que já existia.
- `inicio/Indicadores.jsx`: o gráfico mensal e o cartão de número passaram a ser exportados para reaproveitar.
- `catalogo.js`: o painel sai na folha com a tabela de comparação, a de meses e as de clínicas e professores.

## Pendente de decisão (13.6b)
**Exportar para planilha (CSV/Excel)** facilitaria levar os dados ao Power BI, mas faz os dados de pacientes saírem do sistema. É decisão do dono, junto com a clínica (LGPD). Fica registrada no roadmap.

## Ação necessária do dono
- [ ] Relatórios → Visão geral:
  - [ ] usar o período do semestre;
  - [ ] conferir as variações e o gráfico;
  - [ ] usar Imprimir / PDF.
- [ ] Decidir sobre a exportação para planilha (13.6b).

## Verificação realizada
- `npm run build -w frontend` OK.
- **Não** visto no navegador.
