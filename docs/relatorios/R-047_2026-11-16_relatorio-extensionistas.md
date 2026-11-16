# R-047 — Relatório de participação dos extensionistas

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 8.11 — participação dos extensionistas e substituições (RF46, consultas C5 e C5b) |
| Branch / commit | desenvolvimento / commit `feat(etapa-8.11)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono).

## O que foi feito
- **Backend:** `GET /api/relatorios/extensionistas?inicio&fim` (`RELATORIO_VER`, com escopo), com duas listas:
  - **alunos (C5):** para cada aluno, quantas vezes **executou**, quantas **acompanhou**, o total e com quantos pacientes diferentes. Só contam atendimentos realizados no período;
  - **substituições (C5b, RN20):** atendimentos realizados em que o aluno responsável pelo paciente naquela data não aparece como quem executou. Mostra também quem executou no lugar (ou "ninguém registrado").
- **Tela:** aba **Extensionistas** em Relatórios, no mesmo período "De/Até" das faltas. Tem busca por aluno ou RA, tabela no computador, cartões no celular e, abaixo, a lista de substituições; tocar numa substituição abre o atendimento.
  - Ex.: a Ana é a responsável pelo João, mas no dia 12 quem executou foi o Bruno. O atendimento aparece em Substituições: "Responsável: Ana · Executou: Bruno".

## Decisões tomadas
- A coluna "Pacientes" (quantos pacientes diferentes) foi acrescentada ao C5: ajuda a ver a distribuição dos casos entre os alunos sem custo extra.
- Atendimentos de faltas e cancelamentos não contam como participação, como no C5 original.

## Ação necessária do dono
- [ ] Conferir com o seed: as contagens de executou/acompanhou por aluno e a substituição do seed (critérios de aceite do M12).
- [ ] Validar a etapa 8.11.

## Verificação realizada
- `require` do app OK; `npm run conferir` OK (83 trechos SQL); `npm run build` do front OK.
