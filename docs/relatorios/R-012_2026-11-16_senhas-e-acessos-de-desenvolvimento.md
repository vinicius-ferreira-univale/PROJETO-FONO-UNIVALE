# R-012 — Senhas e acessos de desenvolvimento

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 2.6 — hash de senha e primeiro usuário |
| Branch / commit | desenvolvimento / commit `feat(etapa-2.6)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). Etapa 2.6: hash de senha e SQL dos acessos, para o dono executar.

## O que foi feito
- `backend/src/shared/senha.js` — `gerarHash(senha)` e `conferir(senha, hash)` (bcrypt, custo 10; hash inválido como `TROCAR_HASH` → `false`, sem exceção). Usado no login (4.1).
- `backend/scripts/senha.js` + `npm run senha -w backend -- …` (não acessa o banco):
  - `hash "<senha>"` → imprime o hash;
  - `seed "<senha>"` → gera `database/04_senhas_dev.sql` com UPDATE para os usuários do seed;
  - `primeiro-usuario "<nome>" <email> "<senha>"` → SQL do primeiro professor coordenador para um banco novo.
- `database/04_senhas_dev.sql` — gerado com a senha de desenvolvimento **`Fono@2026`** para os 6 usuários fictícios.
- `database/README.md` (lista de usuários de teste) e `docs/seguranca.md` (nunca rodar o 04 fora de dev).
- Dependência: `bcryptjs` 3, JavaScript puro, sem compilação nativa no Windows.

## Ação necessária do dono
- [ ] Executar `database/04_senhas_dev.sql` no MySQL local (depois do seed). Necessário para testar o login da etapa 4.1.
- [ ] Validar a etapa 2.6.

## Verificação realizada
- O hash gerado confere com `Fono@2026`, não confere com senha errada, e o marcador `TROCAR_HASH` dá `false`.
- Os 6 e-mails do UPDATE batem com o seed; aspas simples em nomes são escapadas (`D''Ávila`). SQL não executado.
