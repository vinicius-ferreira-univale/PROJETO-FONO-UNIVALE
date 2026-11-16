# Decisões registradas

> Decisões de produto, arquitetura e regra de negócio, em ordem cronológica. Nova decisão = nova linha (não reescrever as antigas;
> se uma decisão substituir outra, dizer qual). Decisões estruturais maiores ganham um ADR detalhado abaixo da tabela.
> Índice geral: [SPEC.md](SPEC.md). Histórico: [relatorios/](relatorios/README.md).

| Data | Decisão | Ref. |
|---|---|---|
| 2026-11-12 | Generalização `PESSOAS` com especialização disjunta (uma categoria por pessoa) | ADR-01 |
| 2026-11-12 | Login só nas tabelas de quem acessa o sistema; view `VW_LOGINS` | ADR-02 |
| 2026-11-12 | Equipe livre por atendimento (EXECUTOU/ACOMPANHOU/SUPERVISIONOU), ligada por ID | ADR-03 |
| 2026-11-12 | Anamneses: esquema versionado no código, respostas em JSON | ADR-04 |
| 2026-11-12 | Clínica = "exame"; sem tabelas de exames | ADR-05 |
| 2026-11-12 | Fluxo único de aprovação para documentos clínicos | ADR-06 |
| 2026-11-12 | PTD não bloqueia o atendimento | ADR-07 |
| 2026-11-12 | Faltas: o sistema mostra, a clínica decide | ADR-08 |
| 2026-11-12 | Permissões configuráveis por perfil (RBAC) com escopo TODOS/VINCULADOS | ADR-09 |
| 2026-11-12 | "No máximo um" com coluna gerada + UNIQUE | ADR-10 |
| 2026-11-12 | Mídias no Drive, upload direto e resumível | ADR-11 |
| 2026-11-12 | Carga inicial de permissões definida com a clínica (itens não confirmados ficam negados) | [m01](modulos/m01-acesso-e-permissoes.md) |
| 2026-11-16 | Stack padrão Ser Chic: Node + Express (routes→controller→service→repository), mysql2 sem ORM, Zod, React + Vite + Tailwind + TanStack Query, PWA. Substitui o "NestJS ou Express — a definir" | R-001 |
| 2026-11-16 | Harness adotado: agente não altera banco (migrações propostas, dono executa); uma etapa por prompt com validação; relatório a cada prompt; commit por etapa sem push na branch `desenvolvimento` | R-001 |
| 2026-11-16 | Segurança e deploy adiados para a fase pré-deploy (não bloqueiam o desenvolvimento) | R-001 |
| 2026-11-16 | Escrita no Google Drive só com a trava `DRIVE_ESCRITA_HABILITADA` ligada pelo dono | R-001 |
| 2026-11-16 | Documentação 00–11 do chat redistribuída (SPEC, módulos, decisões, pendências, dicionário) e originais removidos (ficam no 1º commit do git); kit do harness removido do projeto | R-001 |
| 2026-11-16 | Fonte da verdade do banco = `database/01_schema.sql` **v9** (em edição pelo dono); dicionário, DER, seed e consultas ainda em v8 até a etapa 1.2/1.3 | R-001 |
| 2026-11-16 | Ordem ajustada: cadastro de clínicas antes da agenda e modelos de texto antes da evolução (antes ficavam no fim, em M13) | R-001 |
| 2026-11-16 | **Proposta** (validar na 7.7): esquemas das anamneses num pacote compartilhado lido pelo front (render) e pelo back (validação) | R-001 |
| 2026-11-16 | Modelo v9 refeito com as boas práticas de nomes do dono: tabelas no plural, atributos no singular, PK simples `id_<tabela no singular>`, sem chaves compostas, palavras separadas por `_`. Regras completas no HARNESS ("Banco de dados"). Divergências que restam: B-14 a B-17 | R-002 |

---

## ADR-01 — Generalização PESSOAS com especialização disjunta
- **Contexto:** no modelo v1, `usuarios` duplicava nome e e-mail de professores e alunos; o paciente não se encaixava.
- **Decisão:** `PESSOAS` guarda os dados comuns e `tipo_pessoa`. Subtipos: professores, alunos, funcionarios, pacientes, responsaveis, cada um com FK composta `(id_pessoa, tipo_pessoa)`. Cada pessoa tem **uma única** categoria (resposta Q1 = b).
- **Consequências:** uma aluna que também é paciente tem dois cadastros; por isso o CPF é único por categoria. Os subtipos têm PK própria, o que preservou as FKs do modelo v1.
- **Descartadas:** especialização sobreposta (uma pessoa em várias categorias); manter `usuarios`.

## ADR-02 — Login nas tabelas de quem acessa o sistema
- **Decisão:** `email_login`, `senha_hash` e `ultimo_acesso` ficam em professores, alunos e funcionarios; a view `VW_LOGINS` une os três.
- **Por quê:** paciente e responsável **não têm onde** guardar senha; a regra é garantida pela estrutura, sem trigger.
- **Descartadas:** senha em `PESSOAS` (o paciente "herdaria" a coluna); tabela de credenciais 1:1 (seria a `usuarios` de volta).

## ADR-03 — Equipe livre por atendimento, ligada por ID
- **Decisão:** `ATENDIMENTOS_PARTICIPANTES` com aluno **ou** professor e tipo EXECUTOU/ACOMPANHOU/SUPERVISIONOU (Q6 = C); um SUPERVISIONOU por atendimento. Substitui `professores_atendimentos` e `matricula_atendimentos` do v1.
- **Por quê:** vários alunos e professores participam de uma sessão; o relatório de extensionistas precisa de todos. A ligação é pelo ID, não pela matrícula: professor não tem matrícula e o grupo do aluno na data pode ser deduzido.
- **Descartadas:** TITULAR/SUBSTITUTO/OBSERVADOR (não cobria dois alunos executando juntos nem o professor); marcar a substituição explicitamente (é deduzida).

## ADR-04 — Anamneses com esquema no código e respostas em JSON
- **Decisão:** uma tabela `ANAMNESES` para os 4 formulários fixos; estrutura versionada no código; respostas em JSON; campos comuns em colunas.
- **Por quê:** os formulários têm de 30 a mais de 200 itens; uma coluna por pergunta geraria tabelas enormes e qualquer ajuste exigiria migração.
- **Consequências:** a API valida o JSON contra o esquema; relatórios sobre perguntas específicas usam `JSON_EXTRACT` ou colunas geradas.
- **Descartadas:** uma tabela por formulário com coluna por pergunta; criador de formulários dinâmico (a clínica não quer na v1).

## ADR-05 — Clínica = "exame"
- **Decisão:** o que a clínica chama de exame é a própria clínica (Voz, Linguagem…). As tabelas `exames`, `clinicas_exames` e `atendimentos_exames` saíram; um atendimento tem N clínicas.
- **Confirmado:** não há procedimentos internos às clínicas que precisem de registro próprio. Exames externos ficam na anamnese.

## ADR-06 — Fluxo único de aprovação para documentos clínicos
- **Decisão:** evolução, PTD, PTG e anamnese seguem RASCUNHO → AGUARDANDO_APROVACAO → APROVADO (PTD com CONCLUIDO), com as mesmas colunas de controle. O banco exige que o aprovador seja professor.
- **Por quê:** regra da clínica: aluno preenche, professor preenche, altera e aprova.

## ADR-07 — PTD não bloqueia o atendimento
- **Decisão:** o atendimento acontece mesmo sem PTD aprovado; o PTD aparece como pendente e pode ser completado depois (Q11).

## ADR-08 — Faltas: o sistema mostra, a clínica decide
- **Decisão:** sem desligamento automático; o limite de 3 faltas não justificadas por semestre é regra interna com exceções. O sistema destaca a contagem e registra o desligamento manual no histórico do paciente (Q12).

## ADR-09 — Permissões configuráveis por perfil (RBAC)
- **Decisão:** `PERFIS`, `PERMISSOES` e `PERFIS_PERMISSOES` com escopo TODOS/VINCULADOS; COORDENADOR soma permissões ao professor. Sem linha = negado.
- **Consequências:** liberar ou retirar uma ação é uma linha no banco; ações novas exigem código. Regras estruturais (aprovador = professor) continuam fixas.
- **Descartadas:** permissões fixas no código; permissões individuais por pessoa (pode vir depois como exceção).

## ADR-10 — "No máximo um" com coluna gerada + UNIQUE
- **Decisão:** um responsável atual por paciente, um grupo ativo por período e um professor responsável por atendimento usam coluna gerada (NULL quando não se aplica) + UNIQUE.
- **Por quê:** garante no banco, sem trigger. **Limitação do MySQL:** FKs das colunas base não podem ter ON UPDATE CASCADE (usam RESTRICT; PKs substitutas não mudam).

## ADR-11 — Mídias no Drive, upload direto e resumível
- **Decisão:** a API cria a pasta e abre a sessão de upload; o PWA envia o arquivo direto ao Drive.
- **Por quê:** os arquivos não passam pelo servidor do portal (pedido da reunião) e o envio pelo celular pode ser retomado.
