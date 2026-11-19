# R-108 — Relatórios: tabela na tela, folha em pé ou deitada, sem folha em branco

| Campo | Valor |
|---|---|
| Data | 2026-11-19 |
| Fase / etapa | 13.7 (ajuste da Fase 13 pedido na validação) |
| Branch / commit | desenvolvimento / commit `fix(etapa-13.7)` (ver git log) |
| Status | Concluído |

## Pedido
Na impressão de "Atendimentos por clínica":
- a folha saía só deitada (paisagem), sem opção de imprimir em pé;
- sobrava uma folha em branco no final.

Na tela, o dono quer ver **em lista/tabela o mesmo conteúdo que sai na impressão** antes de imprimir; gráficos são complemento (dashboard).

## O que foi feito
- **Tela de Relatórios** (`RelatoriosPage` + novo `RelatorioTabela.jsx`):
  - nova chave **"Tabela (como sai na impressão)" | "Gráficos e detalhes"**; a tabela é o padrão;
  - a tabela é montada pelo mesmo catálogo da folha (`catalogo.js`): mesmos números de resumo, mesmas seções e colunas, com o mesmo `#`;
  - filtros na barra: busca (filtra só o que se vê), período, situação (lista de atendimentos) e "há mais de N dias" (pacientes sem atendimento);
  - as telas anteriores (gráficos, cartões, links para a consulta) continuam em "Gráficos e detalhes".
- **Folha de impressão** (`RelatorioImpressao.jsx`): escolha **"Em pé (retrato)" / "Deitada (paisagem)"** acima da folha, fora da impressão.
  - Começa na orientação sugerida pelo catálogo; a escolha fica na URL (`orientacao=`).
  - A janela de impressão segue a folha escolhida.
- **Folha em branco no final:** a moldura das telas de impressão tinha altura mínima de uma tela inteira, e isso empurrava uma página vazia. Agora a altura é zerada na impressão (`print:min-h-0` em `LayoutImpressao`). O ajuste vale para todas as impressões.
- **Correção:** a aba Documentos dos relatórios usava `DocumentosRelatorio` sem importar, o que quebraria a tela ao abrir. Foi incluído o import. Uma varredura de todos os `.jsx` não achou outro caso.

## Ação necessária do dono
- [ ] Relatórios → qualquer relatório: conferir a tabela na tela (padrão) e a chave "Gráficos e detalhes".
- [ ] Imprimir / PDF → testar "Em pé" e "Deitada" e confirmar que não sai mais folha em branco no final.
- [ ] Abrir a aba **Documentos** dos relatórios (corrigida).
- [ ] Dizer se quer o **painel com gráficos e filtros também na tela Início** (dashboard). Hoje o painel fica em Relatórios → Visão geral → "Gráficos e detalhes".

## Verificação realizada
- `npm run build -w frontend` sem erros.
- Varredura de componentes JSX usados sem import.
