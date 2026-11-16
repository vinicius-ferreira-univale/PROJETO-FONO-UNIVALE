# R-053 — Impressão do PTG

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 9.4 — impressão do PTG no modelo oficial (RF33) |
| Branch / commit | desenvolvimento / commit `feat(etapa-9.4)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono).

## O que foi feito
- Botão **Imprimir** no cartão do PTG, na ficha do paciente. Ele abre `/imprimir/pacientes/:id/ptg`.
- Folha **paisagem** igual ao `modelo_ptg.pdf`:
  - "FONOAUDIOLOGIA / PLANEJAMENTO TERAPÊUTICO - GERAL";
  - duas colunas de campos: Paciente | Idade, Hipótese Diagnóstico Fonoaudiológico | Data Avaliação, Estagiários | Supervisor;
  - tabela **ALTERAÇÃO · OBJETIVO ESPECÍFICO · ESTRATÉGIA**, com altura mínima parecida com a do papel;
  - assinaturas: aluno (quem escreveu) e "Fga. … Professor/Supervisor" (quem aprovou).
- **Estagiários:** o aluno responsável atual pelo paciente; se não houver, quem escreveu o PTG.
- **Idade:** calculada na data da avaliação.
- PTG ainda não aprovado: aviso na tela, que não sai no papel.
- Sem mudança no backend.

## Ação necessária do dono
- [ ] Ficha do paciente do seed → PTG → Imprimir, e comparar com o `modelo_ptg.pdf`.
- [ ] Validar a etapa 9.4.

## Verificação realizada
- `npm run build` do front OK.
