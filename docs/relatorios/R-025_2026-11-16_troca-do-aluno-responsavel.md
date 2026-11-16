# R-025 — Troca do aluno responsável (API)

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 5.4a — aluno responsável com histórico |
| Branch / commit | desenvolvimento / commit `feat(etapa-5.4a)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono).
- **5.1–5.3** (períodos, grupos, matrículas) puladas: não há código de permissão para gerenciar o acadêmico (B-01, etapa 1.3).
- A 5.4 foi dividida: **5.4a** (aluno responsável) feita; **5.4b** (situação do paciente) 🔒 1.3, pelo mesmo motivo.

## O que foi feito
- `modules/pacientes/pacientesAlunos.repository.js`:
  - histórico, com quem registrou;
  - vínculo atual com `FOR UPDATE`, que trava a linha durante a troca;
  - encerrar e inserir.
- `pacientes.service.js` → `trocarAlunoResponsavel`:
  - aluno precisa existir e estar ATIVO; trocar pelo mesmo aluno → 400; troca **exige motivo** (o primeiro aluno, não);
  - encerra o atual (fim = hoje) e cria o novo **na mesma transação** (RN09);
  - auditoria e aviso `PACIENTE_ATRIBUIDO`.
- A ficha (`GET /api/pacientes/:id`) passou a trazer `alunos_historico`.
- `modules/notificacoes/` — `notificar(ctx, { evento, mensagem, tabela, idRegistro, perfil })`, gravado na mesma transação da ação. O quadro e a leitura entram na 8.5.
- `modules/pessoas/alunos.*` — `GET /api/alunos/opcoes` (alunos ativos para seleção).
- `exigirPermissao`/`protegido` aceitam lista: basta ter uma das permissões.
- `docs/modulos/m04-pacientes.md` — seção API.

## Ação necessária do dono
- [ ] Decidir a 1.3 (libera 5.1–5.3 e 5.4b).
- [ ] Validar a 5.4a (a tela entra na 5.5a, a seguir).

## Verificação realizada
- `npm run conferir` OK (37 trechos SQL).
- Regra testada com repositórios falsos — 7 cenários com o resultado esperado:
  - 1º aluno sem motivo ok; troca sem motivo → 400; mesmo aluno → 400;
  - aluno inativo → 400; aluno/paciente inexistente → 404;
  - troca encerra o anterior com data e motivo, e o novo vira o atual;
  - 2 avisos e 2 registros de auditoria.
- A unicidade real (`uk_pacientes_alunos_um_atual`) e o `FOR UPDATE` só se confirmam no MySQL.
