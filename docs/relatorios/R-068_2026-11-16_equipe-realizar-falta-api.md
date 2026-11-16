# R-068 — Equipe do atendimento, realizar e registrar falta (API)

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 6.3 — RF16, RF17, RF18, RN19, RN22–RN24 |
| Branch / commit | desenvolvimento / commit `feat(etapa-6.3)` (ver git log) |
| Status | Concluído — aguardando validação (P2 define quem mais recebe `EQUIPE_GERENCIAR`) |

## Pedido
Continuação das etapas. A 6.3 estava marcada 🔒 P2, mas a P2 só decide **quem** recebe a permissão `EQUIPE_GERENCIAR`, que já existe (hoje com os professores). O código não depende da resposta (mesmo critério da 7.3, 7.5 e 8.5).

## O que foi feito
- **Equipe do atendimento:** incluir, mudar a participação e remover.
  - **Incluir:** um aluno (executou ou acompanhou) ou um professor (supervisionou ou acompanhou), com observação opcional. Vale para atendimento AGENDADO ou REALIZADO.
  - **Regras:**
    - aluno não supervisiona;
    - só um professor responsável por atendimento;
    - a mesma pessoa não entra duas vezes.

    As duas últimas são garantidas pelo banco, com mensagem em português.
  - **Remover:** não tira o responsável de um atendimento já realizado (troque-o em vez de remover) nem quem está como autor da evolução.
- **Realizar:** AGENDADO → REALIZADO, com a data/hora real da sessão (ou agora). **Sem professor responsável na equipe, é recusado** (RN19).
- **Falta:** AGENDADO → FALTOU, informando se é justificada e o motivo. Quem registrou e quando ficam gravados (RN22, RN23). O sistema não desliga ninguém (RN12).
- **Contagem de faltas:** não justificadas do paciente no semestre (RN24), para a tela de agendar.
- **Professores para escolher** o responsável.
- Tudo com auditoria e escopo: fora do escopo, o atendimento "não existe" (404).

## Ação necessária do dono
- [ ] Levar à clínica a **P2**: além dos professores, a secretária ou os alunos também montam a equipe?
- [ ] Validar a etapa 6.3. A tela fica na 6.5b, que é o próximo passo.

## Verificação realizada
- `require` do app OK; `npm run conferir` OK (129 trechos SQL).
