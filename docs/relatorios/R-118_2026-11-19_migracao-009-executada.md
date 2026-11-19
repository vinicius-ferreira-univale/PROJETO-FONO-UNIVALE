# R-118 — Migração 009 executada; script do perfil técnico com o e-mail do dono

| Campo | Valor |
|---|---|
| Data | 2026-11-19 |
| Fase / etapa | 13.14 (continuação) |
| Branch / commit | desenvolvimento / commit `docs(etapa-13.14)` (ver git log) |
| Status | Concluído |

## Pedido
"009 executada. Esqueci de trocar o e-mail SEU_EMAIL_DE_LOGIN@univale.br. Preciso de um script para alterar para o meu e-mail."

## O que foi feito
- **Script para o dono** (entregue na conversa, não versionado): repete o passo 5 da 009, um `INSERT … SELECT` em `PESSOAS_PERFIS` pelo e-mail de login com `NOT EXISTS`, mais um `SELECT` de conferência em `VW_PERMISSOES_PESSOA`. Com o e-mail de exemplo, o passo 5 original não inseriu nada; o script não muda mais nada.
- 009 movida para `APPROVED/`, com cabeçalho e índice atualizados.
- `gerar_documentacao.py`:
  - nova tabela `PESSOAS_PERFIS` no grupo "Pessoas e acesso", com descrição e glossário;
  - **correção:** um `ALTER TABLE` com várias FKs só tinha a primeira lida. Agora lê todas: 57 → 60 FKs, só as 3 novas.
- Dicionário de dados, DER e scripts de instalação gerados de novo (33 tabelas, 60 FKs).

## Ação necessária do dono
- [ ] Rodar o script e conferir que o `SELECT` mostra você com `SISTEMA_TECNICO`.
- [ ] Sair e entrar → Administração → **Técnico**.
- [ ] Conferir se a `CONFIG_CHAVE` está no `backend/.env` e reiniciar o backend.

## Verificação realizada
- `python database/gerar_documentacao.py` → 33 tabelas, 60 FKs, 3 views; `gerar_instalacao.py` → schema + 9 migrações.
