# Banco de dados

> O agente de IA **não executa nada no banco** (HARNESS.md, regra 1). Toda mudança de schema ou de dados depois da criação
> é proposta como **um arquivo de migração** em `migrations/`, revisada e executada **pelo dono**, que registra a execução
> no cabeçalho do arquivo e na tabela abaixo.

## Arquivos

| Arquivo | O que é |
|---|---|
| [01_schema.sql](01_schema.sql) | Cria o banco inteiro + catálogo de perfis e permissões. **Fonte da verdade.** Só em banco novo/vazio. |
| [02_seed_dev.sql](02_seed_dev.sql) | Dados **fictícios** para desenvolvimento (senhas `TROCAR_HASH`). |
| [04_senhas_dev.sql](04_senhas_dev.sql) | Senha de desenvolvimento **`Fono@2026`** para os 6 usuários do seed. Gerado por `npm run senha -w backend -- seed "<senha>"`. Só desenvolvimento. |
| [03_consultas_apoio.sql](03_consultas_apoio.sql) | Consultas de referência C1–C8 (permissões, faltas, folha de evolução, extensionistas, pendências, Drive, notificações) usadas pela API. |
| [dicionario-de-dados.md](dicionario-de-dados.md) | Todas as tabelas, colunas, chaves, regras e índices. **Gerado** a partir do schema. |
| [der.mmd](der.mmd) | Diagrama entidade-relacionamento (Mermaid). **Gerado** a partir do schema. |
| [gerar_documentacao.py](gerar_documentacao.py) | Gera o dicionário e o DER: `python database/gerar_documentacao.py` (só lê o schema). |
| `migrations/NNN_descricao.sql` | Uma mudança por arquivo, em ordem. Números nunca reutilizados. |

Para ver o DER como imagem: abrir o `der.mmd` em [mermaid.live](https://mermaid.live) (exporta PNG/SVG) ou no VS Code com uma extensão de Mermaid.

## Criar o banco (desenvolvimento)

Requer **MySQL 8.0.16+** (CHECK constraints ativos), InnoDB, utf8mb4 com collation `utf8mb4_0900_ai_ci` (padrão do MySQL 8;
o banco e a conexão precisam usar a mesma, senão comparações com variáveis dão `Illegal mix of collations`).

```bash
mysql -u root -p < database/01_schema.sql        # banco vazio
mysql -u root -p < database/02_seed_dev.sql      # só em desenvolvimento
mysql -u root -p < database/04_senhas_dev.sql    # só em desenvolvimento: senha Fono@2026 para todos
mysql -u root -p < database/03_consultas_apoio.sql   # opcional: confere as consultas
```

### Recriar o banco de desenvolvimento
O `01_schema.sql` não apaga nada. Se o banco já existe com uma estrutura diferente (erros como `Unknown column` no seed
ou `VW_... doesn't exist` nas consultas), apague **só o banco local de desenvolvimento** e rode tudo de novo:

```sql
DROP DATABASE IF EXISTS clinica_fonoaudiologia;   -- SÓ em desenvolvimento, nunca em produção
```

Conferir se a criação foi completa (deve dar 30 tabelas e 3 views):

```sql
SELECT table_type, COUNT(*) FROM information_schema.tables
 WHERE table_schema = 'clinica_fonoaudiologia' GROUP BY table_type;
```

No MySQL Workbench, se um script parar no meio, o **primeiro** erro do *Action Output* é a causa; os seguintes costumam ser consequência dele.

Em servidor Linux, o MySQL diferencia maiúsculas nos nomes de tabela: use os nomes exatamente como no `01_schema.sql`.
Usuários do seed (todos com a senha `Fono@2026` depois do `04_senhas_dev.sql`): `aline@exemplo.edu` (professora coordenadora), `marcos@exemplo.edu` (professor), `patrick@aluno.exemplo.edu`, `vinicius@aluno.exemplo.edu`, `miguel@aluno.exemplo.edu` (alunos), `joana@exemplo.edu` (secretária).

Primeiro usuário de um banco novo (sem seed): `npm run senha -w backend -- primeiro-usuario "Nome" email "senha"` imprime o SQL para o dono executar.

## Padrão de nomes
Tabelas no plural em MAIÚSCULAS, atributos no singular, PK simples `id_<tabela no singular>`, sem chaves compostas,
FK com o nome da PK referenciada, palavras separadas por `_`. Regras completas: [HARNESS.md](../HARNESS.md) → "Banco de dados".

## Índice de migrações

| Nº | Arquivo | Título | Etapa | Status | Local | Produção |
|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — |
