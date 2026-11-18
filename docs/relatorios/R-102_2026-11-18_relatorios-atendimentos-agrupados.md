# R-102 — Relatórios de atendimentos: por clínica, por professor, dia e horário, cancelamentos e remarcações

| Campo | Valor |
|---|---|
| Data | 2026-11-18 |
| Fase / etapa | 13.2 |
| Branch / commit | desenvolvimento / commit `feat(etapa-13.2)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
O dono pediu "Relatórios completos para todo tipo de listagem, estatística e BI, com PDF e impressão" e autorizou continuar sozinho. Esta etapa segue o catálogo proposto na 13.1.

## O que foi feito
**Backend**
- `GET /api/relatorios/cancelamentos?inicio&fim`:
  - CANCELADO e REMARCADO do período, com motivo, quem registrou e quando;
  - escopo do usuário;
  - **VIEW na auditoria para cada linha**, porque o motivo pode ter dado de saúde.
- `GET /api/relatorios/atendimentos` **não devolve mais o motivo** (`justificativa_situacao`). Quem precisa do motivo usa o relatório auditado.

**Frontend** (`features/relatorios/`)
- **Tela reorganizada:**
  - abas por grupo: **Atendimentos · Pacientes · Acadêmico**;
  - etiquetas com os relatórios de cada grupo;
  - o subtítulo mostra o nome do relatório aberto.
- **`agrupar.js` (novo):** agrupa os atendimentos por clínica, professor responsável, dia da semana e horário (hora cheia), e calcula a presença.
- **`AgrupadoRelatorio.jsx` (novo):** tabela (ou cartões) com o total, uma barra proporcional, cada situação e a presença; filtro pelo nome do grupo; período no cartão de filtros.
  - **Por clínica:** atendimento com mais de uma clínica conta em cada uma.
  - **Por professor:** pelo professor que supervisionou; os sem professor ficam em "Sem professor responsável".
  - **Dia e horário:** duas tabelas, segunda a domingo e 07h, 08h…
- **`CancelamentosRelatorio.jsx` (novo):**
  - lista com motivo e quem registrou;
  - filtros: Cancelados/Remarcados, busca (inclusive no motivo) e período;
  - clicar abre o atendimento.
- **`catalogo.js`:** grupos e os 4 relatórios novos, todos imprimíveis e salváveis em PDF (Imprimir / PDF).

## Decisões
- A presença considera só realizados e faltas: cancelado e remarcado não contam como falta. Fica fácil de mudar se a clínica pedir outra conta.
- A barra é desenhada em SVG, sem estilo inline (HARNESS).

## Ação necessária do dono
- [ ] Relatórios → Atendimentos → abrir cada etiqueta, com o período do semestre.
- [ ] Imprimir / PDF em "Por clínica" e em "Cancelamentos e remarcações".
- [ ] Conferir se a fórmula da presença faz sentido para a clínica.

## Verificação realizada
- `require` das rotas, `npm run conferir -w backend` e `npm run build -w frontend`: OK.
- **Não** visto no navegador.
