# 09 — Registro de decisões (ADR)

Formato curto: contexto → decisão → consequências → alternativas descartadas.

## ADR-01 — Generalização PESSOAS com especialização disjunta
- **Contexto:** no modelo v1, `usuarios` duplicava nome e e-mail de professores e alunos; o paciente não se encaixava.
- **Decisão:** `pessoas` guarda os dados comuns e `tipo_pessoa`. Subtipos: professores, alunos, funcionarios, pacientes, responsaveis, cada um com FK composta `(id_pessoa, tipo_pessoa)`. Cada pessoa tem **uma única** categoria (resposta Q1 = b).
- **Consequências:** uma aluna que também é paciente tem dois cadastros; por isso o CPF é único por categoria. Os subtipos têm PK própria, o que preservou as FKs do modelo v1.
- **Descartadas:** especialização sobreposta (uma pessoa em várias categorias); manter `usuarios`.

## ADR-02 — Login nas tabelas de quem acessa o sistema
- **Decisão:** `email_login`, `senha_hash` e `ultimo_acesso` ficam em professores, alunos e funcionarios; a view `vw_logins` une os três.
- **Por quê:** paciente e responsável **não têm onde** guardar senha; a regra é garantida pela estrutura, sem trigger.
- **Descartadas:** senha em `pessoas` (o paciente "herdaria" a coluna); tabela de credenciais 1:1 (seria a `usuarios` de volta).

## ADR-03 — Equipe livre por atendimento, ligada por ID
- **Decisão:** `atendimentos_participantes` com aluno **ou** professor e tipo EXECUTOU/ACOMPANHOU/SUPERVISIONOU (Q6 = C); um SUPERVISIONOU por atendimento. Substitui `professores_atendimentos` e `matricula_atendimentos`.
- **Por quê:** vários alunos e professores participam de uma sessão; o relatório de extensionistas precisa de todos. A ligação é pelo ID, não pela matrícula: professor não tem matrícula e o grupo do aluno na data pode ser deduzido.
- **Descartadas:** TITULAR/SUBSTITUTO/OBSERVADOR (não cobria dois alunos executando juntos nem o professor; repetia o vínculo de responsável); marcar a substituição explicitamente (é deduzida).

## ADR-04 — Anamneses com esquema no front-end e respostas em JSON
- **Decisão:** uma tabela `anamneses` para os 4 formulários fixos; estrutura versionada no código; respostas em JSON; campos comuns em colunas.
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
- **Decisão:** `perfis`, `permissoes` e `perfis_permissoes` com escopo TODOS/VINCULADOS; COORDENADOR soma permissões ao professor. Sem linha = negado.
- **Consequências:** liberar ou retirar uma ação é uma linha no banco; ações novas exigem código. Regras estruturais (aprovador = professor) continuam fixas.
- **Descartadas:** permissões fixas no código; permissões individuais por pessoa (pode vir depois como exceção, se necessário).

## ADR-10 — "No máximo um" com coluna gerada + UNIQUE
- **Decisão:** um responsável atual por paciente, um grupo ativo por período e um professor responsável por atendimento usam coluna gerada (NULL quando não se aplica) + UNIQUE.
- **Por quê:** garante no banco, sem trigger. **Limitação do MySQL:** FKs das colunas base não podem ter ON UPDATE CASCADE (usam RESTRICT; PKs substitutas não mudam).

## ADR-11 — Mídias no Drive, upload direto e resumível
- **Decisão:** a API cria a pasta e abre a sessão de upload; o PWA envia o arquivo direto ao Drive.
- **Por quê:** os arquivos não passam pelo servidor do portal (pedido da reunião) e o envio pelo celular pode ser retomado.
