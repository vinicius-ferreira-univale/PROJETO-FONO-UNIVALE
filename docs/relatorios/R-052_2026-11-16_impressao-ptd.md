# R-052 — Impressão do PTD

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 9.3 — impressão do PTD no modelo oficial (RF30) |
| Branch / commit | desenvolvimento / commit `feat(etapa-9.3)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono).

## O que foi feito
- Botão **Imprimir** no cartão do PTD, que aparece quando o PTD existe. Ele abre `/imprimir/atendimentos/:id/ptd`.
- Folha **paisagem** igual ao `modelo_ptd.pdf`:
  - "FONOAUDIOLOGIA / PLANEJAMENTO TERAPÊUTICO - DIÁRIO";
  - Paciente, Idade (calculada na data do atendimento), Data Avaliação (do PTG do paciente);
  - Diagnóstico Fonoaudiológico, Estagiários (todos os alunos da equipe do atendimento) e Supervisor (o professor que supervisionou);
  - tabela **DATA · ALTERAÇÃO(ÕES) · OBJETIVO ESPECÍFICO · ESTRATÉGIA · RESULTADO**. Um texto longo continua na página seguinte com o cabeçalho repetido, como acontece na página 2 do modelo;
  - "Referências:" logo abaixo da tabela;
  - assinaturas: "Aluno(a): quem criou" e "Fga. quem aprovou / Professor/Supervisor".
- PTD ainda não aprovado: aviso na tela, que não sai no papel.
- Sem mudança no backend: a tela usa as rotas que já existiam (PTD + equipe, atendimento, ficha do paciente). Abrir o PTD e a ficha já grava `VIEW`.

## Decisões tomadas
- A linha "6º Período" do modelo não foi impressa: o período do aluno não está no cadastro (é parte do acadêmico, 5.x). Fica a linha "Estagiário(a)".

## Ação necessária do dono
- [ ] Abrir um atendimento do seed com PTD → Imprimir, e comparar com o `modelo_ptd.pdf`.
- [ ] Validar a etapa 9.3.

## Verificação realizada
- `npm run build` do front OK.
