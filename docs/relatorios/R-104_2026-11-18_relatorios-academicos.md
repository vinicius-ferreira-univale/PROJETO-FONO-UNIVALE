# R-104 — Relatórios acadêmicos: pacientes por aluno, alunos sem paciente, matrículas por grupo

| Campo | Valor |
|---|---|
| Data | 2026-11-18 |
| Fase / etapa | 13.4 |
| Branch / commit | desenvolvimento / commit `feat(etapa-13.4)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Continuação da Fase 13 (relatórios completos, com PDF e impressão), com o dono ausente e autorizando seguir.

## O que foi feito
**Backend**
- `GET /api/relatorios/academico?inicio&fim` (`RELATORIO_VER`) → `{ alunos, matriculas }`:
  - **alunos:** RA, situação, grupos com matrícula ativa (com o período), pacientes ativos sob responsabilidade e atendimentos realizados no período em que participou;
  - **matrículas:** por período letivo e grupo, quantas ativas e quantas encerradas ou trocadas.

**Frontend** (`features/relatorios/`)
- `AcademicoRelatorio.jsx` (novo), com três modos:
  - **Pacientes por aluno:** carga com barra, os mais carregados primeiro, atendimentos no período. Aluno sem matrícula ativa aparece destacado;
  - **Alunos sem paciente:** ativos sem nenhum paciente ativo, útil para distribuir pacientes;
  - **Matrículas por grupo:** todos os períodos, com a situação do período.
- `catalogo.js`: os 3 relatórios no grupo **Acadêmico**. Na folha, "Matrículas por grupo" sai com "Todos os períodos letivos" no lugar das datas.

## Observação
É relatório da coordenação: conta todos os pacientes, sem o filtro do aluno, porque alunos não têm `RELATORIO_VER`.

## Ação necessária do dono
- [ ] Relatórios → Acadêmico → abrir as etiquetas.
- [ ] Imprimir / PDF em "Pacientes por aluno".

## Verificação realizada
- `require` das rotas, `npm run conferir -w backend` e `npm run build -w frontend`: OK.
- **Não** visto no navegador.
