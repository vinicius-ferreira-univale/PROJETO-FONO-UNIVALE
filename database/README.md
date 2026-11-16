# Banco de dados

> O agente de IA **não executa nada no banco** (HARNESS.md, regra 1). Toda mudança de schema ou de dados é proposta como
> **um arquivo de migração** em `migrations/`, revisada e executada **pelo dono**, que registra a execução no cabeçalho do arquivo
> e na tabela abaixo.

## Arquivos

| Arquivo | O que é | Situação |
|---|---|---|
| [01_schema.sql](01_schema.sql) | Cria o banco inteiro (**v9**) + carga de perfis e permissões. **Só em banco novo/vazio** — não tem DROP e não migra dados. Fonte da verdade. | Em edição pelo dono |
| [02_seed_dev.sql](02_seed_dev.sql) | Dados **fictícios** para desenvolvimento (senhas `TROCAR_HASH`) | ⚠️ escrito para a v8 — refazer na etapa 1.3 ([B-03](../docs/backlog.md)) |
| [03_consultas_apoio.sql](03_consultas_apoio.sql) | Consultas de referência C1–C8 (permissões, faltas, folha de evolução, pendências, Drive, notificações) usadas pela API | ⚠️ nomes v8 — ajustar na etapa 1.3 ([B-02](../docs/backlog.md)) |
| [dicionario-de-dados.md](dicionario-de-dados.md) | Todas as tabelas, colunas e constraints, explicadas | ⚠️ descreve a v8 — etapa 1.2 ([B-01](../docs/backlog.md)) |
| [der.mmd](der.mmd) / [der.png](der.png) | Diagrama entidade-relacionamento (fonte Mermaid e imagem) | ⚠️ v8 — etapa 1.2 |
| `migrations/NNN_descricao.sql` | Uma mudança por arquivo, em ordem, depois da criação inicial. Números nunca reutilizados. | — |

O modelo v1 original (antes da entrevista de 28/10/2026) está em [docs/legado/reuniao/](../docs/legado/reuniao/) para comparação.

## Criar o banco (desenvolvimento)

Requer **MySQL 8.0.16+** (CHECK constraints ativos). Configurar utf8mb4, InnoDB e timezone no servidor.

```bash
mysql -u root -p < database/01_schema.sql        # banco vazio
mysql -u root -p < database/02_seed_dev.sql      # só em desenvolvimento (após a etapa 1.3)
```

Em servidor Linux, o MySQL diferencia maiúsculas nos nomes de tabela: use os nomes exatamente como no `01_schema.sql`.
Senhas do seed são marcadores; gere hashes reais com o script da etapa 2.6 antes de testar o login.

## Índice de migrações

| Nº | Arquivo | Título | Etapa | Status | Local | Produção |
|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — |
