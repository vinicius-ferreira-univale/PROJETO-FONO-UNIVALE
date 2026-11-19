# Banco de dados

> O agente de IA **não executa nada no banco** (HARNESS.md, regra 1). Toda mudança de schema ou de dados depois da criação
> é proposta como **um arquivo de migração** em `migrations/PENDING/`, revisada e executada **pelo dono**. Depois de executada,
> o arquivo vai para `migrations/APPROVED/` e a execução fica registrada no cabeçalho e na tabela abaixo.

## Arquivos

| Arquivo | O que é |
|---|---|
| [01_schema.sql](01_schema.sql) | Banco **original** (antes das migrações) + catálogo de perfis e permissões. O banco atual = este arquivo + `migrations/APPROVED/`, já juntos em `instalacao/01_banco_completo.sql`. |
| [02_seed_dev.sql](02_seed_dev.sql) | Dados **fictícios** para desenvolvimento (senhas `TROCAR_HASH`). |
| [04_senhas_dev.sql](04_senhas_dev.sql) | Senha de desenvolvimento **`123456`** para os 6 usuários do seed. Gerado por `npm run senha -w backend -- seed "<senha>"`. Só desenvolvimento. |
| [05_seed_demo.sql](05_seed_demo.sql) | Dados de **demonstração** (fictícios) para apresentar o sistema: 8 pacientes, ~28 atendimentos com datas **relativas ao dia da execução**, evoluções em todos os status, PTD/PTG, avisos. Novos logins com senha `123456`. Tem bloco para remover. Só desenvolvimento/apresentação. |
| [03_consultas_apoio.sql](03_consultas_apoio.sql) | Consultas de referência C1–C8 (permissões, faltas, folha de evolução, extensionistas, pendências, Drive, notificações) usadas pela API. |
| [dicionario-de-dados.md](dicionario-de-dados.md) | Todas as tabelas, colunas, chaves, regras e índices. **Gerado** do schema + migrações executadas. |
| [der.mmd](der.mmd) | Diagrama entidade-relacionamento (Mermaid). **Gerado** do schema + migrações executadas. |
| [gerar_documentacao.py](gerar_documentacao.py) | Gera o dicionário e o DER: `python database/gerar_documentacao.py` (lê o schema e as migrações de `APPROVED/`; não acessa o banco). |
| [gerar_instalacao.py](gerar_instalacao.py) | Gera `instalacao/01_banco_completo.sql` e `instalacao/02_dados_apresentacao.sql`. |
| `instalacao/` | Instalação do zero em outro computador (ver a seção abaixo). **Gerados**, não editar. |
| `migrations/PENDING/` | **O que falta rodar.** Execute os arquivos em ordem de número e avise para mover. |
| `migrations/APPROVED/` | Migrações já executadas no banco de desenvolvimento (a coluna Produção do índice diz se já foram para produção). |

Para ver o DER como imagem: abrir o `der.mmd` em [mermaid.live](https://mermaid.live) (exporta PNG/SVG) ou no VS Code com uma extensão de Mermaid.

## Instalação do zero em outro computador (2 arquivos)
Para montar o banco **atual e completo** de uma vez, por exemplo no computador do serviço ou para uma apresentação:

1. `instalacao/01_banco_completo.sql`:
   - contém o `01_schema.sql` mais **todas** as migrações de `migrations/APPROVED/`, na ordem;
   - rodar só onde ainda não existe o banco `clinica_fonoaudiologia`.
2. `instalacao/02_dados_apresentacao.sql`:
   - dados **fictícios**: equipe, clínicas, exames, pacientes, agenda, faltas e evoluções;
   - logins com senha `123456`;
   - as datas da agenda são relativas ao dia em que ele roda.

Os dois são **gerados** por `python database/gerar_instalacao.py`. Não edite à mão: gere de novo sempre que uma migração for para `APPROVED/`.

## Criar o banco (desenvolvimento)

Requer **MySQL 8.0.16+** (CHECK constraints ativos), InnoDB, utf8mb4 com collation `utf8mb4_0900_ai_ci` (padrão do MySQL 8;
o banco e a conexão precisam usar a mesma, senão comparações com variáveis dão `Illegal mix of collations`).

```bash
mysql -u root -p < database/01_schema.sql        # banco vazio
mysql -u root -p < database/02_seed_dev.sql      # só em desenvolvimento
mysql -u root -p < database/04_senhas_dev.sql    # só em desenvolvimento: senha 123456 para todos
mysql -u root -p < database/03_consultas_apoio.sql   # opcional: confere as consultas
mysql -u root -p < database/05_seed_demo.sql      # opcional: dados de demonstração (rodar perto da apresentação)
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
Usuários do seed (todos com a senha `123456` depois do `04_senhas_dev.sql`): `aline@exemplo.edu` (professora coordenadora), `marcos@exemplo.edu` (professor), `patrick@aluno.exemplo.edu`, `vinicius@aluno.exemplo.edu`, `miguel@aluno.exemplo.edu` (alunos), `joana@exemplo.edu` (secretária).

Primeiro usuário de um banco novo (sem seed): `npm run senha -w backend -- primeiro-usuario "Nome" email "senha"` imprime o SQL para o dono executar.

## Padrão de nomes
Tabelas no plural em MAIÚSCULAS, atributos no singular, PK simples `id_<tabela no singular>`, sem chaves compostas,
FK com o nome da PK referenciada, palavras separadas por `_`. Regras completas: [HARNESS.md](../HARNESS.md) → "Banco de dados".

## Migrações

Uma mudança por arquivo, `NNN_descricao.sql`, com número sequencial **único entre as duas pastas** (nunca reutilizado).

1. O agente cria a proposta em `migrations/PENDING/` e avisa.
2. O dono revisa e executa no banco local, **em ordem de número**.
3. O dono avisa "executei a NNN"; o arquivo é movido para `migrations/APPROVED/` (`git mv`), com cabeçalho e índice atualizados.
4. No deploy, rodar em produção as que estão com Produção = Pendente, em ordem.

Para saber o que falta rodar: **abrir `migrations/PENDING/`**. Pasta vazia = banco local em dia.

## Índice de migrações

| Nº | Arquivo | Título | Etapa | Status | Local | Produção |
|---|---|---|---|---|---|---|
| 001 | [001_permissoes_cadastros_avisos.sql](migrations/APPROVED/001_permissoes_cadastros_avisos.sql) | Códigos de permissão: equipe, acadêmico, clínicas, situação do paciente, aviso manual | 1.3 | Executada | 2026-11-16 | Pendente |
| 002 | [002_permissoes_secretaria_alunos.sql](migrations/APPROVED/002_permissoes_secretaria_alunos.sql) | Secretária cadastra equipe e clínicas; alunos publicam aviso (P19) | 1.3 | Executada | 2026-11-18 | Pendente |
| 003 | [003_exames_clinicas.sql](migrations/APPROVED/003_exames_clinicas.sql) | Exames (catálogo) vinculados às clínicas (N:N) | 12.8 | Executada | 2026-11-18 | Pendente |
| 004 | [004_permissao_equipe_ver.sql](migrations/APPROVED/004_permissao_equipe_ver.sql) | Consultar a equipe sem alterar (professores e secretaria) | 12.9 | Executada | 2026-11-18 | Pendente |
| 005 | [005_crud_cadastros_professor_secretaria.sql](migrations/APPROVED/005_crud_cadastros_professor_secretaria.sql) | Professores/coordenação e secretaria fazem o CRUD dos cadastros | 12.13 | Executada | 2026-11-18 | Pendente |
| 006 | [006_prontuario_opcional_instagram_anamnese_inativa.sql](migrations/APPROVED/006_prontuario_opcional_instagram_anamnese_inativa.sql) | Prontuário opcional, Instagram da pessoa, anamnese inativada (com motivo) | 12.15 | Executada | 2026-11-18 | Pendente |
| 007 | [007_ra_aluno_opcional.sql](migrations/APPROVED/007_ra_aluno_opcional.sql) | RA do aluno deixa de ser obrigatório | 13.9 | Executada | 2026-11-19 | Pendente |
| 008 | [008_professor_agenda_e_falta.sql](migrations/APPROVED/008_professor_agenda_e_falta.sql) | Professores agendam e registram falta (decisão do dono, P1) | 13.9 | Executada | 2026-11-19 | Pendente |
| 009 | [009_perfil_tecnico_configuracoes_cifradas.sql](migrations/APPROVED/009_perfil_tecnico_configuracoes_cifradas.sql) | Perfil TECNICO (PESSOAS_PERFIS), permissão SISTEMA_TECNICO e CONFIGURACOES.valor TEXT (credenciais cifradas) | 13.14 | Executada | 2026-11-19 | Pendente |
