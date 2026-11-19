# Decisões registradas

> Decisões de produto, arquitetura e regra de negócio, em ordem cronológica. Nova decisão = nova linha (não reescrever as antigas;
> se uma decisão substituir outra, dizer qual). Decisões estruturais maiores ganham um ADR detalhado abaixo da tabela.
> Índice geral: [SPEC.md](SPEC.md). Histórico: [relatorios/](relatorios/README.md).

| Data | Decisão | Ref. |
|---|---|---|
| 2026-11-12 | Generalização `PESSOAS` com especialização disjunta (uma categoria por pessoa) | ADR-01 |
| 2026-11-12 | Login só nas tabelas de quem acessa o sistema; view `VW_LOGINS` | ADR-02 |
| 2026-11-12 | Equipe livre por atendimento (EXECUTOU/ACOMPANHOU/SUPERVISIONOU), ligada por ID | ADR-03 |
| 2026-11-12 | Anamneses: esquema versionado no código, resposta em JSON | ADR-04 |
| 2026-11-12 | Clínica = "exame"; sem tabelas de exames | ADR-05 |
| 2026-11-12 | Fluxo único de aprovação para documentos clínicos | ADR-06 |
| 2026-11-12 | PTD não bloqueia o atendimento | ADR-07 |
| 2026-11-12 | Faltas: o sistema mostra, a clínica decide | ADR-08 |
| 2026-11-12 | Permissões configuráveis por perfil (RBAC) com escopo TODOS/VINCULADOS | ADR-09 |
| 2026-11-12 | "No máximo um" com coluna gerada + UNIQUE | ADR-10 |
| 2026-11-12 | Mídias no Drive, upload direto e resumível | ADR-11 |
| 2026-11-12 | Carga inicial de permissões definida com a clínica (itens não confirmados ficam negados) | [m01](modulos/m01-acesso-e-permissoes.md) |
| 2026-11-16 | Stack padrão Ser Chic: Node + Express (routes→controller→service→repository), mysql2 sem ORM, Zod, React + Vite + Tailwind + TanStack Query, PWA | R-001 |
| 2026-11-16 | Harness adotado: agente não altera banco (migrações propostas, dono executa); uma etapa por prompt com validação; relatório a cada prompt; commit por etapa sem push na branch `desenvolvimento` | R-001 |
| 2026-11-16 | Segurança e deploy adiados para a fase pré-deploy (não bloqueiam o desenvolvimento) | R-001 |
| 2026-11-16 | Escrita no Google Drive só com a trava `DRIVE_ESCRITA_HABILITADA` ligada pelo dono | R-001 |
| 2026-11-16 | Fonte da verdade do banco = `database/01_schema.sql`; dicionário de dados e DER são gerados a partir dele | R-003 |
| 2026-11-16 | Cadastro de clínicas antes da agenda e modelos de texto antes da evolução (agenda e evolução dependem deles) | R-001 |
| 2026-11-16 | Esquemas das anamneses em `formularios/` (JSON na raiz), lidos pelo front (tela) e pelo back (validação) — substitui a proposta de pacote | R-001, R-037 |
| 2026-11-16 | Padrão de nomes do banco: tabelas no plural, atributos no singular, PK simples `id_<tabela no singular>`, **sem chaves compostas**, FK com o nome da PK, palavras separadas por `_` (HARNESS, "Banco de dados") | R-002, R-003 |
| 2026-11-16 | Sem chaves compostas ⇒ RN01 (subtipo bate com `tipo_pessoa`) e RN43 (pasta/anamnese do mesmo paciente do atendimento) passam a ser garantidas pela API | R-003 |
| 2026-11-16 | Execução contínua autorizada pelo dono (noite de 16/11): etapas seguidas sem validação entre elas, cada uma com relatório e commit; puladas as que dependem de decisão; sem SQL e sem push | R-009 |
| 2026-11-16 | Express 5: erros de `async` vão direto ao `errorHandler` (sem `wrapAll`); valores validados em `req.validado` | R-009 |
| 2026-11-16 | Sessão: token de acesso só em memória + token de renovação em cookie httpOnly (nada de token no localStorage) | R-016 |
| 2026-11-16 | Tailwind 3.4 (config em `tailwind.config.js`, como no HARNESS) e React Router 7 (o 8 exige Node ≥ 22.22) | R-013 |
| 2026-11-16 | Evolução pode ser escrita em qualquer situação do atendimento; a P6 (REMARCADO exige evolução?) só afeta o painel de pendências (C6c) | R-032 |

---

## ADR-01 — Generalização PESSOAS com especialização disjunta
- **Contexto:** professores, alunos, funcionários, pacientes e responsáveis compartilham nome, CPF e contato; só alguns fazem login.
- **Decisão:** `PESSOAS` guarda os dados comuns e `tipo_pessoa`. Subtipos: professores, alunos, funcionarios, pacientes, responsaveis, cada um com PK própria e FK `id_pessoa` (único no subtipo). Cada pessoa tem **uma única** categoria (resposta Q1 = b); a API garante que o subtipo bate com `tipo_pessoa`.
- **Consequências:** uma aluna que também é paciente tem dois cadastros; por isso o CPF é único por categoria.
- **Descartadas:** especialização sobreposta (uma pessoa em várias categorias); uma tabela única de usuários.

## ADR-02 — Login nas tabelas de quem acessa o sistema
- **Decisão:** `email_login`, `senha_hash` e `ultimo_acesso` ficam em professores, alunos e funcionarios; a view `VW_LOGINS` une os três.
- **Por quê:** paciente e responsável **não têm onde** guardar senha; a regra é garantida pela estrutura, sem trigger.
- **Descartadas:** senha em `PESSOAS` (o paciente "herdaria" a coluna); tabela de credenciais 1:1 (duplicaria os subtipos).

## ADR-03 — Equipe livre por atendimento, ligada por ID
- **Decisão:** `ATENDIMENTOS_PARTICIPANTES` com aluno **ou** professor e tipo EXECUTOU/ACOMPANHOU/SUPERVISIONOU (Q6 = C); um SUPERVISIONOU por atendimento.
- **Por quê:** vários alunos e professores participam de uma sessão; o relatório de extensionistas precisa de todos. A ligação é pelo ID, não pela matrícula: professor não tem matrícula e o grupo do aluno na data pode ser deduzido.
- **Descartadas:** TITULAR/SUBSTITUTO/OBSERVADOR (não cobria dois alunos executando juntos nem o professor); marcar a substituição explicitamente (é deduzida).

## ADR-04 — Anamneses com esquema no código e resposta em JSON
- **Decisão:** uma tabela `ANAMNESES` para os 4 formulários fixos; estrutura versionada no código; resposta em JSON; campos comuns em colunas.
- **Por quê:** os formulários têm de 30 a mais de 200 itens; uma coluna por pergunta geraria tabelas enormes e qualquer ajuste exigiria migração.
- **Consequências:** a API valida o JSON contra o esquema; relatórios sobre perguntas específicas usam `JSON_EXTRACT` ou colunas geradas.
- **Descartadas:** uma tabela por formulário com coluna por pergunta; criador de formulários dinâmico (a clínica não quer na v1).

## ADR-05 — Clínica = "exame"
- **Decisão:** o que a clínica chama de exame é a própria clínica (Voz, Linguagem…). Não há tabela de exames; um atendimento tem N clínicas (`ATENDIMENTOS_CLINICAS`).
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

## ADR-12 — Impressões pelo navegador
- **Decisão:** as folhas oficiais (evolução, PTD, PTG, anamneses) são páginas do próprio PWA em `/imprimir/*`, no layout dos modelos, e saem por "Imprimir" do navegador (ou "Salvar como PDF"). Não há geração de PDF no servidor.
- **Por quê:** nenhum dado clínico sai do sistema para um serviço de PDF, funciona no celular e no computador e não pede biblioteca nova. Os logos são arquivos que o dono coloca em `frontend/public/impressao/`.

## ADR-13 — Quem recebe as permissões novas (P19)
- **Decisão:** coordenação: equipe, acadêmico e clínicas (migração 001); professores: situação do paciente e aviso manual (001).
  Resposta do dono à P19: a **secretária** também cadastra a equipe e as clínicas, e os **alunos** também publicam aviso (migração 002).
- **Por quê:** a secretaria faz o cadastro no dia a dia; aviso de aluno serve para recados da turma. Acadêmico e situação do paciente seguem só com coordenação/professores.

## ADR-14 — Regras da equipe garantidas pela API (P11, P14)
- **Decisão:** o e-mail de login é único **entre** professores, alunos e funcionários (RN04): a API confere em `VW_LOGINS` e recusa com 409.
  Pessoa e subtipo (`PESSOAS` + `PROFESSORES`/`ALUNOS`/`FUNCIONARIOS`) são gravados na mesma transação, com o `tipo_pessoa` do subtipo (RN01). Sem trigger.
- **Por quê:** o login procura o e-mail nas três categorias; e-mail repetido deixaria o login ambíguo. A transação já garante a consistência sem lógica escondida no banco.
  Se a clínica preferir garantia no banco, vira migração (tabela de logins única) sem mudar a tela.

## ADR-15 — A tela de permissões nunca deixa o sistema sem administrador (8.12)
- **Decisão:** retirar `PERMISSAO_GERENCIAR` de um perfil é recusado quando (a) quem está mexendo perderia o próprio acesso à tela,
  ou (b) nenhuma pessoa ativa ficaria com essa permissão. A conferência é feita na mesma transação, depois da mudança: se recusar, nada é gravado.
  Quem administra continua provisório (coordenação) até a resposta da [P4](pendencias.md); mudar isso é dar a permissão a outro perfil pela própria tela.
- **Por quê:** sem essa trava, um clique errado deixaria a clínica sem ninguém capaz de corrigir as permissões, e só um SQL do dono resolveria.

## ADR-16 — Listagem que mostra conteúdo clínico também grava VIEW (11.2a)
- **Decisão:** a regra "listagem não grava VIEW" passa a valer só para listas que **identificam** (nome, data, situação).
  Lista que **mostra conteúdo clínico** grava VIEW de cada item mostrado, como a folha de evolução já fazia.
  Isso inclui a queixa principal nas anamneses da ficha e a justificativa no relatório de faltas de um paciente.
  Abrir um atendimento e a ficha do responsável também gravam VIEW.
- **Por quê:** quem vê a queixa principal ou a justificativa de uma falta viu um dado de saúde. Sem o registro, a auditoria não provaria esse acesso (LGPD).
  A alternativa, tirar esses campos das listas, pioraria o dia a dia sem ganho real.

## ADR-17 — Cliente do Drive sem biblioteca, com os dois jeitos de acesso (8.2)
- **Decisão:** o cliente fala com a API REST do Drive v3 usando `fetch`, sem o pacote `googleapis`.
  O acesso funciona por **conta de serviço** (Drive compartilhado) ou por **OAuth** (conta da clínica), escolhido por `GOOGLE_AUTH_MODO`, porque a P8 ainda está aberta.
  O nome da pasta segue a recomendação do M10: `001_20261112_maria-da-silva`. O hífen no lugar do espaço deixa o nome legível sem confundir com o `_`, que separa as partes. Fica sujeito à P5.
  A pasta é criada para atendimento **agendado, realizado ou faltou** (atestado, P7).
- **Por quê:** são só duas chamadas (token e criar pasta/sessão de upload); a biblioteca oficial é grande e não acrescenta segurança aqui.
  Deixar os dois modos prontos evita esperar a resposta da TI para seguir.

## ADR-18 — Visual moderno: cabeçalho de fora a fora e janela modal no centro (Fase 12)
- **Decisão (pedido do dono):**
  - cabeçalho fixo de fora a fora: marca à esquerda; avisos (com contador), tema e menu do usuário (avatar com iniciais, nome, perfil, Minha conta, Sair) à direita;
  - o menu lateral fica só com a navegação;
  - a janela modal abre **no centro também no celular** (antes subia de baixo), com fundo escurecido e desfocado (efeito lightbox);
  - cartões, tabelas, botões e campos com cantos mais arredondados e sombras suaves (tokens `shadow-cartao`, `shadow-elevado`, `shadow-flutuante` no `tailwind.config.js`).
- **Por quê:** visual mais atual e elegante, e os controles da conta onde as pessoas costumam procurar. Continua só com Tailwind e tema por variáveis.
- **Fonte:** a pilha usa a Inter, se estiver instalada; senão, a fonte do sistema (Segoe UI, San Francisco, Roboto). A instalação local da Inter (`@fontsource-variable/inter`) ficou para o dono decidir.

## ADR-19 — Nas listas, "excluir" é inativar (12.2)
- **Decisão (resposta do dono em 17/11):** a lixeira das listas **inativa** o cadastro, com janela de confirmação; a seta circular reativa.
  O cadastro some das listas de escolha (agendar, matricular, botões da evolução, login), mas o histórico continua.
  - Clínicas, modelos de texto e grupos: situação `INATIVO`.
  - Equipe: acesso `INATIVO` (ninguém inativa o próprio acesso; a API também recusa).
  - **Paciente e períodos não têm lixeira:** o paciente sai pela situação na ficha (alta, desligamento, arquivamento) e o período, pela situação na edição (encerrado, cancelado).
  - **Documento clínico nunca é apagado** (regra do HARNESS).
- **Por quê:** apagar quebraria o histórico clínico e a auditoria exigida pela LGPD, e o banco recusaria na maioria dos casos (chaves estrangeiras). Não precisou de mudança no banco nem na API.

## ADR-20 — Exames dentro das clínicas (12.8, migração 003)
- **Decisão (dono, 17/11):**
  - os exames passam a ser cadastrados (tabela `EXAMES`) e **vinculados às clínicas** (`CLINICAS_EXAMES`, N:N: um exame pode servir a mais de uma clínica);
  - **onde fica cada coisa:** o vínculo é feito no cadastro da clínica (marcar os exames oferecidos); o catálogo fica em **Cadastros → Exames**;
  - **exame não é apagado:** a lixeira inativa (ADR-19). O vínculo pode ser desfeito, porque é configuração;
  - **permissão:** a mesma `CLINICA_GERENCIAR`, sem código novo;
  - **ainda não liga** exame ao atendimento nem guarda laudo: depende da clínica (P20). Arquivo de laudo, se vier, vai para a pasta do Drive do atendimento (M10).
- **Por quê:** o protótipo apresentado separa clínica e exame, e a clínica oferece mais de um exame por área. Isso substitui a leitura antiga de "clínica = exame" (ADR-05).
- **Antes da migração:** a tela de Clínicas continua funcionando, e a de Exames mostra o aviso "falta executar uma atualização do banco" (erro 1146 traduzido no `errosBanco`).

## ADR-21 — Menu no estilo do protótipo e cor da marca (12.3)
- **Decisão (dono: "pode prosseguir" sobre a análise do protótipo):**
  - **menu lateral escuro e recolhível**, com grupos: Principal, Gestão clínica, Gestão acadêmica, Administração;
  - **atalhos diretos** Alunos, Professores e Secretaria (a tela Equipe já filtrada) e Matrículas, Grupos e Períodos (abas do Acadêmico). Continua **um único cadastro de pessoas**: os atalhos são filtros, não telas duplicadas;
  - **trilha** "Grupo › Tela" no cabeçalho;
  - **cor principal = azul da marca** das impressões oficiais (`#2f4f9a`).
- **O cabeçalho continua de fora a fora** (pedido da 12.1): a marca fica sobre o mesmo fundo escuro do menu, o que dá o visual do protótipo sem desfazer o pedido anterior.
- **Por quê:** aproxima o sistema do protótipo aprovado e faz o sistema combinar com o papel impresso, sem criar telas repetidas.

## ADR-22 — Equipe visível para todos, exceto alunos; professor só consulta (12.9, migração 004)
- **Decisão (dono, 18/11):** os itens **Alunos, Professores, Secretaria e Toda a equipe** aparecem para todos os perfis, **menos o aluno**.
  - Quem não gerencia **só consulta** (listas e ficha), pela permissão nova `EQUIPE_VER`, dada a PROFESSOR e FUNCIONARIO (a coordenação herda pelo perfil professor).
  - Cadastrar, editar, inativar, bloquear e redefinir senha continuam com `USUARIO_GERENCIAR` (coordenação e, com a 002, secretaria). A tela esconde os botões, e a API recusa.
  - O ajuste fino fica na tela de **Permissões**.
- **Por quê:** o professor precisa achar alunos e colegas (RA, grupo, contato) no dia a dia. Dar a ele o poder de alterar cadastros e senhas de outras pessoas seria arriscado.

## ADR-23 — Menu lateral escuro de altura inteira (12.10; substitui o "cabeçalho de fora a fora" da ADR-18/21)
- **Decisão (dono, 18/11, com print do protótipo):** no computador, o **menu escuro ocupa a lateral inteira**, de cima a baixo, e delimita visualmente o seu espaço.
  - **No menu:** a marca no topo, os grupos e "Recolher menu" no rodapé.
  - **No cabeçalho:** fica **só sobre o conteúdo**, com a trilha à esquerda e avisos, tema e usuário à direita.
  - **No celular:** nada muda (cabeçalho com a marca e barra inferior).
- **Por quê:** a marca sobre o menu escuro dentro de um cabeçalho de fora a fora ficou visualmente confusa. O protótipo separa melhor menu e conteúdo.

## ADR-24 — Padrão visual do protótipo: paleta Tailwind, etiquetas e gráficos (12.11; substitui a cor da marca da ADR-21)
- **Decisão (dono, 18/11, com print):**
  - **Paleta:** a do protótipo, que é a paleta padrão do Tailwind: primária `blue-600`, menu `slate-800`, fundo `slate-100`, bordas `slate-200`. Situações nos tons 600: realizado verde, agendado azul, cancelado vermelho, faltou laranja, remarcado **roxo** (token novo `destaque`).
  - **Componentes:** cartões `rounded-xl` com sombra leve; etiquetas em MAIÚSCULAS compactas.
  - **Dashboard:** **barras agrupadas** por mês com faixa cinza e dica no mês, e **rosca** da situação com legenda e números.
- **Análise do print:** Tailwind (paleta padrão) + ícones **lucide** + gráficos **Recharts** (a dica "Realizados : 22" com faixa cinza é a padrão do Recharts). **Não há sinais de shadcn/ui**.
- **Como reproduzimos:** com tokens do tema, Tailwind e SVG, sem instalar Recharts, shadcn nem lucide. O HARNESS proíbe bibliotecas de UI, a instalação de pacotes está bloqueada neste ambiente, e o resultado visual é o mesmo.
- **Gráfico de rosca:** a orientação de visualização prefere barras, mas o dono pediu os tipos do protótipo. A rosca leva a legenda com nome e número, então a cor nunca aparece sozinha.

## ADR-25 — Professor, secretaria e coordenação fazem o CRUD dos cadastros (12.13, migração 005; substitui a "consulta só" da ADR-22)
- **Decisão (dono, 18/11):** "professor, secretaria, coordenador e admin devem poder realizar o CRUD para cadastro no sistema".
  - **PROFESSOR** (e a coordenação, que soma o perfil): pacientes, responsáveis, equipe, clínicas e exames, acadêmico.
  - **Secretaria:** também o acadêmico (os demais ela já tinha).
  - Não existe perfil "admin": a coordenação faz esse papel.
  - **Aluno:** continua sem cadastros.
- **Não muda:** "excluir" continua inativando (ADR-19); paciente e documento clínico nunca são apagados; **agendar e registrar falta** esperam a P1 da clínica.
- **Por quê:** nos testes, nenhum perfil conseguia cadastrar pacientes (nem a coordenação), e o professor só consultava a equipe. Isso não atende o uso da clínica-escola.

## ADR-26 — Padrão de páginas e listas: 80% centralizado, trilha no cabeçalho, barra de filtros única, Lista/Cartões (12.13)
- **Decisão (dono, 18/11):**
  - **conteúdo:** 80% da largura, centralizado, em todas as telas;
  - **trilha** no cabeçalho, com a tela atual em destaque (o título repetido saiu);
  - **filtros:** num **cartão único** do tamanho do conteúdo (busca + filtros à esquerda; "N registros" + Lista/Cartões à direita);
  - **toda lista de cadastro** oferece Lista ou Cartões, e a escolha de cada tela fica guardada no navegador.
- **Exceções, porque não são listas de cadastro:** Agenda (Dia/Semana/Mês/Lista próprios), Documentos pendentes, Avisos, Relatórios, Matrículas, Permissões e Configurações.
- **Complemento (dono, 18/11, etapa 12.14):**
  - a **busca ocupa todo o espaço livre** do cartão até o próximo filtro;
  - **filtros de período** ("De" / "Até") vão **dentro do mesmo cartão**, à direita, com as duas datas do mesmo tamanho (`FiltroPeriodo`);
  - **abas** de uma tela são **botões em destaque**, com ícone e a ativa em azul cheio (`Abas`): Relatórios (Pacientes / Extensionistas) e Acadêmico;
  - os Relatórios passam a usar o resumo e Lista/Cartões dentro do cartão.

## ADR-27 — Prontuário opcional, parentesco em lista, escolha em janela e anamnese na própria ficha (12.15)
- **Decisão (dono, 18/11):**
  - **nº do prontuário é opcional**; se informado, continua único (migração 006);
  - **Instagram** do paciente, guardado sem o @ em `PESSOAS.instagram` (serve para outras pessoas no futuro);
  - **grau de parentesco** é **lista fechada** (select), validada também na API. Valor antigo fora da lista continua aparecendo até ser trocado;
  - **escolher registro de outro cadastro** (responsável do paciente, aluno responsável) é por **botão que abre uma janela com a lista completa** e filtro por nome. Clicar escolhe e fecha a janela (`SeletorRegistros`). Responsáveis: pode escolher **vários** de uma vez, cada um com o seu parentesco;
  - **anamnese é preenchida na própria ficha**, como seção que abre e fecha. O tipo é escolhido em **etiquetas** (nome completo) antes do botão "Começar";
  - **anamnese nova, não salva:** "Descartar" (só some da tela);
  - **anamnese salva:** **nunca é apagada**, só **inativada** (situação `INATIVO`, com motivo, quem e quando; a aprovação anterior fica gravada). Aprovada só professor inativa; rascunho ou aguardando, quem pode editar. Inativada fica só para consulta.
- **Por quê:** menos erro de digitação (parentesco), escolha mais clara (lista inteira), rastreabilidade dos documentos clínicos (LGPD, ADR-19).
- **12.15b (feito):** o mesmo seletor em janela em Novo atendimento (paciente), Equipe do atendimento (professor/aluno) e Matrícula (aluno). Janelas prontas em `features/pacientes/Seletores.jsx` (`EscolherPaciente`, `EscolherAluno`, `EscolherProfessor`).

## ADR-28 — Relatórios: catálogo único, impressão/PDF pelo navegador (13.1)
- **Decisão (dono, 18/11):** os Relatórios devem cobrir **toda listagem, estatística e BI** do sistema e permitir **PDF e impressão**.
- **Como:**
  - cada relatório é uma entrada em `features/relatorios/catalogo.js`: nome, aba, dados, resumo e colunas da folha;
  - a impressão é **uma folha só para todos** (`/imprimir/relatorios`), com o cabeçalho oficial, o período e os filtros, quem gerou e quando, os números do resumo e as tabelas;
  - o cabeçalho das tabelas repete em cada página;
  - o **PDF** sai do próprio navegador ("Salvar como PDF" na janela de impressão), **sem biblioteca nova**, como as outras impressões (RNF09);
  - período dos relatórios: até 400 dias; a Agenda continua com até 62.
- **A decidir com o dono:** prioridade das etapas 13.2–13.6 e se haverá exportação CSV/Excel (para BI externo, ex.: Power BI).
- **Complemento (dono, 19/11 — 13.7):**
  - a tela mostra primeiro a **tabela igual à folha** (montada pelo mesmo catálogo); gráficos e cartões ficam em "Gráficos e detalhes";
  - na folha, quem imprime escolhe **em pé (retrato) ou deitada (paisagem)**; o catálogo só sugere a orientação inicial.
- **Complemento (dono, 19/11 — 13.8):**
  - quem usa **escolhe as colunas** por caixinhas; a tabela da tela e a folha saem iguais;
  - colunas de dados pessoais (CPF, CNS, contatos) começam desmarcadas;
  - fica a decidir se a lista com esses dados grava registro de acesso por paciente.
- **Complemento (dono, 19/11 — 13.9):** a escolha **em pé / deitada** vale para **todas** as impressões (evolução, PTD, PTG, anamneses, relatórios). Ela fica na barra de cima; o modelo oficial só define a orientação inicial.

## ADR-29 — Identidade, créditos e suporte configuráveis (13.10)
- **Decisão (dono, 19/11):**
  - as logomarcas da **UNIVALE** (instituição) e da **Clínica de Fonoaudiologia** (curso) vêm de **links externos** configurados em Configurações;
  - deve haver um espaço de **créditos** para o curso de Sistemas de Informação, os alunos e os professores;
  - deve haver um **canal de suporte** (e-mail e telefone) do responsável técnico.
- **Como:**
  - tudo são chaves de `CONFIGURACOES`, sem tabela nova;
  - a leitura `GET /configuracoes/identidade` é **sem login**, porque a tela de entrada mostra logos e suporte. Ela devolve só chaves marcadas `aberta` no catálogo;
  - o chamado é um **e-mail já preenchido** (quem, tela, navegador) com aviso de LGPD, mais os botões de WhatsApp e ligação;
  - a página **"Sobre e suporte"** fica no menu Ajuda e no menu do usuário.
- **Em aberto:** chamados registrados no próprio sistema (número, situação, resposta) seriam uma etapa nova.
- **Ajuste (dono, 19/11 — 13.12b):** contato do suporte e créditos **só depois do login**. Saíram da tela de entrada e da rota aberta; sem login ficam só nomes, logos e o visual da entrada.

## ADR-30 — Personalização: nomes, tamanho da letra e tela de entrada (13.11)
- **Decisão (dono, 19/11):**
  - o nome do sistema e o nome da clínica são configuráveis;
  - deve haver **A+ só da letra** (não zoom);
  - o fundo da tela de entrada é configurável: cor sólida, modelos de cores ou imagem translúcida/embaçada, com o quadro em vidro ou plástico.
- **Como:**
  - nomes e fundo são chaves de `CONFIGURACOES` (lidas sem login, como as da ADR-29);
  - a letra usa `--escala-fonte`, que multiplica todos os tamanhos de letra no `tailwind.config.js`; as telas usam `text-xs…4xl` ou `text-f10…f20` (nunca `text-[Npx]`); a impressão fica fixa em 1.
- **Exceção ao "somente Tailwind":** valor vindo do banco (cor e imagem do fundo) entra por **variável CSS no `style`**, e a classe Tailwind lê a variável. Nenhum outro uso de `style`.

## ADR-31 — Mensagem pelo WhatsApp por motivo (13.12)
- **Decisão (dono, 19/11):** todo número de WhatsApp visível abre uma mensagem com um clique; o usuário escolhe o motivo e o texto vem pronto (ex.: lembrete da consulta).
- **Como:**
  - o sistema abre `wa.me` com o texto (não envia nada sozinho, não usa API do WhatsApp);
  - há 5 motivos: lembrete, confirmação, remarcação, falta e contato geral; os textos ficam em `CONFIGURACOES` (`msg_whatsapp_*`) e têm marcadores;
  - o texto pode ser editado antes de abrir.
- **LGPD:** os modelos são só administrativos (agenda e contato). A janela avisa para não escrever dado clínico. A regra "não compartilhar dados clínicos por WhatsApp" do HARNESS continua.
- **Em aberto:** registrar no sistema quem mandou mensagem e quando (etapa nova, se a clínica quiser).

## ADR-32 — Responsável técnico configura o Google Drive no sistema (13.14)
- **Decisão (dono, 19/11):** as credenciais do Google e a trava de envio real ao Drive são configuradas **dentro do sistema**, por um **perfil TECNICO** (só o dono), sem editar o servidor.
- **Escolhas do dono:**
  - credenciais **no banco, cifradas** (em vez de só no `.env`);
  - técnico como **perfil no banco** (`PESSOAS_PERFIS`, concedido só por SQL).
- **Como:**
  - AES-256-GCM com `CONFIG_CHAVE` (só no `.env`);
  - segredo nunca volta para a tela nem para a auditoria;
  - `SISTEMA_TECNICO` é reservada: a tela Permissões não concede;
  - o `.env` vale para o que não foi salvo;
  - "Testar conexão" só lê a pasta.
- **Muda:** a RNF04 ("credenciais só no `.env`") e a regra 6 do HARNESS (trava só no `.env`). Agora o técnico também pode, pela tela. O agente continua sem ligar a trava.
- **Risco aceito:** quem tiver o banco **e** a `CONFIG_CHAVE` lê as credenciais. Por isso a chave fica só no servidor, fora do Git e fora de backups do banco.

