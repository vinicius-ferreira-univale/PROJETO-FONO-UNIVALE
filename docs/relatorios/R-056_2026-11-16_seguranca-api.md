# R-056 — Segurança da API (pré-deploy)

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 11.1 — checklist de segurança ([seguranca.md](../seguranca.md)) |
| Branch / commit | desenvolvimento / commit `feat(etapa-11.1)` (ver git log) |
| Status | Concluído — aguardando validação (índices dependem da P16) |

## Pedido
Execução contínua do roadmap (autorizada pelo dono).

## O que foi feito
- `backend/src/middlewares/seguranca.js` (sem biblioteca nova):
  - **cabeçalhos de segurança** em toda a `/api`: o navegador não "adivinha" tipos de arquivo, a API não abre dentro de iframe e não vaza o endereço de origem; em produção, também o HTTPS obrigatório (HSTS);
  - **`Cache-Control: no-store`**: nenhuma resposta com dado de paciente fica guardada no navegador ou em proxy (LGPD);
  - **limite geral** de 600 pedidos por minuto por IP: o uso normal da clínica nem chega perto, mas robôs e laços de erro são cortados com 429.
- `config/env.js`: em produção, a API **não sobe** com segredo de sessão curto (menos de 32 caracteres) ou com os dois segredos iguais. Também avisa no log quando a escrita no Drive está ligada.
- **CORS:** decidido não liberar nenhuma origem. Só o próprio site chama a API; no deploy, front e `/api` ficam no mesmo domínio.
- `docs/seguranca.md` atualizado com o que já está garantido e onde; `backend/.env.example` com a regra dos segredos.

## Já estava pronto (conferido)
- Login com limite de tentativas, senhas com bcrypt, token curto + renovação, conta bloqueada perde acesso no pedido seguinte.
- Permissão e escopo conferidos a cada pedido; erro interno sem detalhes em produção; cookie `httpOnly` + `sameSite=strict` + `secure` em produção.

## O que ficou de fora
- **Índices (P16):** só dá para escolher bem com volume real de dados. Será uma proposta de migração ao dono depois da carga inicial.
- Itens de infraestrutura (banco sem porta pública, HTTPS, backup): são da etapa 11.4 (deploy).

## Ação necessária do dono
- [ ] No deploy, gerar os dois segredos com o comando do `.env.example` (um diferente do outro).
- [ ] Validar a etapa 11.1.

## Verificação realizada
- Teste local, sem banco:
  - uma rota inexistente da `/api` respondeu 404 com `nosniff`, `no-store` e `DENY`, e sem cabeçalho CORS;
  - limite de 3 pedidos → o 4º recebeu 429;
  - segredo curto em produção → a API recusa subir.
- `npm run conferir` OK.
