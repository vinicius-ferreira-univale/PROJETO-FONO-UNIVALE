# R-071 — Auditoria: VIEW em todas as aberturas de dado clínico (LGPD)

| Campo | Valor |
|---|---|
| Data | 2026-11-17 |
| Fase / etapa | 11.2a (a 11.2 foi dividida: a 11.2b, política de retenção, espera a P12) |
| Branch / commit | desenvolvimento / commit `feat(etapa-11.2a)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
"Vamos prosseguir com o desenvolvimento": seguir a ordem combinada, começando pela 11.2a. A tarefa era conferir se toda abertura de dado clínico fica registrada na auditoria (quem viu o quê e quando).

## O que foi feito
**Levantamento:** conferi todas as rotas de leitura da API.
- **Já gravavam `VIEW`:** ficha do paciente, evolução e folha de evolução, PTD, PTG e anamnese aberta.
- **Faltavam 4**, corrigidas abaixo.

**Backend**
- **Abrir um atendimento** (`atendimentos.service.obter` + controller) passa a gravar `VIEW ATENDIMENTOS`. A justificativa de falta ou cancelamento pode citar atestado ou doença.
- **Anamneses na ficha do paciente** (`anamneses.service.listar` + controller): a lista mostra a queixa principal, então cada anamnese listada grava `VIEW ANAMNESES`.
- **Relatório de faltas de um paciente** (`relatorios.service.faltasDoPaciente` + controller): mostra a justificativa de cada falta, então cada falta listada grava `VIEW ATENDIMENTOS`.
- **Ficha do responsável** (`responsaveis.service.obter` + controller) passa a gravar `VIEW RESPONSAVEIS` (CPF, contato e pacientes vinculados).
- Tudo pelo serviço único `auditoria.registrarAcesso`. Se o log falhar, a leitura continua e o erro aparece no console do servidor (comportamento que já existia).

**Banco / frontend:** nada.

**Docs**
- `docs/modulos/transversal-auditoria-lgpd.md`: regra das listagens ajustada e tabela "Onde o VIEW é gravado".
- `docs/decisoes.md`: ADR-16.
- `docs/roadmap.md`: 11.2 dividida em 11.2a ☑️ e 11.2b 🔒 P12.

## Decisões tomadas
- **ADR-16:** a regra antiga era "listagem não grava VIEW". Agora ela vale só para listas que identificam (nome, data, situação). Lista que mostra conteúdo clínico grava VIEW de cada item mostrado, como a folha de evolução já fazia.
- **Não gravam VIEW:** agenda, painel de pendências, relatórios gerais (só contagens e nomes), listas, avisos e cadastro da equipe. Ou só identificam, ou não são dado de saúde.
- **Sem registro repetido ao trocar de aba:** a tela não busca os dados de novo ao voltar para a aba (`refetchOnWindowFocus: false`).

## Ação necessária do dono
- [ ] Abrir um atendimento, a ficha de um paciente com anamneses, a ficha de um responsável e o detalhe do relatório de faltas de um paciente.
- [ ] Conferir no banco, em `LOGS_AUDITORIA`, as linhas `VIEW` com a tabela e o id de cada um, com `id_pessoa` e IP.
- [ ] Validar a etapa 11.2a (e a regra nova da ADR-16).

## Verificação realizada
- `require` do app OK.
- `npm run conferir -w backend` OK.
- **Não** testado contra o banco.
