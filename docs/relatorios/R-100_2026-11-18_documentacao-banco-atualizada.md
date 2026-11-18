# R-100 — Dicionário de dados, DER e documentos do banco atualizados para a versão atual

| Campo | Valor |
|---|---|
| Data | 2026-11-18 |
| Fase / etapa | Manutenção da documentação |
| Branch / commit | desenvolvimento / commit `docs(banco)` (ver git log) |
| Status | Concluído |

## Pedido
"Verifique se o dicionário de dados, o DER etc., os documentos que estão no projeto, foram atualizados conforme a nova versão. Verifique todos fazendo essa atualização; se mudar algo, faça commit novamente."

## O que estava desatualizado
- **`dicionario-de-dados.md` e `der.mmd`:** eram gerados só do `01_schema.sql`, que o agente não pode editar e que ficou no banco original. Faltavam:
  - as tabelas `EXAMES` e `CLINICAS_EXAMES` (003);
  - `PESSOAS.instagram` e o prontuário opcional (006);
  - as colunas e regras de inativação da anamnese (006).
- **Matriz de permissões em `m01-acesso-e-permissoes.md`:** mostrava só a carga inicial, sem as migrações 001, 002, 004 e 005.
- **PDF dos logins (R-099):** dizia que a secretaria "não abre documento clínico". Pelo banco, ela **lê** (`DOCUMENTO_LER`, todos os pacientes); só não escreve nem aprova.

## O que foi feito
- **`database/gerar_documentacao.py`:**
  - passa a ler o `01_schema.sql` **mais as migrações de `APPROVED/`**, aplicando em ordem `CREATE TABLE`, `ADD COLUMN … AFTER`, `MODIFY`, `DROP CHECK`, `ADD CONSTRAINT` (CHECK, UNIQUE, FK);
  - ignora o SQL de reversão, que fica comentado;
  - descrições novas: tabelas EXAMES e CLINICAS_EXAMES (grupo "Pacientes e atendimentos"), colunas novas e papel "quem inativou".
- **Gerados de novo:**
  - `dicionario-de-dados.md`: 32 tabelas, 57 FKs, 3 views;
  - `der.mmd`;
  - `instalacao/01_banco_completo.sql` e `instalacao/02_dados_apresentacao.sql` (sem mudança de conteúdo).
- **`docs/modulos/m01-acesso-e-permissoes.md`:** seção **"Matriz atual"** com cada permissão por perfil e a migração de origem.
- **`database/README.md`:**
  - o `01_schema.sql` é o banco **original**; o atual = schema + `APPROVED/` (já juntos em `instalacao/`);
  - geradores e pasta `instalacao/` na lista de arquivos.
- **`.claude/skills/nova-migracao/SKILL.md`:** depois de cada migração executada, rodar os dois geradores, sem esperar o `01_schema.sql` ser atualizado.
- **`docs/reuniao/2026-11-18_logins-apresentacao.pdf`:**
  - corrigida a linha da secretaria: consulta documentos clínicos, mas não escreve nem aprova;
  - alunos: também PTD e avisos.

## Ação necessária do dono
- [ ] Opcional: abrir `database/der.mmd` em mermaid.live para ver o diagrama atualizado.
- [ ] Usar o PDF corrigido na apresentação.

## Verificação realizada
- O gerador rodou sem colunas sem descrição.
- Conferidos no dicionário:
  - `instagram`, `cod_prontuario` aceitando vazio;
  - `motivo_inativacao` e as 3 regras de anamnese;
  - a FK `fk_anamneses_pessoas_inativacao` (ON UPDATE RESTRICT);
  - EXAMES e CLINICAS_EXAMES.
- PDF gerado de novo (1 página).
