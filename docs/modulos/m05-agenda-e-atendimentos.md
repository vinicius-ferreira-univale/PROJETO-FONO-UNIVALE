# M05 — Agenda e atendimentos

> Código:
> - backend: `backend/src/modules/atendimentos/` (agenda, clínicas do atendimento, equipe, faltas);
> - frontend: `frontend/src/features/agenda/`, `frontend/src/features/atendimentos/`.
>
> Etapas **6.2–6.5** do [roadmap](../roadmap.md). Fonte: respostas Q6, Q8, Q11, Q12, Q13; ADR-03, ADR-05, ADR-08. Índice geral: [../SPEC.md](../SPEC.md).

## Para que serve
A secretária agenda; a equipe (professor + alunos) registra a sessão. O atendimento é a unidade central: dele saem evolução, PTD e pasta de mídias.

## Como funciona

```mermaid
stateDiagram-v2
    [*] --> AGENDADO: secretária agenda
    AGENDADO --> REALIZADO: equipe registra a sessão (exige 1 SUPERVISIONOU)
    AGENDADO --> FALTOU: usuário registra a falta (justificada ou não)
    AGENDADO --> CANCELADO: cancelamento com justificativa
    AGENDADO --> REMARCADO: nova data → novo atendimento AGENDADO
    REALIZADO --> [*]
    FALTOU --> [*]
    CANCELADO --> [*]
    REMARCADO --> [*]
```

| Estado final | Evolução | PTD | Mídias | Observação |
|---|---|---|---|---|
| REALIZADO | Obrigatória (relato da sessão) | Esperado; se não estiver CONCLUIDO, aparece como pendente | Sim | `data_hora_atendimento` preenchida |
| FALTOU | Obrigatória (botão de modelo "FALTOU") | — | Não | `falta_justificada` obrigatório; conta no relatório se não justificada |
| CANCELADO | Obrigatória (botão de modelo "CANCELADO") | — | Não | `justificativa_situacao` e quem cancelou |
| REMARCADO | A confirmar ([P6](../pendencias.md)) | — | Não | O novo horário é **outro** atendimento |

## Requisitos

| ID | Requisito | Prior. |
|---|---|---|
| RF15 | Agendar, remarcar e cancelar atendimentos; indicar as clínicas envolvidas. | A |
| RF16 | Montar a equipe do atendimento: um professor responsável (SUPERVISIONOU) e alunos que EXECUTOU ou ACOMPANHOU. | A |
| RF17 | Registrar realização (data/hora real) e falta, com indicação de falta justificada e justificativa. | A |
| RF18 | Diferenciar visualmente faltas justificadas e não justificadas; mostrar ao agendar quantas faltas não justificadas o paciente tem no período. | A |
| RF19 | Agenda por dia/semana, filtrável por clínica, professor e aluno; o aluno vê só os seus pacientes. | A |

## Regras de negócio

| ID | Regra | Onde |
|---|---|---|
| RN15 | Um atendimento pode envolver várias clínicas. | Banco: `ATENDIMENTOS_CLINICAS` |
| RN16 | A equipe é livre: N alunos e N professores. Cada participante é **um** aluno **ou** um professor. | Banco: `chk_atendimentos_participantes_aluno_ou_professor` |
| RN17 | Tipos: EXECUTOU, ACOMPANHOU, SUPERVISIONOU. SUPERVISIONOU é só para professor. | Banco: `chk_atendimentos_participantes_tipo`, `chk_atendimentos_participantes_supervisao` |
| RN18 | Cada atendimento tem **no máximo um** professor responsável (SUPERVISIONOU). | Banco: `uk_atendimentos_participantes_um_responsavel` |
| RN19 | Para finalizar o atendimento (REALIZADO), deve haver **pelo menos um** professor responsável. | **API** |
| RN20 | A substituição do aluno responsável não é marcada: é deduzida quando o responsável na data não aparece como EXECUTOU (consulta C5b). | Consulta |
| RN21 | Um participante aparece uma vez por atendimento. | Banco: `uk_atendimentos_participantes_aluno`, `uk_atendimentos_participantes_professor` |
| RN22 | `falta_justificada` só existe quando a situação é FALTOU, e é obrigatório nesse caso. | Banco: `chk_atendimentos_falta` |
| RN23 | Toda falta é registrada por um usuário (quem e quando ficam no atendimento). | **API** preenche `id_pessoa_situacao` e `data_hora_situacao` |
| RN24 | Limite interno de **3 faltas não justificadas por semestre**, com exceções decididas pela clínica. Ao agendar, mostrar a contagem do período com destaque quando chegar a 2. | **Tela** + consulta C3 |
| RN25 | Atendimentos não são apagados. | Banco: ON DELETE RESTRICT |

## Permissões
`ATENDIMENTO_AGENDAR`, `FALTA_REGISTRAR` (secretária), `EQUIPE_GERENCIAR` (professor; [P2](../pendencias.md)), `PACIENTE_VER` com escopo para a agenda do aluno.

## API (etapa 6.2)
| Rota | Permissão | Faz |
|---|---|---|
| `GET /api/atendimentos?inicio=&fim=&id_clinica=&id_professor=&id_aluno=&id_paciente=&situacao=` | `PACIENTE_VER` (escopo) | Agenda do período (até 62 dias): paciente, prontuário, clínicas, professor responsável. Aluno vê só os seus pacientes |
| `GET /api/atendimentos/:id` | `PACIENTE_VER` (escopo) | Atendimento + clínicas + equipe; fora do escopo → 404 |
| `POST /api/atendimentos` `{ id_paciente, data_hora_agendada, clinicas: [ids] }` | `ATENDIMENTO_AGENDAR` | Agenda (pelo menos uma clínica ativa) |
| `PUT /api/atendimentos/:id/remarcar` `{ data_hora_agendada, justificativa? }` | `ATENDIMENTO_AGENDAR` | O atual vira REMARCADO (quem/quando) e nasce outro AGENDADO com as mesmas clínicas |
| `PUT /api/atendimentos/:id/cancelar` `{ justificativa }` | `ATENDIMENTO_AGENDAR` | CANCELADO com justificativa, quem e quando |
| `PUT /api/atendimentos/:id/clinicas` `{ clinicas }` | `ATENDIMENTO_AGENDAR` | Troca as clínicas |
| `GET /api/clinicas/opcoes` | login | Clínicas ativas para escolher |

Só atendimento AGENDADO pode ser remarcado, cancelado ou ter clínicas trocadas (outro estado → 409).

## API (equipe, realização e falta — etapa 6.3)
| Rota | Permissão | Faz |
|---|---|---|
| `POST /api/atendimentos/:id/equipe` `{ id_aluno` **ou** `id_professor, tipo_participacao, observacao? }` | `EQUIPE_GERENCIAR` (escopo) | Inclui na equipe (AGENDADO ou REALIZADO). Aluno não supervisiona; 2º responsável e pessoa repetida → mensagem da constraint |
| `PUT /api/atendimentos/:id/equipe/:idParticipante` `{ tipo_participacao?, observacao? }` | `EQUIPE_GERENCIAR` | Muda a participação |
| `DELETE /api/atendimentos/:id/equipe/:idParticipante` | `EQUIPE_GERENCIAR` | Tira da equipe (não é documento clínico). Não tira o responsável de um REALIZADO nem quem é autor da evolução |
| `PUT /api/atendimentos/:id/realizar` `{ data_hora_atendimento? }` | `EQUIPE_GERENCIAR` | AGENDADO → REALIZADO; **exige professor responsável** (RN19); sem data, usa agora |
| `PUT /api/atendimentos/:id/falta` `{ justificada, justificativa? }` | `FALTA_REGISTRAR` | AGENDADO → FALTOU com quem/quando (RN22, RN23). Nada é desligado automaticamente (RN12) |
| `GET /api/atendimentos/faltas?id_paciente=&data=` | `PACIENTE_VER` (escopo) | `{ nao_justificadas, limite: 3 }` no semestre da data (RN24) |
| `GET /api/alunos/professores-opcoes?busca=` | `EQUIPE_GERENCIAR` | Professores ativos para escolher o responsável |

Quem monta a equipe (P2): hoje `EQUIPE_GERENCIAR` é dos professores; ampliar é uma linha em `PERFIS_PERMISSOES`.

## Critérios de aceite
- [ ] A secretária agenda um atendimento com duas clínicas.
- [x] Adicionar um segundo professor como SUPERVISIONOU é recusado; um aluno como SUPERVISIONOU também.
- [x] Marcar REALIZADO sem professor responsável é recusado pela API (RN19).
- [x] Registrar FALTOU exige informar se é justificada; quem registrou e quando ficam gravados.
- [ ] Ao agendar para um paciente com 1 falta não justificada no período, a tela mostra a contagem; com 2, mostra destaque.
- [ ] O aluno só vê na agenda os atendimentos dos pacientes vinculados a ele.

## Perguntas em aberto
- [ ] [P1](../pendencias.md), [P2](../pendencias.md), [P6](../pendencias.md), [P7](../pendencias.md).

## Lista de atendimentos e seções retráteis (12.16)
- **Menu "Atendimentos"** (abaixo de Agenda, mesma permissão `PACIENTE_VER`):
  - os mesmos atendimentos da Agenda, em lista, os mais recentes primeiro;
  - busca por paciente, prontuário, professor ou clínica; filtros de situação e de período (padrão: mês atual);
  - Lista/Cartões; clicar abre a ficha do atendimento.
  - Usa a mesma consulta da Agenda (`GET /api/atendimentos?inicio&fim&situacao`), com o mesmo escopo do aluno.
- Na ficha do atendimento, **Equipe, Mídias, Evolução e PTD** abrem e fecham pelo título. Cada seção lembra no navegador se ficou aberta ou fechada.
