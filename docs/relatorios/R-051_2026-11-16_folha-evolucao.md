# R-051 — Folha de evolução impressa

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 9.2 — folha de evolução (C4) + página de participantes (C4b), RF25 |
| Branch / commit | desenvolvimento / commit `feat(etapa-9.2)` (ver git log) |
| Status | Concluído — aguardando validação (regra da P18 a confirmar) |

## Pedido
Execução contínua do roadmap (autorizada pelo dono).

## O que foi feito
- **Backend:** `GET /api/pacientes/:id/evolucoes/folha` (`DOCUMENTO_LER`, com escopo). A rota devolve:
  - o paciente (nome e prontuário);
  - as evoluções **aprovadas** em ordem cronológica, pela data real do atendimento ou, se ela não existir, pela agendada (C4);
  - quem participou de cada um desses atendimentos, com RA ou CRFa (C4b);
  - quantas evoluções ainda não aprovadas ficaram de fora.
  Cada evolução incluída grava `VIEW` na auditoria, porque imprimir é abrir o documento (LGPD).
- **Tela** `/imprimir/pacientes/:id/evolucoes`, aberta pelo novo botão **Folha de evolução** na ficha do paciente:
  - folha retrato igual ao `folha_evolucao.pdf`: logos, "PACIENTE ____ Nº PRONT. ____" e a tabela **DATA/HORA × EVOLUÇÃO**, cujo cabeçalho se repete em cada página;
  - última página, **PARTICIPANTES DOS ATENDIMENTOS**: data/hora (agrupada por atendimento), nome, participação (supervisionou/executou/acompanhou), RA/CRFa e uma coluna **ASSINATURA** em branco. O autor da evolução sai marcado com `*`;
  - aviso na tela, que não sai no papel, quando há evoluções não aprovadas fora da folha.
- A rota da evolução por atendimento continua a mesma (`/api/atendimentos/:id/evolucao`); o arquivo de rotas agora exporta `{ porAtendimento, doPaciente }`.

## Decisões tomadas
- A folha imprime **só as evoluções aprovadas**: um rascunho não deve parecer documento oficial assinado. Pergunta registrada para a clínica confirmar (**P18**).

## Ação necessária do dono
- [ ] Abrir a ficha do paciente do seed → **Folha de evolução** → Imprimir, e comparar com o `folha_evolucao.pdf`.
- [ ] Levar a **P18** à clínica.
- [ ] Validar a etapa 9.2.

## Verificação realizada
- `require` do app OK; `npm run conferir` OK (93 trechos SQL); `npm run build` do front OK.
