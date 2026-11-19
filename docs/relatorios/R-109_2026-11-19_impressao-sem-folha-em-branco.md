# R-109 — Impressão: fim da folha em branco nas folhas deitadas

| Campo | Valor |
|---|---|
| Data | 2026-11-19 |
| Fase / etapa | 13.7 (continuação) |
| Branch / commit | desenvolvimento / commit `fix(etapa-13.7)` (ver git log) |
| Status | Concluído |

## Pedido
"Na impressão ainda sobra uma página em branco."

## Causa
A folha deitada usa a página nomeada "paisagem" do CSS de impressão. O resto do documento fica na página padrão em pé. São coisas que vêm depois da folha, mesmo vazias: o fim da moldura e a área de avisos do app. Na troca de página nomeada, o navegador abre uma página nova, e assim sobrava uma **2ª folha em pé e em branco**. A correção do R-108, que zerou a altura mínima, não resolvia esse caso.

## O que foi feito
- `Folha` agora marca a orientação (`data-folha`).
- No `index.css`, regra de impressão: quando há folha deitada, o documento inteiro usa a página "paisagem" (`body:has([data-folha="paisagem"]) { page: paisagem; }`). Assim não há troca de página no fim.
- Vale para todas as impressões deitadas: relatórios, PTD e PTG.

## Verificação realizada
- Página de teste com a mesma estrutura, impressa em PDF pelo Edge sem janela:
  - sem a regra: 2 páginas (a 2ª em pé e vazia);
  - com a regra: 1 página deitada.
- `npm run build -w frontend` sem erros.

## Ação necessária do dono
- [ ] Imprimir de novo "Atendimentos por clínica" (deitada e em pé) e confirmar que sai uma página só.
- [ ] Imprimir um PTD ou PTG para confirmar o mesmo.
