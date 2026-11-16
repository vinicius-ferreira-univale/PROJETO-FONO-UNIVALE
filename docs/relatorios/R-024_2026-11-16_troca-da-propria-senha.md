# R-024 — Troca da própria senha

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 4.8a — troca da própria senha |
| Branch / commit | desenvolvimento / commit `feat(etapa-4.8a)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). A 4.8 foi dividida:
- **4.8a** (feita): troca da própria senha;
- **4.8b** (🔒 1.3): bloquear/inativar e redefinir senha de outra pessoa, que precisa de um código de permissão que ainda não existe (B-01).

## O que foi feito
- `POST /api/auth/senha`:
  - exige login; nova senha com mínimo de 8 caracteres, letra e número, diferente da atual;
  - senha atual errada → 400, com o erro no campo; 5 erros → 429;
  - grava UPDATE na auditoria **sem** a senha.
  - Arquivos: `auth.routes.js`, `auth.controller.js`, `auth.service.js` (`trocarSenha`), `logins.repository.js` (`buscarHash`, `atualizarSenha` — tabela de lista fechada).
- `frontend/src/features/auth/MinhaContaPage.jsx` (`/minha-conta`) — dados de acesso e formulário de troca de senha (confere se a confirmação é igual antes de enviar).
- Nome do usuário no rodapé do menu vira link para "Minha conta".
- `docs/modulos/m01-acesso-e-permissoes.md` (API) e `docs/roadmap.md` (4.8a/4.8b).

## Ação necessária do dono
- [ ] Entrar, clicar no nome no menu, trocar a senha e entrar de novo com a nova.
- [ ] Validar a etapa 4.8a e decidir a 1.3 (quem administra usuários) para liberar a 4.8b.

## Verificação realizada
- Serviço testado com repositório falso: senha atual errada → 400; nova igual à atual → 400; troca ok (o hash novo confere); auditoria sem a senha.
- `conferir:sql` OK; `npm run build:front` ok. Tela não vista no navegador.
