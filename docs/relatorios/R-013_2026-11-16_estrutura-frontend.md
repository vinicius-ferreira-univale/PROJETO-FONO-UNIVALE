# R-013 — Estrutura do frontend

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 3.1 — Vite + React + Tailwind, tema, rotas |
| Branch / commit | desenvolvimento / commit `feat(etapa-3.1)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). Etapa 3.1: base do frontend.

## O que foi feito
- `frontend/` como workspace (scripts `dev:front` e `build:front` na raiz).
- `vite.config.js` — React; em dev, `/api` vai para `http://localhost:3001` (sem CORS).
- `tailwind.config.js` + `src/index.css`:
  - tokens de cor por variável (`fundo`, `superficie`, `texto`, `primaria`, `sucesso`, `alerta`, `perigo`, `info`…);
  - claro em `:root`, escuro em `.dark`;
  - extras: `min-h-tela` (100dvh), padding de área segura e animações curtas.
- `index.html` — `pt-BR`, `viewport-fit=cover`, tema aplicado antes de desenhar (sem piscar).
- `src/lib/cn.js` (clsx + tailwind-merge) e `src/lib/tema.js` (`useTema`: alterna e lembra no navegador).
- `src/rotas.jsx` — React Router com `/` (tela provisória com botão de tema) e 404.
- `frontend/README.md` — como rodar e a tabela de cores do tema.

## Decisões tomadas
- **Tailwind 3.4**, não 4: o 3 tem `tailwind.config.js`, que é como o HARNESS define tokens e tema.
- **React Router 7**, não 8: o 8 exige Node ≥ 22.22, e a máquina do dono tem 22.16. A API usada é a mesma; dá para subir quando o Node for atualizado.
- Paleta inicial azul-petróleo (saúde, contraste AA no claro e no escuro). Ajustável só no `index.css`.

## Ação necessária do dono
- [ ] `npm install` na raiz, `npm run dev:front`, abrir <http://localhost:5173> e testar "Alternar tema".
- [ ] Opinar sobre a cor principal (se a UNIVALE/clínica tiver identidade visual, trocar em `index.css`).

## Verificação realizada
- `npm run build:front` ok (Vite 8; CSS 6,7 kB, JS 316 kB antes do gzip).
- Não abri no navegador (sem acesso a um nesta sessão); o teste visual fica com o dono.
