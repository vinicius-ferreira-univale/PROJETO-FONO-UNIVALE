# R-014 — Componentes base, parte 1

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 3.2 — Button, Card, Field/Input/Select/Textarea, Badge |
| Branch / commit | desenvolvimento / commit `feat(etapa-3.2)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). Etapa 3.2.

## O que foi feito
Em `frontend/src/components/ui/`, exportados por `index.js`:
- `Button` — variantes `primaria/secundaria/fantasma/perigo`, tamanhos `sm/md/lg/icone` (md = 44 px, bom para toque), `carregando` (spinner), `bloco`.
- `Card`, `CardHeader` (título, descrição, ações), `CardBody`.
- `Field` — rótulo, `*` de obrigatório, ajuda e erro. Liga rótulo e mensagens ao campo sozinho (acessível).
- `Input`, `Textarea`, `Select` (`opcoes=[{valor, rotulo}]`, `vazio`), `Checkbox`; borda vermelha quando inválido.
- `Badge` (tons) e `BadgeSituacao` (situação de documento clínico, vinda de `lib/dominio.js`).
- `frontend/src/lib/dominio.js` — começa com as situações de documento (o resto na 3.4).
- `frontend/src/features/dev/VitrinePage.jsx` — rota **`/vitrine`, só em desenvolvimento**, com todos os componentes e o botão de tema.

## Ação necessária do dono
- [ ] `npm run dev:front` e abrir <http://localhost:5173/vitrine>: conferir visual no claro/escuro e no celular (modo responsivo do navegador, 360 px).
- [ ] Validar a etapa 3.2.

## Verificação realizada
- `npm run build:front` ok; a vitrine não entra no build de produção (conferido no bundle).
- Sem teste visual no navegador nesta sessão.
