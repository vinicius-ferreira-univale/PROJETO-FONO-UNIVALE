# R-066 — Telas de períodos, grupos e matrículas

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 5.3 — telas acadêmicas (M03) |
| Branch / commit | desenvolvimento / commit `feat(etapa-5.3)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
O dono pediu para continuar as etapas.

## O que foi feito
- Tela `Cadastros → Períodos e grupos` (`/cadastros/academico`), com três abas:
  - **Matrículas** (abre primeiro):
    - escolher o período ativo e ver os alunos com grupo, data de início e situação;
    - **Matricular aluno**: busca por nome ou RA e escolha do grupo;
    - **Trocar grupo**: a janela avisa "A matrícula atual será encerrada hoje";
    - **Trancar** e **Cancelar**.
  - **Períodos:** cartões com as datas e quantos alunos ativos; novo/editar (inclusive encerrar o período).
  - **Grupos:** novo/editar e ativo/inativo, com o lembrete "Grupo só organiza: não dá permissão".
- A busca de alunos (`/api/alunos/opcoes`) agora também aceita quem tem `ACADEMICO_GERENCIAR`.

## Ação necessária do dono
- [ ] Entrar como `aline@exemplo.edu`. Criar "2026/2" (01/07 a 31/12) e os grupos GP1 e GP2, matricular o Patrick no GP1 e depois trocar para o GP2: o GP1 deve ficar "Encerrada" com a data de hoje.
- [ ] Validar a etapa 5.3.

## Verificação realizada
- `npm run build` do front OK.
