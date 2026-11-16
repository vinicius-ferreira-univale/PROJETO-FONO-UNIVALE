# R-033 — Tela da evolução

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 7.4 — evolução na tela do atendimento |
| Branch / commit | desenvolvimento / commit `feat(etapa-7.4)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). Etapa 7.4 — o núcleo do sistema: aluno escreve → professor aprova → texto copiado para o Vivver.

## O que foi feito
- `frontend/src/features/evolucoes/EvolucaoEditor.jsx`, dentro da tela do atendimento (para quem tem `DOCUMENTO_LER`):
  - situação (Rascunho/Aguardando/Aprovada) e quem criou, alterou e aprovou, com data e hora;
  - **botões dos modelos de texto**, na ordem cadastrada, inserindo o texto **na posição do cursor**;
  - aluno: **Salvar rascunho** e **Enviar para aprovação**;
  - professor: **Aprovar**, **Salvar sem aprovar** e, quando já aprovada, **Salvar e manter aprovada**;
  - **Copiar evolução**: texto puro, pronto para colar no Vivver (funciona também em navegador antigo);
  - "Quem escreveu": marca os participantes da equipe autores da evolução (RF24);
  - **Versões anteriores**: texto antigo, quem alterou e quando.
  - Quem só lê (secretária) vê o texto e pode copiar, mas não edita.
- `features/evolucoes/api.js`, `lib/copiar.js`; `useModelosTexto` só busca quando o usuário pode editar.
- Menu "Documentos" agora aponta a etapa certa (8.8/8.9, pendências).

## Ação necessária do dono
- [ ] Como aluno (`patrick@aluno…`): abrir um atendimento do João, usar um botão de modelo no meio do texto, salvar rascunho, enviar.
- [ ] Como professor (`marcos@…`): abrir o mesmo atendimento, corrigir e aprovar; ver as versões anteriores; copiar e colar num bloco de notas.
- [ ] Validar a etapa 7.4.

## Verificação realizada
- `npm run build:front` ok. A API foi testada na 7.3. **Tela não vista no navegador** (inserção no cursor e cópia dependem do navegador).
