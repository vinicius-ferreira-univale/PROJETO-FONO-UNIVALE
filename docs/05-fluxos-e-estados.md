# 05 — Fluxos e estados

## 1. Atendimento

```mermaid
stateDiagram-v2
    [*] --> AGENDADO: secretária agenda
    AGENDADO --> REALIZADO: equipe registra a sessão\n(exige 1 SUPERVISIONOU)
    AGENDADO --> FALTOU: usuário registra a falta\n(justificada ou não)
    AGENDADO --> CANCELADO: cancelamento com justificativa
    AGENDADO --> REMARCADO: nova data → novo atendimento AGENDADO
    REALIZADO --> [*]
    FALTOU --> [*]
    CANCELADO --> [*]
    REMARCADO --> [*]
```

O que acontece em cada estado final:

| Estado | Evolução | PTD | Mídias | Observação |
|---|---|---|---|---|
| REALIZADO | Obrigatória (relato da sessão) | Esperado; se não estiver CONCLUIDO, aparece como pendente | Sim | `data_hora_atendimento` preenchida |
| FALTOU | Obrigatória (botão de modelo "FALTOU") | — | Não | `falta_justificada` obrigatório; conta no relatório de faltas se não justificada |
| CANCELADO | Obrigatória (botão de modelo "CANCELADO") | — | Não | `justificativa_situacao` e quem cancelou |
| REMARCADO | A confirmar (ver pendências) | — | Não | O novo horário é **outro** atendimento |

## 2. Documento clínico (evolução, PTG, anamnese)

```mermaid
stateDiagram-v2
    [*] --> RASCUNHO: aluno ou professor cria
    RASCUNHO --> RASCUNHO: salvar rascunho
    RASCUNHO --> AGUARDANDO_APROVACAO: aluno envia
    RASCUNHO --> APROVADO: professor preenche e aprova
    AGUARDANDO_APROVACAO --> AGUARDANDO_APROVACAO: aluno altera
    AGUARDANDO_APROVACAO --> APROVADO: professor aprova\n(pode corrigir antes)
    APROVADO --> AGUARDANDO_APROVACAO: aluno altera
    APROVADO --> APROVADO: professor altera
```

- Toda gravação atualiza `id_pessoa_ultima_alteracao` e `data_hora_ultima_alteracao`.
- Ao aprovar: `id_professor_aprovacao` e `data_hora_aprovacao` (obrigatórios pelo banco).
- Evolução: antes de cada alteração, o texto anterior vai para `evolucoes_historico`.

## 3. PTD (duas aprovações)

```mermaid
stateDiagram-v2
    [*] --> RASCUNHO: aluno planeja\n(antes do atendimento)
    RASCUNHO --> AGUARDANDO_APROVACAO: enviar planejamento
    AGUARDANDO_APROVACAO --> APROVADO: professor aprova o planejamento\n(resultado vazio)
    APROVADO --> AGUARDANDO_APROVACAO: após o atendimento,\naluno preenche RESULTADO
    AGUARDANDO_APROVACAO --> CONCLUIDO: professor aprova\n(resultado preenchido)
    CONCLUIDO --> AGUARDANDO_APROVACAO: aluno altera
```

- O banco recusa APROVADO **com** resultado e CONCLUIDO **sem** resultado (`chk_ptds_fases`).
- A fase do documento é deduzida pelo resultado: vazio = planejamento; preenchido = resultado.
- O atendimento nunca é bloqueado por causa do PTD.
- O texto do RESULTADO pode ser copiado para a evolução do dia (RF29).

## 4. Aluno responsável pelo paciente

```mermaid
sequenceDiagram
    participant U as Professor
    participant API
    participant DB as Banco
    U->>API: trocar responsável (paciente, novo aluno, motivo)
    API->>DB: BEGIN
    API->>DB: UPDATE pacientes_alunos SET responsavel_atual=0, data_fim=hoje, motivo_alteracao=? WHERE id_paciente=? AND responsavel_atual=1
    API->>DB: INSERT pacientes_alunos (novo aluno, data_inicio=hoje, responsavel_atual=1)
    API->>DB: INSERT notificacoes (paciente atribuído)
    API->>DB: COMMIT
```

Se as duas operações não estiverem na mesma transação, o INSERT falha (`uk_pacientes_alunos_um_atual`).

## 5. Matrícula e troca de grupo

```mermaid
stateDiagram-v2
    [*] --> ATIVA: matricular no grupo
    ATIVA --> ENCERRADA: troca de grupo ou fim do período\n(data_matricula_final)
    ATIVA --> TRANCADA
    ATIVA --> CANCELADA
```

Troca de grupo = encerrar a ATIVA e criar outra ATIVA, na mesma transação.

## 6. Situação do paciente

```mermaid
stateDiagram-v2
    [*] --> ATIVO
    ATIVO --> INATIVO
    INATIVO --> ATIVO
    ATIVO --> ALTA
    ATIVO --> DESLIGADO: decisão manual da clínica\n(ex.: faltas)
    DESLIGADO --> ATIVO: readmissão
    ALTA --> ARQUIVADO
    DESLIGADO --> ARQUIVADO
```

Toda mudança grava uma linha em `pacientes_situacoes_historico` (situação anterior, nova, motivo, quem, quando).
