# R-101 — Escolha por janela em Novo atendimento, Equipe do atendimento e Matrícula

| Campo | Valor |
|---|---|
| Data | 2026-11-18 |
| Fase / etapa | 12.15b |
| Branch / commit | desenvolvimento / commit `feat(etapa-12.15b)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
O dono pediu para seguir com a 12.15b e continuar o desenvolvimento sozinho até o fim da janela de trabalho. A regra vem da 12.15: escolher um registro de outro cadastro é por botão que abre uma janela com a lista completa, e clicar escolhe e fecha.

## O que foi feito
- **`features/pacientes/Seletores.jsx` (novo):** três janelas prontas, todas com filtro e montadas sobre o `SeletorRegistros`:
  - `EscolherPaciente`: pacientes ativos, até 100, por nome, prontuário ou CPF; mostra prontuário, idade e aluno responsável;
  - `EscolherAluno`: alunos ativos, por nome ou RA;
  - `EscolherProfessor`: professores ativos, por nome ou CRFa.
- **Novo atendimento:** botão **"Escolher paciente"** no lugar da busca com resultados embaixo; o escolhido aparece com o botão "Trocar".
- **Equipe do atendimento (Incluir):**
  - continua a escolha entre Professor e Aluno;
  - botão **"Escolher professor" / "Escolher aluno"**;
  - quem já está na equipe aparece marcado como "Na equipe" e não pode ser escolhido.
- **Matrícula:** botão **"Escolher aluno"** no lugar do campo de busca mais a lista suspensa.
- **Aluno responsável:** passou a usar a mesma janela de alunos; a cópia que existia saiu.
- **`components/ui/Modal.jsx`:** com uma janela aberta sobre outra, **Esc e Tab valem só para a de cima**. Antes, Esc fecharia as duas e o formulário de baixo se perderia.

## Ação necessária do dono
- [ ] Agenda → Novo atendimento → Escolher paciente → filtrar → clicar.
- [ ] Atendimento → Equipe → Incluir → Escolher aluno: quem já está na equipe aparece marcado.
- [ ] Acadêmico → Matrículas → Matricular aluno → Escolher aluno.
- [ ] Com a lista aberta, apertar Esc: deve fechar só a lista.

## Verificação realizada
- `npm run build -w frontend` OK.
- Conferência de componentes e funções importados OK.
- **Não** visto no navegador.
