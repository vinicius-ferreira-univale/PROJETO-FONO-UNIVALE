# M03 — Organização acadêmica

> Código:
> - backend: `backend/src/modules/academico/` (períodos, grupos, matrículas);
> - frontend: `frontend/src/features/academico/`.
>
> Etapas **5.1–5.3** do [roadmap](../roadmap.md). Fonte: respostas Q1–Q18. Índice geral: [../SPEC.md](../SPEC.md).

## Para que serve
Organizar os alunos por semestre e por grupo (GP), como a professora já faz. Grupo **não** dá permissão e não se liga ao atendimento.

## Como funciona

```mermaid
stateDiagram-v2
    [*] --> ATIVA: matricular no grupo
    ATIVA --> ENCERRADA: troca de grupo ou fim do período (data_fim)
    ATIVA --> TRANCADA
    ATIVA --> CANCELADA
```

Troca de grupo = encerrar a ATIVA e criar outra ATIVA, **na mesma transação**.

## Requisitos

| ID | Requisito | Prior. |
|---|---|---|
| RF10 | Cadastrar períodos letivos e grupos. | A |
| RF11 | Matricular aluno em um grupo por período; permitir troca de grupo (encerra a matrícula atual e cria outra). | M |

## Regras de negócio

| ID | Regra | Onde |
|---|---|---|
| RN13 | Um aluno tem **um único grupo ATIVO por período**. Troca: encerra a atual (ENCERRADA + data final) e cria outra. Pode voltar a um grupo em que já esteve. | Banco: `uk_matriculas_um_grupo_ativo` |
| RN14 | Grupos são só organizacionais: não dão permissão e não se ligam a atendimentos. | Estrutura |

## Dados
`PERIODOS_LETIVOS`, `GRUPOS`, `MATRICULAS` (coluna gerada `aluno_ativo`).

## Permissões
`ACADEMICO_GERENCIAR` (coordenação — migração 001, ADR-13). Ler as listas de períodos e grupos basta estar logado.

## API (etapas 5.1–5.2)
| Rota | Permissão | Faz |
|---|---|---|
| `GET /api/periodos-letivos` | login | Períodos (mais recentes primeiro) com quantos alunos têm matrícula ativa |
| `POST /api/periodos-letivos` `{ periodo, data_inicio, data_fim }` · `PUT /:id` (+ `situacao` ATIVO/ENCERRADO/CANCELADO) | `ACADEMICO_GERENCIAR` | Cria/edita; data final antes da inicial → 400; nome repetido → mensagem da `uk_periodos_letivos_periodo` |
| `GET /api/grupos` · `POST` `{ grupo }` · `PUT /:id` (+ `situacao`) | login / `ACADEMICO_GERENCIAR` | Lista e cadastro de grupos (inativar em vez de apagar) |
| `GET /api/periodos-letivos/:id/matriculas` | `ACADEMICO_GERENCIAR` | Matrículas do período (ativas primeiro, por grupo) |
| `POST /api/periodos-letivos/:id/matriculas` `{ id_aluno, id_grupo }` | `ACADEMICO_GERENCIAR` | Matricula; se o aluno já tem grupo ativo no período, **troca**: encerra a atual hoje e cria a nova na mesma transação (RN13). Período e grupo precisam estar ativos |
| `PUT /api/matriculas/:id/situacao` `{ situacao }` | `ACADEMICO_GERENCIAR` | Encerra, tranca ou cancela a matrícula ativa (data final = hoje) |

Tudo com auditoria. Sem exclusão.

Tela `Cadastros → Períodos e grupos` (etapa 5.3), com as abas **Matrículas** (por período: matricular, trocar grupo, trancar, cancelar), **Períodos** e **Grupos** (aba na URL: `?aba=`).

## Critérios de aceite
- [x] Matricular um aluno em um segundo grupo ATIVO no mesmo período vira **troca** (a anterior é encerrada); no mesmo grupo é recusado com mensagem clara.
- [x] Trocar de grupo encerra a matrícula anterior com data final e cria a nova, na mesma operação.
