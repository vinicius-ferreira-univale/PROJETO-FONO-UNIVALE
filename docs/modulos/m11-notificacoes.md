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

## Critérios de aceite
- [ ] O indicador de "nova" some só para quem leu.
- [ ] Um aviso para o perfil ALUNO não aparece para a secretária.
- [ ] Quem não tem permissão vê o aviso, mas não abre o registro.

## Perguntas em aberto
- [ ] [P9](../pendencias.md) — lista final de eventos. Aviso manual: definir permissão ([B-01](../backlog.md)).
