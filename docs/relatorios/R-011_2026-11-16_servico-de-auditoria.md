# R-011 — Serviço de auditoria

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 2.5 — serviço de auditoria (LGPD) |
| Branch / commit | desenvolvimento / commit `feat(etapa-2.5)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). Etapa 2.5: caminho único para gravar em `LOGS_AUDITORIA`.

## O que foi feito
- `backend/src/modules/auditoria/logsAuditoria.repository.js` — `inserir(...)` com data/hora de Brasília; aceita a conexão da transação.
- `backend/src/modules/auditoria/auditoria.service.js`:
  - `ACOES` — INSERT, UPDATE, DELETE, LOGIN, LOGIN_FALHA, VIEW, MIDIA_ENVIADA;
  - `contexto(req)` — quem (`req.usuario.id_pessoa`, preenchido na 4.2) e IP;
  - `registrar(ctx, { acao, tabela, idRegistro, antes, depois }, conexao?)` — guarda antes/depois em JSON **sem** `senha`, `senha_hash` e tokens. Dentro de transação, se falhar, desfaz a operação inteira;
  - `registrarAcesso(ctx, tabela, id)` — VIEW ao abrir ficha/documento; se o log falhar, a leitura continua e o erro vai para o console.

## Decisões tomadas
- Falha no log de VIEW não bloqueia o atendimento da clínica; falha no log de alteração bloqueia (vai junto na transação).
- Falha de login registrada como `LOGIN_FALHA` (a coluna `acao` é texto livre; não exige migração).

## Ação necessária do dono
- [ ] Validar a etapa 2.5.

## Verificação realizada
- Teste com conexão falsa: o INSERT montado tem os 8 parâmetros na ordem certa; `senha_hash` removido do JSON; data/hora no fuso de Brasília.
- **Incidente:** no teste do `registrarAcesso` esqueci de apontar para uma porta sem MySQL. O teste tentou conectar no MySQL local do dono (`root`, sem senha) e foi **recusado** (`Access denied`); nada foi executado nem gravado. Corrigido no procedimento: todo teste do agente roda com `DB_PORT=1` (porta sem banco).
- O comportamento esperado foi confirmado: a falha do log de VIEW não interrompeu o fluxo.
