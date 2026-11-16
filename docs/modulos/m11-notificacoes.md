# M11 — Notificações

> Código:
> - backend: `backend/src/modules/notificacoes/` (serviço `notificar(...)` chamado pelos outros módulos);
> - frontend: `frontend/src/features/notificacoes/`.
>
> Etapas **8.5–8.7** do [roadmap](../roadmap.md). Fonte: reunião 28/10/2026. Índice geral: [../SPEC.md](../SPEC.md).

## Para que serve
Quadro interno de avisos (sem push, e-mail ou WhatsApp): eventos automáticos e avisos escritos pela coordenação.

## Como funciona
Cada evento grava uma linha em `NOTIFICACOES` com `tabela_ref`/`id_ref` apontando para o registro de origem. Quem não tem permissão vê o aviso, mas não abre o registro.

| `tipo_evento` (sugestão) | Quando | Destino |
|---|---|---|
| `PTD_CRIADO` | Aluno cria um PTD | Geral |
| `DOCUMENTO_AGUARDANDO_APROVACAO` | Evolução, PTD, PTG ou anamnese vai para aguardando | Geral |
| `DOCUMENTO_APROVADO` | Professor aprova | Geral |
| `PACIENTE_ATRIBUIDO` | Novo aluno responsável | Geral |
| `ATENDIMENTO_AGENDADO` / `CANCELADO` | Mudança na agenda | Geral |
| `AVISO_MANUAL` | Professor ou coordenação escreve um aviso | Geral ou um perfil |

A lista final é definida na implementação ([P9](../pendencias.md)); nenhum evento exige mudança no banco.

## Requisitos

| ID | Requisito | Prior. |
|---|---|---|
| RF41 | Gerar notificação automática nas ações relevantes. | M |
| RF42 | Quadro de notificações com indicador de "nova" por usuário; notificação geral ou por perfil. | M |
| RF43 | Aviso manual escrito por professor ou coordenação, para todos ou para um perfil. | B |

## Regras de negócio

| ID | Regra | Onde |
|---|---|---|
| RN45 | `id_perfil_destino` vazio vai para todos; preenchido, só para aquele perfil. "Nova" = sem registro de leitura daquela pessoa. | Banco + consulta C8 |

## Dados
`NOTIFICACOES`, `NOTIFICACOES_LEITURAS`.

## Eventos já ligados
| Evento | Onde |
|---|---|
| `DOCUMENTO_AGUARDANDO_APROVACAO` / `DOCUMENTO_APROVADO` | Núcleo de documentos (evolução, PTD, PTG, anamnese) |
| `PTD_CRIADO` | PTD |
| `PACIENTE_ATRIBUIDO` | Troca do aluno responsável |

`ATENDIMENTO_AGENDADO` / `CANCELADO` existem no catálogo, mas ainda não são gerados: esperam a lista final da P9, porque podem gerar muitos avisos.

## API (quadro — etapa 8.5)
| Rota | Permissão | Faz |
|---|---|---|
| `GET /api/notificacoes?pagina&porPagina&novas=1` | login | Quadro (C8), dos mais recentes para os mais antigos: `mensagem`, `tipo_evento`, `autor`, `perfil_destino`, `nova`, `tabela_ref` + `id_destino` (onde abrir: evolução/PTD → atendimento; PTG → paciente; o resto → o próprio registro) |
| `GET /api/notificacoes/novas` | login | `{ novas }` — contagem para o indicador do menu |
| `PUT /api/notificacoes/:id/lida` | login | Marca como lida para quem pediu; aviso que a pessoa não vê → 404 |
| `PUT /api/notificacoes/lidas` | login | Marca todas como lidas |
| `POST /api/notificacoes` `{ mensagem, perfil? }` | `AVISO_PUBLICAR` (professores — migração 001) | Aviso manual (RF43, etapa 8.7): sem perfil = todos; com perfil = só ele. Até 255 caracteres; fica lido para quem escreveu; auditoria `INSERT` |

Tela `Avisos` (`/notificacoes`, etapa 8.6): lista paginada com a bolinha de "nova", o filtro "Só as novas" e o botão "Marcar todas como lidas". Tocar num aviso marca como lido e abre o registro, se a pessoa tiver permissão.
O menu mostra o número de avisos novos (no celular, também no botão "Mais"). A contagem é conferida a cada minuto e quando a janela volta ao foco, sem push.

Perfis da sessão: o professor coordenador vê também os avisos para `COORDENADOR`. Ler de novo não duplica a leitura (`uk_notificacoes_leituras_notificacao_pessoa`).

## Critérios de aceite
- [x] O indicador de "nova" some só para quem leu.
- [x] Um aviso para o perfil ALUNO não aparece para a secretária.
- [x] Quem não tem permissão vê o aviso, mas não abre o registro.

## Perguntas em aberto
- [ ] [P9](../pendencias.md) — lista final de eventos. Aviso manual: `AVISO_PUBLICAR` para professores (migração 001; [P19](../pendencias.md)).
