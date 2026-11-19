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

## Relatórios gerais e impressão (13.1, ADR-28)
- `GET /api/relatorios/atendimentos?inicio&fim&situacao?&id_clinica?` (`RELATORIO_VER`, escopo; até 400 dias): a mesma lista da agenda.
- Tela **Relatórios → Atendimentos** (primeira aba):
  - números do período por situação; clicar num número filtra a lista;
  - busca, situação, período, Lista/Cartões;
  - clicar abre o atendimento.
- **Imprimir / PDF** (botão no topo de Relatórios) → `/imprimir/relatorios?relatorio=…&inicio=…&fim=…&situacao=…`:
  - cabeçalho oficial, período e filtros, "gerado por … em …", resumo em números e tabelas numeradas;
  - aviso LGPD no rodapé;
  - Atendimentos sai em paisagem; Faltas e Extensionistas em retrato.
  - A busca digitada na tela não vai para a folha: a folha mostra o período inteiro, com a situação escolhida.

## Catálogo proposto (Fase 13)
| Grupo | Relatório | Etapa |
|---|---|---|
| Atendimentos | Atendimentos do período (números por situação + lista) | ☑️ 13.1 |
| Atendimentos | Por clínica · por professor · por dia da semana e horário (ocupação) · remarcações e cancelamentos com motivo | ☑️ 13.2 |
| Pacientes | Faltas por paciente | ☑️ 8.10 (impressão 13.1) |
| Pacientes | Por situação (ativo, alta, desligado…) com aluno responsável · novos no período · sem atendimento há X dias · faixa etária | ☑️ 13.3 |
| Acadêmico | Participação dos extensionistas + substituições | ☑️ 8.11 (impressão 13.1) |
| Acadêmico | Pacientes por aluno (carga) · matrículas por grupo e período · alunos sem paciente | ☑️ 13.4 |
| Documentos | Pendências por aluno/professor · tempo até aprovação · anamneses por tipo e inativadas · evoluções atrasadas | ☑️ 13.5 |
| BI | Painel do período com gráficos (imprimível) · comparação entre períodos | ☑️ 13.6 |
| BI | Exportação CSV/Excel (a decidir — LGPD) | 13.6b |

## Relatórios de atendimentos (13.2)
- **Tela:**
  - abas por **grupo**: Atendimentos, Pacientes, Acadêmico;
  - dentro de cada grupo, **etiquetas** com os relatórios: Lista do período, Por clínica, Por professor, Dia e horário, Cancelamentos e remarcações.
- **Por clínica, por professor, dia e horário:**
  - são calculados na tela a partir de `GET /api/relatorios/atendimentos`, sem consulta nova;
  - colunas: total (com barra), realizados, faltas, cancelados, remarcados, agendados e **presença** (realizados ÷ (realizados + faltas));
  - atendimento em duas clínicas conta nas duas.
- **`GET /api/relatorios/cancelamentos?inicio&fim`** (`RELATORIO_VER`, escopo):
  - CANCELADO e REMARCADO com o **motivo** e quem registrou;
  - o motivo pode ter dado de saúde, então **cada linha grava VIEW** na auditoria (LGPD).
- **`/relatorios/atendimentos` deixou de devolver o motivo** (`justificativa_situacao`): ele só aparece no relatório de cancelamentos e nas faltas do paciente, ambos auditados.
- Todos saem na folha de **Imprimir / PDF** (catálogo em `features/relatorios/catalogo.js`).

## Relatórios de pacientes (13.3)
- `GET /api/relatorios/pacientes?inicio&fim` (`RELATORIO_VER`, escopo): todos os pacientes, com situação, nascimento, data do cadastro, aluno responsável atual, **último atendimento realizado**, **próximo agendado** e **realizados no período**. Sem conteúdo clínico.
- Na aba **Pacientes**:
  - **Por situação:** números clicáveis (filtram) e lista;
  - **Novos no período:** pela data do cadastro;
  - **Sem atendimento:** só pacientes ATIVOS, há mais de 30, 60, 90 ou 180 dias (escolha na tela, vai para a impressão), incluindo quem nunca foi atendido; os mais antigos primeiro;
  - **Faixa etária:** 0–2, 3–5, 6–11, 12–17, 18–59, 60+ e sem data, com total e ativos (barras);
  - **Faltas** (já existia).
- Clicar no paciente abre a ficha. Todos saem em Imprimir / PDF.
- As faixas etárias e os prazos de "sem atendimento" são propostas: a clínica pode pedir outros.

## Relatórios acadêmicos (13.4)
- `GET /api/relatorios/academico?inicio&fim` (`RELATORIO_VER`) → `{ alunos, matriculas }`:
  - `alunos`: RA, situação, grupos com matrícula ATIVA (com o período), **pacientes ATIVOS sob responsabilidade** e **atendimentos realizados no período** em que participou;
  - `matriculas`: por período letivo e grupo, quantas ativas e quantas encerradas ou trocadas.
- Na aba **Acadêmico**:
  - **Extensionistas** (já existia);
  - **Pacientes por aluno**: carga, com barras, os mais carregados primeiro;
  - **Alunos sem paciente**: ativos sem nenhum paciente ativo;
  - **Matrículas por grupo**: todos os períodos.
- É relatório da coordenação: conta todos os pacientes, sem o filtro do aluno, porque alunos não têm `RELATORIO_VER`.

## Relatórios de documentos clínicos (13.5)
- `GET /api/relatorios/documentos?inicio&fim` (`RELATORIO_VER`, escopo) → `{ documentos, sem_evolucao }`:
  - `documentos`: evoluções, PTDs, PTGs e anamneses **criados no período**, numa lista só, com tipo, paciente, situação, quem criou, quando, quem aprovou e quando. **Sem conteúdo clínico**, então sem VIEW;
  - `sem_evolucao`: atendimentos já passados (realizado, falta, cancelado) do período **sem evolução** ou com evolução **em rascunho**, com dias desde o atendimento e a equipe.
- Na aba **Documentos**:
  - **Pendências por pessoa:** rascunhos e aguardando aprovação de quem criou, mais a lista;
  - **Tempo até a aprovação:** média, mediana e o mais demorado, por tipo de documento e por professor que aprovou;
  - **Anamneses:** por tipo e situação, mais a lista das inativadas (o motivo fica na anamnese);
  - **Evoluções atrasadas:** os mais antigos primeiro.
- Clicar abre o atendimento, a ficha ou a anamnese.

## Visão geral / BI (13.6)
- Aba **Visão geral → Painel do período**, que é a tela que abre primeiro em Relatórios.
- **Comparação:** os indicadores do período (atendimentos, realizados, faltas, presença, cancelados, remarcados, pacientes) são comparados ao **período anterior de mesmo tamanho**, que termina na véspera do início.
  - A variação aparece em % e, na presença, em pontos percentuais.
  - A cor indica se a mudança é boa ou ruim: em faltas, cancelados e remarcados, subir é ruim.
- **Gráficos:**
  - **por mês**, com o mesmo gráfico do dashboard;
  - **rankings** de clínicas e de professores (total e presença).
- Usa duas vezes `GET /api/relatorios/atendimentos` (período e anterior), numa consulta só no frontend. Não tem rota nova.
- A folha de impressão traz a tabela de comparação, a de meses e as de clínicas e professores.
- **Exportação CSV/Excel (13.6b):** aguarda o dono, porque a planilha leva dados de pacientes para fora do sistema (LGPD).

## Escolher colunas (13.8)
- Na visão "Tabela", a seção **"Colunas do relatório"** lista todas as colunas do relatório em caixinhas.
- Marcar ou desmarcar remonta a tabela, e a impressão sai igual (`?colunas=` na URL). A escolha fica guardada no navegador, por relatório.
- No catálogo, uma coluna com `extra: true` começa desmarcada. Dados pessoais (CPF, CNS, contatos) são sempre `extra`.
- Dados disponíveis:
  - pacientes: responsáveis (com parentesco) e contatos, documentos (CPF, CNS), contatos do paciente, aluno responsável e RA, contagens;
  - atendimentos: equipe (professor, alunos que executaram e que acompanharam), aluno responsável, responsáveis, falta justificada, situação da evolução, quem registrou a situação e quando;
  - alunos: contatos e nomes dos pacientes.

## Folha cabe na largura (13.13)
- Na impressão, cada tabela mede a própria largura e diminui a letra (11 → 6 px) e o espaço entre colunas até caber na folha (em pé ou deitada). No limite, palavras longas quebram dentro da célula.
