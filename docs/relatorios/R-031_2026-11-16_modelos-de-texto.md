# R-031 — Modelos de texto

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 7.2 — modelos de texto (back + tela) |
| Branch / commit | desenvolvimento / commit `feat(etapa-7.2)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). Etapa 7.2.

## O que foi feito
- `backend/src/modules/sistema/modelosTexto.*` — `GET/POST/PUT /api/modelos-texto`:
  - a lista dos ativos (botões da evolução) fica aberta também a quem edita documentos;
  - inativos só para quem gerencia;
  - sem exclusão (inativar); auditoria.
- `frontend/src/features/sistema/ModelosTextoPage.jsx` (`/sistema/modelos-texto`):
  - cada modelo aparece como o botão vai aparecer na evolução, com o texto e a ordem;
  - janela para criar/editar (nome, ordem, texto, ativo).
- `features/sistema/api.js` — `useModelosTexto`, `useSalvarModeloTexto`.
- `docs/modulos/m13-sistema.md` (API) e `HARNESS.md` (armadilha do Zod abaixo).

## Decisões tomadas
- **Correção preventiva:** no Zod 4, `.default()` continua valendo dentro de `.partial()`. Um PUT sem `ordem` zeraria a ordem. O padrão ficou só no esquema de criação; testado e anotado no HARNESS.

## Ação necessária do dono
- [ ] Como professor ou aluno: Sistema → Modelos de texto; criar, reordenar e inativar um (some da evolução na 7.4).
- [ ] Validar a etapa 7.2.

## Verificação realizada
- `npm run conferir` OK (50 trechos SQL); `node --check`; app monta.
- Validação conferida: PUT parcial mantém a ordem; POST sem ordem usa 0.
- `npm run build:front` ok; tela não vista no navegador.
