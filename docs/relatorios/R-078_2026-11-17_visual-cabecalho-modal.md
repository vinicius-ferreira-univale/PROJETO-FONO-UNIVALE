# R-078 — Visual moderno: cabeçalho, menu do usuário e janela modal

| Campo | Valor |
|---|---|
| Data | 2026-11-17 |
| Fase / etapa | 12.1 (Fase 12 nova, pedido do dono) |
| Branch / commit | desenvolvimento / commit `feat(etapa-12.1)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
"Vamos melhorar a parte do design, está feio e antigo; deixar mais elegante, moderno e bonito." Os pontos pedidos:
- cabeçalho de fora a fora;
- usuário logado no canto superior direito (com os itens do menu dele);
- modo claro/escuro no cabeçalho;
- listas ao entrar, com "adicionar novo";
- adicionar e editar em janela modal no centro, com efeito lightbox;
- ícones de ver, editar e excluir nas listas.

O pedido foi dividido em duas etapas: **12.1** (layout e visual, esta) e **12.2** (padrão de listas com ações). A 12.2 depende de uma decisão do dono sobre "excluir".

## O que foi feito
**Frontend**
- `frontend/src/components/layout/AppLayout.jsx` (reescrito):
  - **cabeçalho fixo de fora a fora**, translúcido com desfoque: marca à esquerda; **avisos** (sino com contador), **tema** (sol/lua) e **usuário** à direita;
  - **menu lateral** abaixo do cabeçalho, só com a navegação. Item ativo em destaque e grupos com título discreto;
  - no celular, a barra inferior continua, e o "Mais" abre só o menu.
- `frontend/src/features/auth/LayoutComSessao.jsx`: **menu do usuário** com a bolinha das iniciais, nome e perfil (no celular, só a bolinha). Ao abrir, mostra nome completo, perfil, **Minha conta** e **Sair**.
- `frontend/src/components/ui/MenuSuspenso.jsx` (novo componente base): menu que abre abaixo de um botão e fecha com Esc, clique fora ou ao escolher.
- `frontend/src/components/ui/Modal.jsx`: **sempre no centro**, também no celular (antes subia de baixo), com **fundo escurecido e desfocado**, animação suave ao abrir, cantos e espaços maiores e rodapé destacado.
- **Visual dos componentes base:**
  - `Card.jsx`: cantos maiores e sombra leve;
  - `Button.jsx`: cantos e sombra leve, com efeito ao tocar;
  - `Field.jsx`: cantos maiores;
  - `Lista.jsx`: tabela e cartões com sombra, linhas mais arejadas, cartão que "sobe" ao passar o mouse;
  - `Page.jsx`: título mais elegante.
- `frontend/src/components/ui/Icone.jsx`: ícones novos (sol, usuário, seta, adicionar, **visualizar, editar, excluir**, menu). Os três últimos já ficam prontos para a 12.2.
- `frontend/tailwind.config.js` e `frontend/src/index.css`: tokens de sombra (`cartao`, `elevado`, `flutuante`), animação `surgir`, fundo e bordas mais suaves nos dois temas e pilha de fontes (Inter se houver, senão Segoe UI, San Francisco ou Roboto).

**Backend / banco:** nada.

**Docs**
- `docs/roadmap.md`: Fase 12 (12.1 ☑️, 12.2 ⏳).
- `docs/decisoes.md`: ADR-18.
- `HARNESS.md`: o MenuSuspenso entrou na lista de componentes, mais a regra do layout e da janela modal.

## Decisões tomadas
- **ADR-18:** cabeçalho de fora a fora e janela modal no centro, com efeito lightbox.
- **O sino de avisos fica no cabeçalho e também no menu lateral.** No celular, o menu lateral é a barra inferior.
- **A fonte Inter não foi instalada:** a instalação do pacote foi bloqueada pelas permissões do ambiente. A fonte do sistema já dá um bom resultado.

## Ação necessária do dono
- [ ] Abrir o sistema (`npm run dev:front`) e conferir, no tema claro e no escuro: o cabeçalho, o menu do usuário no canto direito (Minha conta e Sair), o sino com o número de avisos e a troca de tema.
- [ ] Abrir qualquer janela (ex.: Pacientes → Novo): ela abre no centro, com o fundo desfocado.
- [ ] Conferir no celular (360px): cabeçalho compacto, barra inferior e janelas no centro.
- [ ] (Opcional) Para usar a fonte Inter: `npm install @fontsource-variable/inter -w frontend`. Depois, me avise para eu importar a fonte no `main.jsx`.
- [ ] **Decidir o que "excluir" significa nas listas**, para a 12.2 (ver a pergunta no fim do resumo da conversa).
- [ ] Validar a etapa 12.1.

## Verificação realizada
- `npm run build -w frontend` OK.
- **Não** visto no navegador por mim.
