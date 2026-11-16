# R-019 — Login no backend

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 4.1 — login, sessão, /auth/eu, auditoria de login |
| Branch / commit | desenvolvimento / commit `feat(etapa-4.1)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). Etapa 4.1.

## O que foi feito
- `backend/src/modules/auth/`:
  - `logins.repository.js` — `VW_LOGINS` + nome em `PESSOAS`; coordenação; `ultimo_acesso` (nome da tabela vem de lista fechada, nunca do cliente).
  - `permissoes.repository.js` — permissões efetivas (consulta C1: TODOS vale sobre VINCULADOS).
  - `auth.service.js`:
    - `entrar`: senha bcrypt; mesma mensagem para e-mail inexistente e senha errada, com o mesmo tempo de resposta; conta bloqueada/inativa → 403; e-mail em mais de uma categoria → 409; grava LOGIN e LOGIN_FALHA na auditoria e o `ultimo_acesso`;
    - `renovar`;
    - `usuarioDoToken`, que confere no banco a cada pedido.
  - `auth.controller.js`:
    - cookie de renovação httpOnly, SameSite=Strict, `Secure` em produção, só em `/api/auth`;
    - **limite de 5 erros em 15 min** por IP + e-mail (429).
  - `auth.routes.js` — `POST /entrar` (validado com Zod), `POST /renovar`, `POST /sair`, `GET /eu`.
- `backend/src/middlewares/autenticar.js` — `Authorization: Bearer`; coloca o usuário com permissões em `req.usuario`. Token vencido → 401 `TOKEN_EXPIRADO` (o front renova sozinho).
- `backend/src/shared/cookies.js`, `backend/src/shared/limiteTentativas.js`.
- `config/env.js` e `.env.example` — `JWT_SEGREDO`, `JWT_SEGREDO_RENOVACAO` (obrigatórios em produção), `JWT_VALIDADE`, `SESSAO_DIAS`.
- `docs/modulos/m01-acesso-e-permissoes.md` (seção API) e `docs/seguranca.md` (pontos a revisar no deploy).
- Dependência: `jsonwebtoken` 9.

## Decisões tomadas
- Conta e permissões conferidas no banco **a cada pedido** (uma consulta extra): atende "bloqueado perde o acesso no próximo pedido" (critério da M01) e mudança de permissão vale na hora.
- O limite de tentativas foi adiantado da 11.1 para cá (simples, em memória).

## Ação necessária do dono
- [ ] Rodar `database/04_senhas_dev.sql` (senha `Fono@2026`) e testar com `npm run dev:back`:
  `curl -X POST localhost:3001/api/auth/entrar -H "content-type: application/json" -d '{"email":"aline@exemplo.edu","senha":"Fono@2026"}'`
  (ou pela tela de login, etapa 4.3).
- [ ] Validar a etapa 4.1.

## Verificação realizada
- `node --check` em todo o backend.
- Fluxo completo testado com repositories falsos (dados do seed), **sem banco** — 14 cenários, todos com o resultado esperado:
  - login ok com e-mail em maiúsculas e espaços;
  - `/eu` com perfis PROFESSOR+COORDENADOR;
  - sem token e token inválido → 401;
  - renovar com e sem cookie;
  - conta bloqueada → 403; e-mail inexistente → 401; dados inválidos → 400;
  - 5 erros → 6ª tentativa 429;
  - **bloqueada depois do login → 403 no pedido seguinte**, e a renovação é negada;
  - sair apaga o cookie;
  - auditoria registrou LOGIN e cada LOGIN_FALHA.
- O SQL dos repositories (VW_LOGINS, VW_PERMISSOES_PESSOA, UPDATE de `ultimo_acesso`) **não foi executado** contra um MySQL: o teste real fica com o dono.
