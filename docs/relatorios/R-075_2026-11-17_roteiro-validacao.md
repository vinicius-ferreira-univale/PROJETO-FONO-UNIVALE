# R-075 — Roteiro de validação por perfil

| Campo | Valor |
|---|---|
| Data | 2026-11-17 |
| Fase / etapa | — (apoio à validação das etapas ☑️) |
| Branch / commit | desenvolvimento / commit `docs(validacao)` (ver git log) |
| Status | Definido — aguardando o dono usar |

## Pedido
Último item que podia ser feito sem a clínica, na sequência autorizada: um passo a passo para o dono validar as etapas concluídas usando o sistema, sem ler código.

## O que foi feito
**Docs**
- `docs/roteiro-validacao.md` (novo): 5 rodadas, cerca de 1h30 no total.
  1. Entrada, menu e tema.
  2. Secretária: cadastros e agenda.
  3. Professor: atendimento, documentos, impressões, mídias, relatórios e permissões.
  4. Aluno: só vê os seus pacientes.
  5. Conferências no banco: auditoria, pasta do Drive e limite de tentativas de login.

  Cada item diz a etapa que valida. Os dados são os do seed fictício: usuários com senha `123456`; pacientes João, Laura e Rafael.
- `docs/SPEC.md` e `docs/roadmap.md`: link para o roteiro.

**Backend / frontend / banco:** nada.

## Decisões tomadas
- **Organizar por perfil, não por etapa.** É assim que a clínica vai usar, e o teste anda mais rápido: cada login cobre várias etapas.
- A consulta de auditoria do roteiro usa os nomes exatos das colunas de `LOGS_AUDITORIA`.

## Ação necessária do dono
- [ ] Executar a migração 002 antes da rodada 2.
- [ ] Seguir as rodadas, no ritmo que for possível, e mandar o resultado ("validei as rodadas 1 e 2; na 3, o item X deu Y").

## Verificação realizada
- Logins, pacientes e vínculos conferidos contra `database/02_seed_dev.sql` e `database/README.md`. Senha `123456` conferida contra o hash do `04_senhas_dev.sql` (bcrypt).
- Colunas conferidas contra `01_schema.sql`.
- Observação: o R-012 cita a senha `Fono@2026`, mas o `database/README.md` (mais recente) e o `04_senhas_dev.sql` atual usam `123456`. O roteiro segue o README.
