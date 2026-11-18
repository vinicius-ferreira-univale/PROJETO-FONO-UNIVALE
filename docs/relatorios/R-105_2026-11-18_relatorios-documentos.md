# R-105 — Relatórios de documentos clínicos: pendências, tempo até a aprovação, anamneses, evoluções atrasadas

| Campo | Valor |
|---|---|
| Data | 2026-11-18 |
| Fase / etapa | 13.5 |
| Branch / commit | desenvolvimento / commit `feat(etapa-13.5)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Continuação da Fase 13 (relatórios completos, com PDF e impressão), com o dono ausente e autorizando seguir.

## O que foi feito
**Backend**
- `GET /api/relatorios/documentos?inicio&fim` (`RELATORIO_VER`, escopo):
  - **documentos:** uma consulta junta os quatro tipos (evolução, PTD, PTG e anamnese) criados no período, só com autoria, situação e datas. Sem texto clínico, então não grava VIEW;
  - **sem_evolucao:** atendimentos já passados (realizado, falta, cancelado) do período sem evolução ou com evolução em rascunho, com dias desde o atendimento, professor e alunos.

**Frontend** (`features/relatorios/`)
- `documentos.js` (novo): pendências por autor, horas até a aprovação, média, mediana e máximo por tipo e por professor, e anamneses por tipo e situação.
- `DocumentosRelatorio.jsx` (novo), com quatro modos, na nova aba **Documentos**:
  - **Pendências por pessoa:** tabela por quem criou (rascunhos, aguardando, total) e a lista, que abre o documento;
  - **Tempo até a aprovação:** por tipo de documento e por professor que aprovou;
  - **Anamneses:** por tipo, com rascunho, aguardando, aprovadas e inativadas, mais a lista das inativadas;
  - **Evoluções atrasadas:** "Sem evolução" e "Evolução em rascunho", com os dias.
- `catalogo.js`: os 4 relatórios, todos imprimíveis e salváveis em PDF.

## Decisões
- O tempo até a aprovação conta da criação à aprovação. Um documento que voltou para correção conta o tempo total.
- O REMARCADO não entra em "evoluções atrasadas" (P6 ainda aberta, como no painel).

## Ação necessária do dono
- [ ] Relatórios → Documentos → abrir as 4 etiquetas e usar Imprimir / PDF em uma delas.

## Verificação realizada
- `require` das rotas, `npm run conferir -w backend` e `npm run build -w frontend`: OK.
- **Não** visto no navegador.
