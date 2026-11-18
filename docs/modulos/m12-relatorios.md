# M12 — Relatórios e painel

> Código:
> - backend: `backend/src/modules/relatorios/` (consultas C3–C6 de `database/03_consultas_apoio.sql`);
> - frontend: `frontend/src/features/painel/`, `frontend/src/features/relatorios/`.
>
> Etapas **8.8–8.11** do [roadmap](../roadmap.md). Índice geral: [../SPEC.md](../SPEC.md).

## Dashboard (12.6)
- `GET /api/painel/indicadores` (`RELATORIO_VER`, no escopo de quem pede): totais (pacientes ativos, alunos, professores, matrículas ativas) e atendimentos por mês e por situação nos últimos 6 meses.
- Na página inicial de quem vê relatórios: números com ícone, gráfico de realizados por mês (SVG, uma série, detalhe ao passar o mouse) e situação dos atendimentos do mês (barras com nome e número).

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
`RELATORIO_VER` (professor) para os relatórios. O **painel de pendências** usa `DOCUMENTO_LER` com escopo: o professor vê a clínica inteira e o aluno vê só os pacientes vinculados a ele.

## API (painel — etapa 8.8)
| Rota | Permissão | Faz |
|---|---|---|
| `GET /api/painel/pendencias` | `DOCUMENTO_LER` (escopo) | `{ aguardando_aprovacao, rascunhos, ptd_pendente, sem_evolucao }`; cada lista é `{ total, itens }`, com no máximo 100 itens (os mais antigos primeiro) |

- `aguardando_aprovacao` / `rascunhos` (C6): evolução, PTD, PTG e anamnese, com `documento`, `id`, `id_atendimento`, `id_paciente`, `paciente`, `data_referencia` e `data_hora_alteracao`.
- `ptd_pendente` (C6b): atendimento **realizado** cujo PTD não está concluído (`situacao_ptd` nulo = nem foi criado). Só avisa, não bloqueia.
- Telas (etapa 8.9):
  - **Início**: quatro números das pendências (para quem lê documentos), cada um levando à lista, mais a agenda de hoje (para quem vê pacientes). A secretária vê só a agenda.
  - **Documentos** (`/documentos`): as quatro listas, abrindo o atendimento (evolução e PTD), a ficha (PTG) ou a anamnese.
  - Ordem: o professor vê primeiro o que aguarda a aprovação dele; o aluno vê primeiro os rascunhos.
- `sem_evolucao` (C6c): atendimento realizado, cancelado ou com falta e sem evolução. O REMARCADO fica de fora até a resposta da P6.

## API (relatórios — etapa 8.10)
Período por datas (`inicio`, `fim`, até 400 dias). A tela começa no **semestre atual** (jan–jun ou jul–dez) até existir o cadastro de períodos letivos (5.x).

| Rota | Permissão | Faz |
|---|---|---|
| `GET /api/relatorios/faltas?inicio&fim` | `RELATORIO_VER` (escopo) | `{ limite_faltas: 3, pacientes }`: para cada paciente com falta no período, `atendimentos` (agendado/realizado/faltou), `faltas_justificadas` e `faltas_nao_justificadas`. Os que têm mais faltas não justificadas vêm primeiro |
| `GET /api/relatorios/faltas/:idPaciente?inicio&fim` | `RELATORIO_VER` (escopo) | As faltas do paciente no período: data, justificada ou não, justificativa, quem registrou |
| `GET /api/relatorios/extensionistas?inicio&fim` | `RELATORIO_VER` (escopo) | `{ alunos, substituicoes }`: por aluno, `executou`, `acompanhou`, `total_atendimentos` e `pacientes`, só de atendimentos **realizados** (C5); substituições deduzidas, com o responsável na data e quem executou (C5b, RN20) |

Tela `Relatórios → Faltas` (`/relatorios?relatorio=faltas&inicio=…&fim=…`): busca por nome ou prontuário, tabela no computador e cartões no celular. O selo das não justificadas fica **amarelo com 2** e **vermelho com 3 ou mais** (RN24). Tocar no paciente abre as datas das faltas.

Tela `Relatórios → Extensionistas` (etapa 8.11): busca por aluno ou RA, a tabela de participações e, abaixo, a lista de substituições, cada uma abrindo o atendimento.

## Critérios de aceite
- [x] O painel do professor lista evoluções, PTDs, PTGs e anamneses aguardando aprovação (C6).
- [ ] O relatório de extensionistas do período bate com o seed de desenvolvimento (contagens de executou/acompanhou por aluno).
- [ ] Uma substituição (responsável na data não executou, outro aluno executou) aparece no relatório (C5b).
