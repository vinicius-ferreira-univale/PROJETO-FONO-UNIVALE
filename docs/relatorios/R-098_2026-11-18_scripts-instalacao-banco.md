# R-098 — Scripts de instalação do zero: banco completo e dados de apresentação

| Campo | Valor |
|---|---|
| Data | 2026-11-18 |
| Fase / etapa | Apoio à apresentação e à instalação em outro computador |
| Branch / commit | desenvolvimento / commit `chore(banco)` (ver git log) |
| Status | Concluído — o dono executa |

## Pedido
"Preciso de um banco correto e completo: gerar um script atual do banco de dados, completo como está, e outro com os dados iniciais fictícios para a apresentação."

## O que foi feito
- **`database/gerar_instalacao.py` (novo):** junta os arquivos que já existem, na ordem certa, sem mudar nenhuma instrução.
- **`database/instalacao/01_banco_completo.sql`:**
  - `01_schema.sql`;
  - migrações **001 a 006** de `APPROVED/`, a 006 já com a correção da chave estrangeira (R-093);
  - é o mesmo banco que o dono tem hoje, montado do zero.
- **`database/instalacao/02_dados_apresentacao.sql`:**
  - `02_seed_dev.sql`, `04_senhas_dev.sql` (senha 123456), os exames de exemplo ligados às clínicas e `05_seed_demo.sql`;
  - tudo fictício.
- `database/README.md`: seção "Instalação do zero em outro computador".

## Ação necessária do dono (no computador do serviço)
- [ ] No MySQL 8.0.19 ou mais novo, abrir e executar `database/instalacao/01_banco_completo.sql` inteiro. Só onde o banco `clinica_fonoaudiologia` ainda não existe.
- [ ] Executar `database/instalacao/02_dados_apresentacao.sql` inteiro, de preferência na véspera ou no dia da apresentação.
- [ ] `backend/.env` com o usuário e a senha do MySQL daquela máquina.
- [ ] Entrar com `aline@exemplo.edu` (coordenação), senha `123456`.

## Verificação realizada
- Conferência das colunas de todos os INSERTs do arquivo de dados contra o banco completo: OK. Houve um alerta falso, na tabela EXAMES, por causa do formato do `CREATE TABLE`; conferido à mão.
- **Não** executado no banco: o agente não executa SQL (regra 1).
