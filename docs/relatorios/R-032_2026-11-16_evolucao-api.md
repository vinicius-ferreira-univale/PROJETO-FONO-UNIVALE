# R-032 — Evolução na API

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 7.3 — evolução: criar, alterar com histórico, enviar, aprovar, autores |
| Branch / commit | desenvolvimento / commit `feat(etapa-7.3)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). A 7.3 estava marcada como 🔒 P6, mas a P6 (REMARCADO exige evolução?) só afeta o painel de pendências (C6c), não o registro da evolução. Desbloqueada; a regra do REMARCADO segue como está na C6c até a resposta.

## O que foi feito
- `backend/src/modules/evolucoes/` (repository, service, controller, rotas montadas em `/api/atendimentos/:id/evolucao`):
  - `GET` → evolução (ou nada ainda), versões anteriores e equipe; abrir grava VIEW;
  - `PUT { texto, acao, autores? }`:
    - usa o núcleo de documentos (7.1): rascunho, enviar, aprovar (só professor);
    - **texto alterado → versão anterior para `EVOLUCOES_HISTORICOS`** na mesma transação (RN33); aprovar sem mudar o texto não cria versão;
    - marca os autores da evolução na equipe (RF24);
    - auditoria e aviso (aguardando aprovação/aprovada).
  - Paciente fora do escopo do aluno → 404.
- `atendimentosParticipantes.repository.js` — `marcarAutores`.
- `docs/modulos/m06-evolucao.md` (API), `docs/decisoes.md`, `docs/roadmap.md`.

## Decisões tomadas
- A evolução pode ser escrita em qualquer situação do atendimento: exigir REALIZADO antes travaria tudo até a 6.3.

## Ação necessária do dono
- [ ] Responder a P6 quando possível.
- [ ] Validar a 7.3 (a tela vem na 7.4).

## Verificação realizada
- `npm run conferir` OK (58 trechos SQL); app monta.
- Serviço com repositórios falsos — 7 cenários com o resultado esperado:
  - rascunho; envio guardando a versão anterior; aluno tentando aprovar → 403;
  - professor aprova sem criar versão; aluno altera aprovada → volta para aprovação, com versão;
  - atendimento inexistente e aluno sem vínculo → 404;
  - avisos, auditoria e VIEW conferidos.
