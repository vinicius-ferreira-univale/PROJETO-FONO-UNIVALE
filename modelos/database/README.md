# Banco de dados — migrações

> O agente de IA **não executa nada no banco** (HARNESS.md, regra 1). Toda mudança de schema ou de dados é proposta como
> **um arquivo de migração** em `migrations/`, revisada e executada **pelo dono**, que registra a execução no cabeçalho do arquivo
> e na tabela abaixo.

- `schema.sql` — dump de referência mantido pelo dono (estrutura atual, com as migrações executadas acrescentadas no fim). **Sem senhas.**
- `migrations/NNN_descricao.sql` — uma mudança por arquivo, em ordem. Os números nunca são reutilizados.

## Índice

| Nº | Arquivo | Título | Etapa | Status | Local | Produção |
|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — |
