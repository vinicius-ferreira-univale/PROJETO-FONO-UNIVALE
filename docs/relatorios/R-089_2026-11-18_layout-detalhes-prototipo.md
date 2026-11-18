# R-089 — Layout: detalhes do protótipo (cabeçalho fino, trilha no conteúdo, recolher no topo)

| Campo | Valor |
|---|---|
| Data | 2026-11-18 |
| Fase / etapa | 12.12 (nova) |
| Branch / commit | desenvolvimento / commit `feat(etapa-12.12)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
"Observe: o fundo do menu lateral é azul-escuro, e o cabeçalho não fica sobre o menu; fica de fora a fora no conteúdo principal" (print do protótipo).

## O que foi feito
O menu de altura inteira e o cabeçalho só sobre o conteúdo já tinham entrado na 12.10. O azul-escuro (`slate-800`, `#1e293b`, igual ao do print) entrou na 12.11. Agora entram os detalhes que faltavam.

**Frontend**
- `components/layout/AppLayout.jsx`:
  - **setinha de recolher ao lado da marca**, no topo do menu, como no print. Com o menu recolhido, a seta de expandir fica no rodapé;
  - **cabeçalho fino** (56 px), branco e sólido, **de fora a fora no conteúdo**: o nome da tela à esquerda (ex.: "Dashboard"); avisos, tema e usuário à direita;
  - **trilha "⌂ › Gestão clínica › Pacientes" no começo do conteúdo**, como no print, em vez de no cabeçalho. No Início ela não aparece.
- `components/ui/Page.jsx`: **o conteúdo ocupa a largura e fica alinhado à esquerda**, com as mesmas margens da trilha. Antes, ele ficava centralizado com largura menor.

**Backend / banco:** nada.

## Ação necessária do dono
- [ ] Recarregar com **Ctrl+F5** e conferir, no computador:
  - menu azul-escuro de cima a baixo, com a setinha ao lado da marca;
  - cabeçalho fino só sobre o conteúdo;
  - trilha acima do título (ex.: em Pacientes);
  - conteúdo usando a largura da tela.
- [ ] Validar a etapa 12.12.

## Verificação realizada
- `npm run build -w frontend` OK.
- Conferência de componentes importados OK (o único aviso foi um exemplo dentro de comentário, no `Page.jsx`).
- **Não** visto no navegador.
