# R-093 — Correção da migração 006 (erro 3823 na chave estrangeira)

| Campo | Valor |
|---|---|
| Data | 2026-11-18 |
| Fase / etapa | 12.15 (correção) |
| Branch / commit | desenvolvimento / commit `fix(etapa-12.15)` (ver git log) |
| Status | Concluído — aguardando o dono rodar a última instrução |

## Pedido
O dono executou a migração 006 e o MySQL recusou a última instrução:
`Error Code: 3823. Column 'id_pessoa_inativacao' cannot be used in a check constraint 'chk_anamneses_inativacao': needed in a foreign key constraint 'fk_anamneses_pessoas_inativacao' referential action.`

## Causa
O MySQL não aceita que uma coluna conferida por um CHECK pertença a uma chave estrangeira com ação em cascata (`ON UPDATE CASCADE`). A chave nova tinha `ON UPDATE CASCADE`.

As instruções anteriores do arquivo rodaram em ordem e já foram aplicadas:
- prontuário opcional;
- coluna do Instagram;
- as 3 colunas de inativação;
- as regras de situação, aprovação e inativação.

Só faltou a chave estrangeira.

## O que foi feito
- `database/migrations/PENDING/006_...sql`: a chave passou para `ON UPDATE RESTRICT`. É o mesmo padrão de `fk_anamneses_professores_aprovacao`, cuja coluna também é conferida por um CHECK.
- A migração continua em `PENDING/` até o dono confirmar.

## Ação necessária do dono
- [ ] Rodar só a instrução que faltou:
  ```sql
  ALTER TABLE ANAMNESES ADD CONSTRAINT fk_anamneses_pessoas_inativacao FOREIGN KEY (id_pessoa_inativacao) REFERENCES PESSOAS (id_pessoa) ON DELETE RESTRICT ON UPDATE RESTRICT;
  ```
- [ ] Conferir com as 3 consultas do fim do arquivo e avisar, para a 006 ir para `APPROVED/`.

## Verificação realizada
- Revisão do arquivo. Nada executado no banco.
