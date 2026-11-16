# R-049 — Tela de avisos e indicador de "nova" no menu

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 8.6 — quadro de notificações (front) |
| Branch / commit | desenvolvimento / commit `feat(etapa-8.6)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono).

## O que foi feito
- **Tela Avisos** (`/notificacoes`, que estava "em construção"):
  - lista dos mais recentes para os mais antigos, paginada. O aviso novo tem uma bolinha, o texto em negrito e o selo "Nova";
  - cada aviso mostra o autor, a data e, quando foi para um perfil, "Para Aluno(a)";
  - tocar num aviso marca como lido e, se a pessoa tiver permissão, abre o registro (atendimento, ficha ou anamnese). Sem permissão, só marca como lido;
  - filtro "Só as novas" e botão "Marcar todas como lidas".
- **Indicador no menu:** um número vermelho no item "Avisos". No celular, como "Avisos" não está na barra inferior, o número também aparece no botão **Mais**.
  - A contagem é conferida a cada minuto e quando a pessoa volta para a aba. Não há push, e-mail nem WhatsApp, como pede o M11.
- `AppLayout` ganhou a propriedade `contadores` (`{ rota: número }`), que serve para qualquer item do menu no futuro.

## Ação necessária do dono
- [ ] Entrar como aluno (seed): o aviso "Reunião dos alunos na sexta às 17h" aparece como novo. Entrar como secretária: ele não aparece.
- [ ] Validar a etapa 8.6.

## Verificação realizada
- `npm run build` do front OK.
