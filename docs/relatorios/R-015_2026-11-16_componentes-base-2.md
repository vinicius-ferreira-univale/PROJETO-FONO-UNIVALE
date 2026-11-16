# R-015 — Componentes base, parte 2

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 3.3 — Modal, Page/PageHeader, estados, Alert, Toast |
| Branch / commit | desenvolvimento / commit `feat(etapa-3.3)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). Etapa 3.3.

## O que foi feito
Em `frontend/src/components/ui/`:
- `Modal`:
  - no celular abre de baixo (folha); no computador, centralizado;
  - fecha com Esc, com clique fora ou no X; o foco fica preso dentro e volta ao lugar ao fechar;
  - ao abrir, foca o primeiro campo do conteúdo; o rodapé respeita a área segura do iPhone.
- `Page` (largura e margens) e `PageHeader` (título, descrição, "Voltar", ações que descem no celular).
- `LoadingState`, `EmptyState` (sempre com o próximo passo) e `Alert` (`info/sucesso/alerta/perigo`).
- `ToastProvider` + `useToast()` → `toast.sucesso/erro/info(mensagem)`:
  - some em 4 s e mostra no máximo 3;
  - embaixo no celular, no canto superior direito no computador;
  - anunciado por leitor de tela.
- `main.jsx` envolve o app com o `ToastProvider`.
- `/vitrine` mostra todos (janela "Registrar falta", mensagens, avisos de faltas, lista vazia).

## Decisões tomadas
- O Modal guarda `onFechar` numa ref: se a tela criar a função a cada renderização, o foco não "pula" enquanto a pessoa digita.

## Ação necessária do dono
- [ ] Em `/vitrine`: abrir a janela (Esc, clique fora, Tab), disparar as mensagens, testar em 360 px.
- [ ] Validar a etapa 3.3.

## Verificação realizada
- `npm run build:front` ok. Sem teste no navegador nesta sessão.
