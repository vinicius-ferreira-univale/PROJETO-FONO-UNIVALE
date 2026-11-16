# M12 — Relatórios e painel

> Código:
> - backend: `backend/src/modules/relatorios/` (consultas C3–C6 de `database/03_consultas_apoio.sql`);
> - frontend: `frontend/src/features/painel/`, `frontend/src/features/relatorios/`.
>
> Etapas **8.8–8.11** do [roadmap](../roadmap.md). Índice geral: [../SPEC.md](../SPEC.md).

## Para que serve
O professor abre o sistema e vê o que está pendente; a coordenação acompanha faltas e a participação dos extensionistas.

## Requisitos

| ID | Requisito | Prior. |
|---|---|---|
| RF44 | Painel de pendências: documentos aguardando aprovação, atendimentos sem evolução, PTDs pendentes. | A |
| RF45 | Faltas por paciente e período (justificadas e não justificadas). | M |
| RF46 | Participação dos extensionistas por período (executou, acompanhou, total), incluindo substituições. | M |

## Consultas de apoio (`database/03_consultas_apoio.sql`)
| Consulta | Uso |
|---|---|
| C3 | Faltas não justificadas por paciente num período (também usada na agenda, RN24) |
| C4 / C4b | Folha de evolução e página de participantes ([M06](m06-evolucao.md)) |
| C5 / C5b | Participação por aluno no período / substituições deduzidas (RN20) |
| C6 / C6b / C6c | Pendências do professor / PTD pendente / atendimentos sem evolução |

## Permissões
`RELATORIO_VER` (professor). O painel inicial de cada perfil mostra só o que ele pode abrir.

## Critérios de aceite
- [ ] O painel do professor lista evoluções, PTDs, PTGs e anamneses aguardando aprovação (C6).
- [ ] O relatório de extensionistas do período bate com o seed de desenvolvimento (contagens de executou/acompanhou por aluno).
- [ ] Uma substituição (responsável na data não executou, outro aluno executou) aparece no relatório (C5b).
