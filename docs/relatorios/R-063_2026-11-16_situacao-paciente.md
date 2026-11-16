# R-063 — Situação do paciente com histórico

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 5.4b (back) + 5.5b (ficha) — RF14, RN11, RN12 |
| Branch / commit | desenvolvimento / commit `feat(etapa-5.4b-5.5b)` (ver git log) |
| Status | Concluído — funciona depois da migração 001 |

## Pedido
Continuação do desenvolvimento (uma hora, autorizada pelo dono).

## O que foi feito
- **Backend:** `PUT /api/pacientes/:id/situacao` `{ situacao, motivo }`, com a permissão `PACIENTE_SITUACAO_ALTERAR`.
  - Segue o diagrama do M04: Ativo ↔ Inativo; Ativo → Alta ou Desligado; Desligado → Ativo (readmissão) ou Arquivado; Alta → Arquivado. Arquivado não muda mais.
  - Uma mudança fora do diagrama é recusada com a explicação ("Não é possível passar de ALTA para ATIVO").
  - O **motivo é obrigatório**. Na mesma transação, o sistema grava a linha em `PACIENTES_SITUACOES_HISTORICOS` (anterior, nova, motivo, quem, quando), atualiza o paciente e registra a auditoria.
  - A linha do paciente fica travada durante a mudança, para que duas pessoas não mudem a situação ao mesmo tempo.
  - **Nada é automático** (RN12): o sistema só mostra a contagem de faltas. Desligar é decisão de alguém.
- **Ficha do paciente:** novo cartão **Situação**.
  - Mostra a situação atual e o histórico (Ativo → Desligado, motivo, quem, quando).
  - O botão **Mudar** abre a janela com só as situações permitidas e o motivo. Desligar e arquivar mostram um aviso.
  - Ex.: "3 faltas sem justificativa no semestre" → Desligado; depois, "Família pediu retorno" → Ativo.

## Ação necessária do dono
- [ ] Executar a migração 001, sair e entrar como professor, abrir um paciente e desligar com motivo. Depois readmitir e ver o histórico.
- [ ] Validar as etapas 5.4b e 5.5b.

## Verificação realizada
- `require` do app OK; `npm run conferir` OK (102 trechos SQL); `npm run build` do front OK.
