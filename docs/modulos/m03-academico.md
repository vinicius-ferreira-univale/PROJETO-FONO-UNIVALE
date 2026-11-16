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
    ATIVA --> ENCERRADA: troca de grupo ou fim do período (data_matricula_final)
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
| RN13 | Um aluno tem **um único grupo ATIVO por período**. Troca: encerra a atual (ENCERRADA + data final) e cria outra. Pode voltar a um grupo em que já esteve. | Banco: `uk_matricula_um_grupo_ativo` |
| RN14 | Grupos são só organizacionais: não dão permissão e não se ligam a atendimentos. | Estrutura |

## Dados
`PERIODOS_LETIVOS`, `GRUPOS`, `MATRICULAS` (coluna gerada `aluno_ativo`).

## Permissões
Não há código no catálogo para gerenciar períodos/grupos/matrículas — ver [B-12](../backlog.md).

## Critérios de aceite
- [ ] Matricular um aluno em um segundo grupo ATIVO no mesmo período é recusado com mensagem clara.
- [ ] Trocar de grupo encerra a matrícula anterior com data final e cria a nova, na mesma operação.
