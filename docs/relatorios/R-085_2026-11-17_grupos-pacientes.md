# R-085 — Grupos com membros e local físico dos pacientes

| Campo | Valor |
|---|---|
| Data | 2026-11-17 |
| Fase / etapa | 12.7 |
| Branch / commit | desenvolvimento / commit `feat(etapa-12.7)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Últimos ajustes da análise do protótipo:
- grupos em cartões com os alunos;
- pacientes com o local físico do prontuário.

## O que foi feito
**Backend**
- `academico/grupos.repository.js` e `academico.service.js`: a lista de grupos traz os **alunos com matrícula ativa** (nome, RA, período) e os períodos em que aparecem.

**Frontend**
- **Grupos** (`AcademicoPage.jsx`): **cartões em todas as telas**, cada um com:
  - nome, situação e períodos;
  - "N alunos matriculados";
  - até 4 alunos com RA (e "e mais N…");
  - os ícones Ver / Editar / Inativar no rodapé.

  O "Ver" mostra a lista completa.
- **Pacientes** (`PacientesPage.jsx`): a coluna **CPF saiu da lista** e entrou **Local físico** (gaveta do prontuário). O CPF continua na ficha.

**Banco:** nada.

## Decisões tomadas
- **CPF fora da lista de pacientes** (LGPD: mostrar o mínimo na listagem), como já foi feito em Responsáveis. A busca por CPF continua funcionando.

## Ação necessária do dono
- [ ] Em **Grupos**: conferir os cartões com os alunos (dados de demonstração: Larissa no GP 1; Gabriel e Isabela no GP 2).
- [ ] Em **Pacientes**: conferir a coluna Local físico, na tela larga.
- [ ] Validar a etapa 12.7.

## Verificação realizada
- `require` OK.
- `npm run conferir:sql` OK (157 trechos).
- `npm run build -w frontend` OK.
- Conferência de componentes e hooks importados OK.
- **Não** visto no navegador.
