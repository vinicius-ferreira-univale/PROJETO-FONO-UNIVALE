# R-094 — Abas do Acadêmico na mesma ordem do menu lateral

| Campo | Valor |
|---|---|
| Data | 2026-11-18 |
| Fase / etapa | 12.14 (ajuste) |
| Branch / commit | desenvolvimento / commit `fix(etapa-12.14)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
"Siga a sequência do menu lateral para este mini menu superior: 1º Grupos, 2º Matrículas, 3º Períodos Letivos."

## O que foi feito
- `frontend/src/features/academico/AcademicoPage.jsx`:
  - as abas seguem a ordem do menu: **Grupos → Matrículas → Períodos letivos**;
  - o rótulo "Períodos" passou a ser **"Períodos letivos"**, igual ao menu;
  - sem `?aba=` na URL, a tela abre em Grupos, a primeira aba;
  - os links do menu e do painel já levam à aba certa.

## Ação necessária do dono
- [ ] Conferir a ordem das abas em Gestão acadêmica.

## Verificação realizada
- `npm run build -w frontend` OK.
