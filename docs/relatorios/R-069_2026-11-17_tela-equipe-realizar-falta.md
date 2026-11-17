# R-069 — Tela do atendimento: equipe, realizar e registrar falta

| Campo | Valor |
|---|---|
| Data | 2026-11-17 |
| Fase / etapa | 6.5b — RF16, RF17, RF18, RN19, RN22–RN24 |
| Branch / commit | desenvolvimento / commit `feat(etapa-6.5b)` (ver git log) |
| Status | Concluído — aguardando validação (P2 define quem mais vê os botões da equipe) |

## Pedido
"Prossiga", depois da avaliação de onde o projeto parou. A recomendação era fazer a 6.5b: ela estava marcada 🔒 P2, mas a API já existe desde a 6.3, e a P2 só decide **quem** recebe `EQUIPE_GERENCIAR`. Com a 6.5b, a Fase 6 fecha (marco: secretária usando).

## O que foi feito
**Frontend**
- `frontend/src/features/agenda/api.js`: hooks `useFaltasPaciente`, `useProfessoresOpcoes` e `useAcoesEquipe` (incluir, alterar, remover, realizar, falta). Depois de cada ação, recarregam o atendimento, a agenda e a evolução (os autores da evolução vêm da equipe).
- `frontend/src/features/agenda/EquipeAtendimento.jsx` (novo): card **Equipe**.
  - **Incluir:** escolha professor ou aluno, busca por nome/RA/CRFa (sem repetir quem já está na equipe), participação (aluno: executou/acompanhou; professor: supervisionou/acompanhou) e observação opcional.
  - **Alterar ou remover:** tocar numa pessoa abre a janela para mudar a participação ou a observação, ou remover da equipe. As recusas da API aparecem na própria janela, por exemplo: "responsável de atendimento realizado não sai" e "autor da evolução não sai".
  - **Aviso:** em atendimento agendado sem professor responsável, o card avisa que sem ele não dá para marcar como realizado.
- `frontend/src/features/agenda/SessaoAtendimento.jsx` (novo):
  - **Realizado:** data e hora reais da sessão, já preenchidas com o horário agendado. O botão de confirmar fica desligado sem professor responsável (RN19). A API também recusa.
  - **Faltou:** "Justificada" ou "Sem justificativa" (obrigatório), mais a justificativa ou observação. Lembra que a evolução continua obrigatória.
  - **Alerta de faltas (RN24):** faltas não justificadas do paciente no semestre. Com 1, aparece uma linha discreta; a partir de **2**, um aviso amarelo; no limite interno (3), um aviso vermelho. O aviso lembra que desligar o paciente é decisão da clínica (RN12).
- `frontend/src/features/agenda/AtendimentoPage.jsx`:
  - botões **Realizado** (`EQUIPE_GERENCIAR`) e **Faltou** (`FALTA_REGISTRAR`) no topo, só em atendimento agendado;
  - alerta de faltas em atendimento agendado;
  - falta mostrada como **justificada** (azul) ou **sem justificativa** (amarelo), com a observação (RF18);
  - o card antigo da equipe, só de leitura, deu lugar ao novo.

**Backend / banco:** nada.

## Decisões tomadas
- **Fazer a tela antes da resposta da P2.** É o mesmo critério da 6.3: os botões seguem as permissões da sessão. Se a clínica disser que a secretária também monta a equipe, basta dar `EQUIPE_GERENCIAR` ao perfil dela, sem mudar código.
- **Destaque a partir de 2 faltas**, como pede a etapa (uma antes do limite interno de 3). O sistema só avisa; não desliga ninguém.

## Ação necessária do dono
- [ ] Abrir um atendimento **agendado** como professor e testar:
  - incluir um professor como "Supervisionou" e um aluno como "Executou";
  - mudar a participação do aluno para "Acompanhou";
  - remover o aluno da equipe;
  - marcar o atendimento como **Realizado**.
- [ ] Em outro atendimento agendado:
  - tentar **Realizado** sem professor na equipe: deve ser recusado;
  - registrar **Faltou** sem justificativa;
  - abrir outro atendimento do mesmo paciente: o aviso de faltas deve aparecer.
- [ ] Conferir no celular (360px): janelas e botões do topo.
- [ ] Levar à clínica a **P2** (quem, além dos professores, monta a equipe).
- [ ] Validar as etapas 6.3 e 6.5b.

## Verificação realizada
- `npm run build -w frontend` OK.
- **Não** testado no navegador nem contra o banco: o fluxo depende de login e dados de desenvolvimento, que ficam com o dono.
