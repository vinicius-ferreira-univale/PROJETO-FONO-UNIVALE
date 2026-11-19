# R-113 — Nomes configuráveis, A+ da letra, fundo da tela de entrada e barra de rolagem

| Campo | Valor |
|---|---|
| Data | 2026-11-19 |
| Fase / etapa | 13.11 |
| Branch / commit | desenvolvimento / commit `feat(etapa-13.11)` (ver git log) |
| Status | Concluído |

## Pedido
1. "APP FONO" (nome da aplicação) e "Clínica-Escola UNIVALE" (nome da clínica) configuráveis.
2. Opção de aumentar a **fonte** (A+), não zoom.
3. Fundo da tela de entrada configurável:
   - imagem translúcida (opacidade), com efeito vidro/plástico ou embaçada;
   - cor sólida;
   - modelos de cores.
4. Janelas e páginas sem barra de rolagem:
   - na ficha do paciente, depois de adicionar dois responsáveis, a página passou da tela e não rolou;
   - Configurações também não rolava.

## O que foi feito
**4. Rolagem (correção)**
- **Causa:** a janela (`Modal`) travava a rolagem da página ao abrir e devolvia "o valor anterior" ao fechar. Quando duas janelas fecham juntas, a limpeza pode rodar na ordem trocada. Exemplo: a lista de responsáveis e o formulário que a abriu. A janela de baixo devolvia o valor da página livre, e logo depois a de cima devolvia "travada". Resultado: a **página inteira ficava sem rolagem** até recarregar, em qualquer tela (por isso Configurações também).
- **Correção:** a trava agora acompanha a **pilha de janelas abertas**. Está travada se há alguma janela aberta e livre quando não há nenhuma, em qualquer ordem. Usa a classe `overflow-hidden` no `body`.
- O conteúdo da janela ganhou `min-h-0`, então janela com muito conteúdo rola por dentro, com cabeçalho e rodapé fixos.

**2. Tamanho da letra (A− / A+)**
- Botões **A− / A+** no cabeçalho (computador) e "Tamanho da letra" no menu do usuário (celular e computador). Cinco níveis: 100%, 112%, 125%, 137% e 150%.
- **Só a letra cresce:**
  - todos os tamanhos de letra do Tailwind (`text-xs` … `text-4xl`) e os tamanhos próprios novos (`text-f10` … `text-f20`) são multiplicados por `--escala-fonte`;
  - margens, larguras e ícones não mudam;
  - os `text-[Npx]` das telas viraram `text-fN` (21 arquivos);
  - as impressões continuam em px fixos, e no papel a escala volta a 1.
- A escolha fica no navegador (`app-fono:fonte`) e é aplicada no `index.html` antes de desenhar a tela, sem piscar.
- `lib/cn`: a junção de classes reconhece `text-fN` como tamanho. Antes, ela trataria como cor e poderia apagar a cor do texto.

**1. Nomes**
- Novas configurações em **Identidade visual**: `nome_aplicacao` (padrão "APP FONO") e `nome_clinica` (padrão "Clínica-Escola de Fonoaudiologia · UNIVALE").
- Aparecem no menu, na tela de entrada, na página Sobre e no **título da aba do navegador**.

**3. Tela de entrada** (nova seção de Configurações, com **prévia**)

| Configuração | Opções |
|---|---|
| `login_fundo_tipo` | padrão (cor do tema) · cor sólida · modelo de cores · imagem |
| `login_fundo_cor` | seletor de cor (#RRGGBB) |
| `login_fundo_modelo` | Azul institucional, Oceano, Aurora, Floresta, Pôr do sol, Lavanda, Grafite (gradientes em `tailwind.config.js`) |
| `login_fundo_imagem_url` | link da imagem |
| `login_fundo_desfoque` | nenhum · leve · médio · forte (embaçado) |
| `login_fundo_camada` | nenhuma · clara leve/forte · escura leve/forte (deixa a imagem translúcida) |
| `login_cartao_estilo` | sólido · vidro (translúcido desfocado) · plástico fosco · transparente |

- O texto fora do quadro (nome, avisos) fica branco ou escuro conforme o fundo.
- Todas são `aberta` (lidas sem login em `/configuracoes/identidade`), porque a tela de entrada precisa.
- Configurações que são lista mostram um **select**; a cor mostra o **seletor de cor**.

## Exceção ao "somente Tailwind" (ADR-30)
A cor sólida e a imagem de fundo vêm do banco. Por isso passam por **variável CSS no `style`** (`--fundo-login-cor`, `--fundo-login-img`), e a classe Tailwind lê a variável (`bg-[color:var(--fundo-login-cor)]`). Não há outra forma de usar um valor configurado.

## Ação necessária do dono
- [ ] Ficha de um paciente: adicionar dois ou mais responsáveis e conferir que a página rola. Abrir Configurações e conferir a rolagem.
- [ ] Testar A− / A+ no cabeçalho e no menu do usuário.
- [ ] Configurações → Identidade visual: nome do sistema e nome da clínica.
- [ ] Configurações → Tela de entrada: testar cor, modelo e imagem (com desfoque, camada e estilo do quadro). Sair e conferir a tela de entrada.

## Observações
- O nome do aplicativo **instalado** (PWA, ícone no celular) vem do `manifest`, gerado no build. Ele continua "APP FONO". Mudar isso exige trocar no `vite.config.js` e gerar o build de novo.

## Verificação realizada
- `npm run conferir -w backend` OK; validação das chaves novas testada com `node` (cor `#AABBCC` → `#aabbcc`; opção inválida recusada).
- `npm run build -w frontend` sem erros. Conferido no CSS gerado: escalas de letra, gradientes, desfoque, vidro e variáveis.
- `cn('text-f15 text-texto', 'text-texto-suave')` mantém o tamanho e a cor.
