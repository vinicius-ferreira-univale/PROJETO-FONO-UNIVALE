# R-059 — Migrações separadas em PENDING e APPROVED

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | Ajuste do harness (fora do roadmap) |
| Branch / commit | desenvolvimento / commit `chore(harness)` (ver git log) |
| Status | Concluído |

## Pedido
O dono quer ver sempre o que falta rodar no banco, separando as migrações em pastas.

## O que foi feito
- `database/migrations/PENDING/`: **o que falta rodar**. O agente cria as propostas aqui.
- `database/migrations/APPROVED/`: o que já foi executado no banco local. Quando o dono avisa "executei a NNN", o arquivo é movido para cá com `git mv`, e o cabeçalho e o índice são atualizados.
- O número da migração é único entre as duas pastas e nunca é reutilizado.
- Atualizados: `HARNESS.md` (regra 1 e mapa), `README.md` (mapa), `database/README.md` (passo a passo) e a skill `nova-migracao`.
- Ainda não existe nenhuma migração: as duas pastas estão vazias.

## Ação necessária do dono
- [ ] Para saber se o banco local está em dia: abrir `database/migrations/PENDING/`. Pasta vazia = nada a rodar.
