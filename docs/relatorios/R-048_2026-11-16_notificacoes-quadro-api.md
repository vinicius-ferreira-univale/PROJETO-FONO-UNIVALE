# R-048 — Quadro de notificações (API)

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 8.5 — quadro (C8) e leitura das notificações (RF41–42) |
| Branch / commit | desenvolvimento / commit `feat(etapa-8.5)` (ver git log) |
| Status | Concluído — aguardando validação (lista final de eventos depende da P9) |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). A 8.5 estava marcada 🔒 P9, mas a P9 só define **quais eventos** geram aviso. Isso é uma lista no código.
O quadro, a leitura e o indicador de "nova" não dependem da resposta, então foram feitos agora (mesmo critério usado na 7.3 e na 7.5).

## O que foi feito
- `GET /api/notificacoes`: o quadro da pessoa (consulta C8), paginado, dos mais recentes para os mais antigos.
  - Cada aviso traz: mensagem, autor, para qual perfil foi, se é **nova** para quem está lendo, e onde abrir o registro de origem.
  - Onde abrir: evolução e PTD → o atendimento; PTG → a ficha do paciente; anamnese → a própria anamnese.
- `GET /api/notificacoes/novas`: a contagem das não lidas, para o indicador do menu.
- `PUT /api/notificacoes/:id/lida` e `PUT /api/notificacoes/lidas`: marcar uma ou todas como lidas. A leitura vale só para quem marcou (RN45).
- Os perfis da sessão contam: o professor coordenador vê os avisos gerais, os de PROFESSOR e os de COORDENADOR. A secretária não vê um aviso enviado só para ALUNO.
- Eventos que já geram aviso: documento aguardando aprovação/aprovado, PTD criado, novo aluno responsável.

## Decisões tomadas
- Agendamento e cancelamento ainda **não** geram aviso: são muitos por dia e poderiam encher o quadro. Fica para a resposta da P9.
- O quadro é de todo usuário logado. Abrir o registro de origem continua exigindo a permissão dele, e quem não pode recebe 404 ("vê o aviso, mas não abre o registro").

## Ação necessária do dono
- [ ] Perguntar à clínica (P9): agendamento e cancelamento devem aparecer no quadro?
- [ ] Validar a etapa 8.5.

## Verificação realizada
- `require` do app OK; `npm run conferir` OK (90 trechos SQL).
