# R-099 — PDF com os logins da apresentação

| Campo | Valor |
|---|---|
| Data | 2026-11-18 |
| Fase / etapa | Apoio à apresentação |
| Branch / commit | desenvolvimento / commit `docs(reuniao)` (ver git log) |
| Status | Concluído |

## Pedido
"Preciso de uma lista com todos os dados de todos os usuários, com senha e e-mail, para apresentar no teste com o cliente." Depois: "salve em PDF".

## O que foi feito
- `docs/reuniao/2026-11-18_logins-apresentacao.pdf`, uma página A4:
  - os 10 logins dos dados de apresentação (`database/instalacao/02_dados_apresentacao.sql`): nome, perfil, e-mail, senha e registro (CRFa ou RA);
  - o que cada perfil mostra no teste;
  - pacientes e responsáveis não têm login;
  - aviso: só para demonstração, nunca em produção.
- Todos os dados são fictícios. Senha única de desenvolvimento: `123456`.
- Gerado a partir de HTML pelo Edge do próprio Windows, sem biblioteca nova.

## Ação necessária do dono
- [ ] Conferir o PDF e levar para a apresentação.

## Verificação realizada
- PDF aberto e conferido: 1 página, tabela completa.
