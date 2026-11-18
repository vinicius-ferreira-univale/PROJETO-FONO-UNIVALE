---
name: nova-migracao
description: Cria a proposta de uma mudança no banco de dados do projeto APP FONO como arquivo database/migrations/PENDING/NNN_descricao.sql com o cabeçalho padrão e atualiza o índice em database/README.md. Use sempre que o código precisar de tabela, coluna, índice ou dado novo no MySQL. Nunca executa SQL.
---

# Nova migração (proposta) — APP FONO

O banco é do dono (HARNESS.md, regra 1): **o agente só escreve a proposta; quem executa é o dono.** Nunca rode SQL,
cliente MySQL, script de carga ou migration.

## Passos
1. Descubra o próximo número: maior `NNN` entre `database/migrations/PENDING/` **e** `database/migrations/APPROVED/` + 1 (três dígitos; nunca reutilize número).
2. Confira o schema atual em `database/01_schema.sql` (só leitura) e o `database/dicionario-de-dados.md` para nomes exatos de tabelas/colunas, tipos e posição (`AFTER`).
3. Crie `database/migrations/PENDING/NNN_descricao_curta.sql` (snake_case, em português) começando **exatamente** com:

```sql
-- =============================================================================
-- Migração:      NNN_descricao_curta
-- Título:        <o que muda, em uma linha>
-- Etapa / ref.:  <etapa de docs/roadmap.md> / <relatório R-NNN desta etapa>
-- Proposta em:   AAAA-MM-DD
-- Status:        Proposta
-- Execução:      local: PENDENTE | produção: PENDENTE
-- Motivo:        <por que o código precisa disso; regra de negócio envolvida>
-- Reversão:      <SQL para desfazer, ou "não reversível" e por quê>
-- =============================================================================
```

4. Siga as boas práticas de nomes do banco (seção "Banco de dados" das convenções do HARNESS.md): tabela no plural e em MAIÚSCULAS,
   atributo no singular, PK simples `id_<tabela no singular>`, sem chave composta (associativa ganha PK própria + `UNIQUE`), FK com o nome da PK referenciada,
   palavras separadas por `_`.
   Depois do cabeçalho, o SQL: comentários curtos em português explicando o "porquê"; `ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
   COLLATE=utf8mb4_0900_ai_ci` em tabela nova (mesma collation do banco; outra causa "Illegal mix of collations"); chaves e índices nomeados (`idx_<tabela>_<coluna>`, `fk_<tabela>_<referência>`);
   domínio do negócio em português, espelho de sistema externo com os nomes da API dele. Dados iniciais opcionais vão num bloco separado e comentado como opcional.
5. Constraint nova (uk_/chk_) ou tabela nova ganha mensagem em `backend/src/shared/errosBanco.js`; confira com `npm run conferir:erros -w backend`.
6. Acrescente a linha no índice de `database/README.md`: `| NNN | [arquivo](migrations/PENDING/arquivo) | Título | Etapa | Proposta | Pendente | Pendente |`.
7. Cite a migração no relatório da etapa e avise o dono, em linguagem simples, o que ela faz e que precisa ser executada antes de testar.

## Quando o dono informar que executou
Mova o arquivo para `database/migrations/APPROVED/` com `git mv` (o histórico acompanha), atualize no arquivo `Status: Executada` e
`Execução: local AAAA-MM-DD HH:MM (quem) | produção: PENDENTE`, e a linha do índice (link para `migrations/APPROVED/...`).
Depois, gere de novo o dicionário, o DER e os scripts de instalação: `python database/gerar_documentacao.py` e `python database/gerar_instalacao.py` (os dois já aplicam as migrações de `APPROVED/`; não é preciso esperar o `01_schema.sql` ser atualizado).
Não altere o SQL de uma migração já executada — correção vira nova migração.
