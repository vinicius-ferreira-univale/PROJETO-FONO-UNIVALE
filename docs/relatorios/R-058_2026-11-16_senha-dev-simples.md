# R-058 — Senha de desenvolvimento simples

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | Ajuste (fora do roadmap) |
| Branch / commit | desenvolvimento / commit `chore(dev)` (ver git log) |
| Status | Concluído |

## Pedido
O dono pediu uma senha simples para testar.

## O que foi feito
- `database/04_senhas_dev.sql` foi gerado de novo com a senha **`123456`** para os 6 usuários fictícios do seed, pelo comando `npm run senha -w backend -- seed "123456"`.
- `database/README.md` e `docs/seguranca.md` foram atualizados com a nova senha.

## Ação necessária do dono
- [ ] Executar `database/04_senhas_dev.sql` no MySQL de desenvolvimento. Nunca em produção.
