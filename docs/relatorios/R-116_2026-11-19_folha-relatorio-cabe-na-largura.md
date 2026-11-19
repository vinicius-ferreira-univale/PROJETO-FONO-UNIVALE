# R-116 — Folha do relatório: tabela encolhe para caber na largura

| Campo | Valor |
|---|---|
| Data | 2026-11-19 |
| Fase / etapa | 13.13 |
| Branch / commit | desenvolvimento / commit `fix(etapa-13.13)` (ver git log) |
| Status | Concluído |

## Pedido
"Ao marcar mais colunas, a lista estoura o tamanho da folha. Precisa diminuir a fonte para caber 100%, mesmo que ela fique pequena."

## O que foi feito
`RelatorioImpressao.jsx`, `TabelaFolha` com ajuste automático (`useCaberNaLargura`):
- depois de montar, o sistema mede a tabela. Se ela for mais larga que a folha, desce um nível de cada vez até caber:
  - letra de 11 → 10 → 9 → 8 → 7 → 6 px;
  - a partir de 9 px, o espaço entre colunas também diminui;
  - último recurso: palavras longas (e-mails, nomes compostos) quebram dentro da célula;
- mede de novo quando a largura da folha muda (troca **em pé / deitada**) e quando mudam as colunas;
- a folha na tela tem a mesma largura útil do papel (190 mm em pé, 277 mm deitada; margem de 10 mm). O que cabe na prévia cabe na impressão e no PDF;
- cada tabela da folha se ajusta sozinha (relatório com mais de uma tabela).

## Ação necessária do dono
- [ ] Relatórios → Pacientes → marcar muitas colunas → Imprimir / PDF. Conferir que a tabela cabe na folha, em pé e deitada.

## Verificação realizada
- `npm run build -w frontend` sem erros; conferido no CSS gerado que os níveis (6–11 px, espaçamentos e quebra) existem.
