# M04 — Pacientes e aluno responsável

> Código:
> - backend: `backend/src/modules/pacientes/` (vínculo com aluno, situação, ficha);
> - frontend: `frontend/src/features/pacientes/` (ficha do paciente).
>
> Etapas **5.4–5.5** do [roadmap](../roadmap.md). Fonte: respostas Q5–Q7, Q12. Índice geral: [../SPEC.md](../SPEC.md).

## Para que serve
Cada paciente tem um aluno responsável fixo (com histórico de trocas) e uma situação (ativo, alta, desligado…). A ficha do paciente reúne tudo.

## Como funciona

**Troca do aluno responsável** (uma transação):
```mermaid
sequenceDiagram
    participant U as Professor
    participant API
    participant DB as Banco
    U->>API: trocar responsável (paciente, novo aluno, motivo)
    API->>DB: BEGIN
    API->>DB: UPDATE PACIENTES_ALUNOS SET responsavel_atual=0, data_fim=hoje, motivo_alteracao=? WHERE id_paciente=? AND responsavel_atual=1
    API->>DB: INSERT PACIENTES_ALUNOS (novo aluno, data_inicio=hoje, responsavel_atual=1)
    API->>DB: INSERT NOTIFICACOES (PACIENTE_ATRIBUIDO)
    API->>DB: COMMIT
```
Fora de uma transação o INSERT falha (`uk_pacientes_alunos_um_atual`).

**Situação do paciente:**
```mermaid
stateDiagram-v2
    [*] --> ATIVO
    ATIVO --> INATIVO
    INATIVO --> ATIVO
    ATIVO --> ALTA
    ATIVO --> DESLIGADO: decisão manual da clínica (ex.: faltas)
    DESLIGADO --> ATIVO: readmissão
    ALTA --> ARQUIVADO
    DESLIGADO --> ARQUIVADO
```
Toda mudança grava uma linha em `PACIENTES_SITUACOES_HISTORICOS` (anterior, nova, motivo, quem, quando).

## Requisitos

| ID | Requisito | Prior. |
|---|---|---|
| RF12 | Definir o aluno responsável do paciente e trocá-lo com motivo, mantendo o histórico. | A |
| RF13 | Ficha do paciente com dados, responsáveis, aluno responsável atual e histórico, atendimentos, documentos e faltas. | A |
| RF14 | Registrar mudança de situação do paciente (ex.: desligamento, alta) com motivo e responsável. | M |

## Regras de negócio

| ID | Regra | Onde |
|---|---|---|
| RN09 | Cada paciente tem **no máximo um aluno responsável atual**. Troca na mesma transação. | Banco: `uk_pacientes_alunos_um_atual` + **API** (transação) |
| RN10 | Vínculo atual não tem data de fim; data de fim não pode ser anterior ao início. | Banco: `chk_pacientes_alunos_*` |
| RN11 | Mudanças de situação (alta, desligamento, arquivamento) são registradas no histórico com motivo e quem fez. | **API** grava em `PACIENTES_SITUACOES_HISTORICOS` |
| RN12 | O desligamento por faltas é **sempre manual**. O sistema só mostra a contagem. | **API** (não automatizar) |

## Permissões
`PACIENTE_VER` (com escopo), `ALUNO_RESPONSAVEL_TROCAR` (professor; secretária a confirmar em [P3](../pendencias.md)). Mudança de situação: `PACIENTE_SITUACAO_ALTERAR` (professores — migração 001, ADR-13).

## API (situação — etapas 5.4b/5.5b)
| Rota | Permissão | Faz |
|---|---|---|
| `PUT /api/pacientes/:id/situacao` `{ situacao, motivo }` | `PACIENTE_SITUACAO_ALTERAR` | Muda seguindo o diagrama acima (outra mudança → 400), grava o histórico e a auditoria na mesma transação |
| `GET /api/pacientes/:id` | `PACIENTE_VER` (escopo) | A ficha passa a trazer `situacoes_historico` e `situacoes_possiveis` |

Na ficha, o cartão **Situação** mostra a situação atual e o histórico (de → para, motivo, quem, quando), com o botão **Mudar** para quem pode.

## API (etapa 5.4a)
| Rota | Permissão | Faz |
|---|---|---|
| `PUT /api/pacientes/:id/aluno-responsavel` `{ id_aluno, motivo }` | `ALUNO_RESPONSAVEL_TROCAR` | Define (1º aluno, motivo opcional) ou troca (motivo obrigatório): encerra o atual com data de fim = hoje e cria o novo, na mesma transação; aviso `PACIENTE_ATRIBUIDO`; auditoria |
| `GET /api/pacientes/:id` | `PACIENTE_VER` | A ficha traz `alunos_historico` (atual primeiro) |
| `GET /api/alunos/opcoes?busca=` | `ALUNO_RESPONSAVEL_TROCAR` ou `EQUIPE_GERENCIAR` | Alunos ATIVOS para escolher (nome, RA) |

## Critérios de aceite
- [ ] Trocar o responsável grava o motivo, encerra o vínculo anterior e mantém o histórico visível na ficha.
- [ ] O aluno anterior continua vendo o paciente (RN07).
- [ ] Desligar um paciente exige motivo e registra quem fez.
- [ ] Abrir a ficha grava `VIEW` na auditoria.

## Ajustes da 12.15 (ADR-27, migração 006)
- **Nº do prontuário opcional** (se informado, continua único). Telas mostram "sem número" quando vazio.
- **Instagram** do paciente (usuário sem o @).
- **Grau de parentesco** em lista fechada: Mãe, Pai, Avó, Avô, Madrasta, Padrasto, Tia, Tio, Irmã, Irmão, Prima, Primo, Tutor(a) legal, Cônjuge, Filha, Filho, Outro. A API recusa valor fora da lista.
- **Adicionar responsável:** botão "Escolher responsável" abre a lista completa (filtro por nome); pode adicionar vários, cada um com seu parentesco. "Cadastrar novo" continua na mesma janela.
- **Definir/Trocar aluno responsável:** a lista de alunos ativos abre numa janela; clicar escolhe.
