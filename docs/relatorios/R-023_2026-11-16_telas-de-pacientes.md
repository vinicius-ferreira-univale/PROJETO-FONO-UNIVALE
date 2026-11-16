# R-023 — Telas de pacientes e responsáveis

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 4.7 — lista, busca, cadastro, ficha e responsáveis |
| Branch / commit | desenvolvimento / commit `feat(etapa-4.7)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). Etapa 4.7. O plano era dividir em 4.7a/4.7b, mas a parte de responsáveis ficou pequena e depende da ficha: entregue junto.

## O que foi feito
**Componentes de lista** (`frontend/src/components/ui/Lista.jsx`), o padrão para todas as listas do sistema:
- `BarraFiltros` (busca + filtros + "Limpar filtros") e `ResumoLista` ("12 pacientes");
- `Tabela` (densa, linhas alternadas, linha inteira clicável, Enter abre);
- `Cartoes` (celular e opção "Cartões"); `AlternarVisao` + `useVisaoLista` (lembrado no navegador); `Paginacao`.
- `frontend/src/lib/useAtrasado.js` — espera parar de digitar antes de buscar.

**Pacientes** (`frontend/src/features/pacientes/`):
- `api.js` — hooks de lista, ficha, salvar, buscar responsáveis e vínculos (o cache é atualizado sozinho após salvar).
- `PacientesPage.jsx` (`/pacientes`):
  - busca por nome, prontuário, CPF ou CNS; filtro de situação;
  - **filtros guardados na URL** (voltar e recarregar mantêm a busca);
  - tabela no computador (paciente com nascimento e idade, prontuário, CPF, aluno responsável, situação) e cartões no celular;
  - botão "Novo paciente" só para quem tem `PACIENTE_CADASTRAR`.
- `PacienteForm.jsx` — cadastro/edição numa janela:
  - mostra os erros da API em cada campo;
  - teclado numérico para CPF e CNS, teclado de telefone para os telefones.
- `FichaPacientePage.jsx` (`/pacientes/:id`) — dados, situação, aluno responsável atual (a troca entra na 5.5), botão Editar.
- `ResponsaveisDoPaciente.jsx` — lista com parentesco e contatos:
  - "Adicionar": **já cadastrado** (busca) **ou novo cadastro**, com parentesco por sugestão (Mãe, Pai, Avó…) e observação;
  - editar parentesco; remover com confirmação (não apaga o cadastro do responsável).
- `rotas.jsx` — `/pacientes` e `/pacientes/:id` no lugar de "em construção".

## Ação necessária do dono
- [ ] Logar como `joana@exemplo.edu` (secretária):
  - buscar "lau" e abrir a Laura;
  - adicionar a mãe (já cadastrada: "Ana Paula") e um responsável novo;
  - editar e remover um vínculo;
  - cadastrar um paciente com prontuário repetido (deve aparecer "Já existe um paciente com este número de prontuário.").
- [ ] Logar como `patrick@aluno.exemplo.edu`: só vê os pacientes vinculados e não vê "Novo paciente".
- [ ] Conferir no celular (360 px): cartões, janela de cadastro de baixo para cima.
- [ ] Validar a etapa 4.7.

## Verificação realizada
- `npm run build:front` ok. A API destas telas foi testada na 4.6 (sem banco).
- **Não testado no navegador** nesta sessão (sem acesso a um): o comportamento visual e o fluxo completo ficam com o dono.
