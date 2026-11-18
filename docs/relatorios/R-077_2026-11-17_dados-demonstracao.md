# R-077 — Dados de demonstração (05_seed_demo.sql)

| Campo | Valor |
|---|---|
| Data | 2026-11-17 |
| Fase / etapa | — (apoio à apresentação; não é a carga real 11.3) |
| Branch / commit | desenvolvimento / commit `chore(demo)` (ver git log) |
| Status | Definido — aguardando o dono executar |

## Pedido
"Esse modelo seria SQL pra eu inserir? Se sim, podemos fazer pra acelerar a mostra do projeto."
Foi feito um SQL de **demonstração**, todo fictício, para apresentar o sistema com a cara do dia a dia. A carga real (11.3) continua esperando os dados da clínica.

## O que foi feito
**Banco (o dono executa)**
- `database/05_seed_demo.sql` (novo). Roda depois de `01`, `02` e `04`.
- **Pessoas:**
  - 1 professora (Beatriz) e 3 alunos (Larissa, Gabriel, Isabela), com senha `123456`;
  - 8 pacientes: 5 crianças com responsável e 3 adultos.
- **Aluno responsável** de cada paciente, com uma troca no histórico (Antônio).
- **28 atendimentos, com datas relativas ao dia em que o arquivo for executado:**
  - **2 últimas semanas:** realizados, uma falta justificada (atestado), faltas sem justificativa, um cancelado e um remarcado. A Sofia fica com 2 faltas sem justificativa, então o aviso aparece no próximo agendamento dela.
  - **Hoje e os próximos dias úteis:** agendados. Um já tem a equipe montada; outro tem aluno, mas ainda sem professor, e a tela avisa.
- **Evoluções em todos os status:** aprovadas, aguardando aprovação, rascunho e faltando (pendências no painel). Uma tem versão anterior no histórico.
- **PTD:** concluído, aprovado aguardando resultado, aguardando aprovação e rascunho.
- **PTG:** dois aprovados, um aguardando e um rascunho.
- **Também:** 3 modelos de texto novos, 2 pastas do Drive **simuladas** e 9 avisos no quadro.
- **Bloco comentado para remover tudo antes da carga real.** A professora e os alunos da demonstração são **inativados**, não apagados, porque a auditoria aponta para quem entrou no sistema e não deve ser apagada.
- `database/README.md`: o arquivo entrou na lista e nos comandos.

**Docs**
- `docs/roteiro-validacao.md`: menciona o arquivo como opcional.

## Decisões tomadas
- **Datas relativas a `CURDATE()`.** A agenda nunca fica "velha": é só executar na véspera ou no dia da apresentação.
- **Ids a partir de 101.** Não colidem com o seed, e a remoção fica simples.
- **Tudo numa transação.** Se algo falhar, nada fica pela metade.

## Ação necessária do dono
- [ ] Na véspera ou no dia da apresentação: `mysql -u root -p < database/05_seed_demo.sql`. No fim, aparece a contagem de atendimentos por situação.
- [ ] Se aparecer erro, me mandar a mensagem exata. O arquivo **não foi executado** por mim (regra 1).
- [ ] Antes da carga real, rodar o bloco de remoção do fim do arquivo.

## Verificação realizada
- **Conferência estática** (script local, sem banco): as 18 instruções INSERT têm todas as colunas existentes no `01_schema.sql` e o número certo de valores em cada linha. O mesmo script no `02_seed_dev.sql`, como controle, também não acusou erro.
- **Conferidos à mão contra o schema:** regras de aprovação (evolução, PTD, PTG); fases do PTD; falta só com `falta_justificada`; um professor responsável por atendimento; um aluno responsável atual por paciente; unicidades; todas as chaves estrangeiras apontando para registros do seed ou da própria demonstração.
- **Não executado** no MySQL.
