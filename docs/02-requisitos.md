# 02 — Requisitos

Prioridade: **A** = necessário para a clínica começar a usar · **M** = logo em seguida · **B** = desejável.
Os critérios de aceite de cada módulo estão em [11-modulos-e-backlog.md](11-modulos-e-backlog.md).

## Requisitos funcionais

### M01 — Acesso e permissões
| ID | Requisito | Prior. |
|---|---|---|
| RF01 | Login com e-mail e senha para professores, alunos e funcionários. Pacientes e responsáveis não têm login. | A |
| RF02 | Carregar as permissões efetivas da pessoa no login (perfil + COORDENADOR, se for o caso). | A |
| RF03 | Bloquear e inativar usuários; usuário bloqueado perde todas as permissões. | A |
| RF04 | Tela para a coordenadora configurar as permissões de cada perfil (incluir/retirar ação e escopo). | M |
| RF05 | Troca de senha pelo próprio usuário e redefinição pelo administrador. | M |

### M02 — Cadastros de pessoas
| ID | Requisito | Prior. |
|---|---|---|
| RF06 | Cadastrar professores, alunos e funcionários (com login). | A |
| RF07 | Cadastrar pacientes (prontuário, local físico do prontuário, CNS opcional). | A |
| RF08 | Cadastrar responsáveis e ligá-los a um ou mais pacientes, com grau de parentesco. Paciente pode não ter responsável. | A |
| RF09 | Busca de pessoas por nome, CPF, RA ou prontuário; em homônimos, mostrar o identificador (RA, prontuário). | A |

### M03 — Organização acadêmica
| ID | Requisito | Prior. |
|---|---|---|
| RF10 | Cadastrar períodos letivos e grupos. | A |
| RF11 | Matricular aluno em um grupo por período; permitir troca de grupo (encerra a matrícula atual e cria outra). | M |

### M04 — Pacientes e aluno responsável
| ID | Requisito | Prior. |
|---|---|---|
| RF12 | Definir o aluno responsável do paciente e trocá-lo com motivo, mantendo o histórico. | A |
| RF13 | Ficha do paciente com dados, responsáveis, aluno responsável atual e histórico, atendimentos, documentos e faltas. | A |
| RF14 | Registrar mudança de situação do paciente (ex.: desligamento, alta) com motivo e responsável. | M |

### M05 — Agenda e atendimentos
| ID | Requisito | Prior. |
|---|---|---|
| RF15 | Agendar, remarcar e cancelar atendimentos; indicar as clínicas envolvidas. | A |
| RF16 | Montar a equipe do atendimento: um professor responsável (SUPERVISIONOU) e alunos que EXECUTOU ou ACOMPANHOU. | A |
| RF17 | Registrar realização (data/hora real) e falta, com indicação de falta justificada e justificativa. | A |
| RF18 | Diferenciar visualmente faltas justificadas e não justificadas; mostrar ao agendar quantas faltas não justificadas o paciente tem no período. | A |
| RF19 | Agenda por dia/semana, filtrável por clínica, professor e aluno; o aluno vê só os seus pacientes. | A |

### M06 — Evolução
| ID | Requisito | Prior. |
|---|---|---|
| RF20 | Registrar a evolução de cada atendimento (obrigatória, inclusive cancelado e falta). | A |
| RF21 | Botões de modelo de texto na tela da evolução, gerados dinamicamente a partir do cadastro de modelos. | A |
| RF22 | Botão **Copiar evolução** (texto puro, pronto para colar no Vivver). | A |
| RF23 | Guardar a versão anterior a cada alteração (quem, quando, texto). | A |
| RF24 | Marcar quais participantes escreveram a evolução. | M |
| RF25 | Imprimir a folha de evolução do paciente (texto corrido em ordem cronológica + página final com participantes, datas e horários, no formato de folha assinável). | M |

### M07 — PTD
| ID | Requisito | Prior. |
|---|---|---|
| RF26 | Preencher o PTD de um atendimento (diagnóstico, alterações, objetivos, estratégias, referências) com **Salvar rascunho** e **Enviar para aprovação**. | A |
| RF27 | Professor corrige e aprova o planejamento; depois do atendimento o aluno preenche o resultado e o professor aprova de novo (concluído). | A |
| RF28 | Não bloquear o atendimento sem PTD aprovado: sinalizar como pendente. | A |
| RF29 | Reaproveitar o resultado do PTD como texto da evolução do dia. | M |
| RF30 | Imprimir o PTD no layout do modelo oficial. | M |

### M08 — PTG
| ID | Requisito | Prior. |
|---|---|---|
| RF31 | Um PTG por paciente, com aprovação do professor. | M |
| RF32 | Sugerir no PTG alterações e objetivos já usados nos PTDs do paciente. | B |
| RF33 | Imprimir o PTG no layout do modelo oficial. | M |

### M09 — Anamneses
| ID | Requisito | Prior. |
|---|---|---|
| RF34 | Preencher os 4 formulários oficiais (Triagem Infantil/MO, Adulto, Vocal, Linguagem Infantil), com rascunho e aprovação. | A |
| RF35 | Permitir mais de uma anamnese por paciente (reavaliação), ligada opcionalmente a um atendimento. | A |
| RF36 | Preencher automaticamente dados que já existem no cadastro (nome, nascimento, idade, responsáveis, prontuário). | M |
| RF37 | Imprimir cada anamnese no layout do formulário oficial. | M |

### M10 — Mídias
| ID | Requisito | Prior. |
|---|---|---|
| RF38 | Enviar foto, áudio e vídeo da tela do atendimento (inclusive pelo celular, via PWA) para a pasta do atendimento no Google Drive. | A |
| RF39 | Criar a pasta no primeiro envio, com nome `<sequência>_<data>_<paciente>` e sequência incremental por paciente. | A |
| RF40 | Abrir a pasta do atendimento no Drive a partir do sistema. | A |

### M11 — Notificações
| ID | Requisito | Prior. |
|---|---|---|
| RF41 | Gerar notificação automática nas ações relevantes (ex.: PTD criado, documento aguardando aprovação, paciente atribuído a aluno). | M |
| RF42 | Quadro de notificações com indicador de "nova" por usuário; notificação geral ou por perfil. | M |
| RF43 | Aviso manual escrito por professor ou coordenação, para todos ou para um perfil. | B |

### M12 — Relatórios
| ID | Requisito | Prior. |
|---|---|---|
| RF44 | Painel de pendências: documentos aguardando aprovação, atendimentos sem evolução, PTDs pendentes. | A |
| RF45 | Faltas por paciente e período (justificadas e não justificadas). | M |
| RF46 | Participação dos extensionistas por período (executou, acompanhou, total), incluindo substituições. | M |

### M13 — Sistema
| ID | Requisito | Prior. |
|---|---|---|
| RF47 | Tela de configurações (pasta raiz do Drive e outras chaves). | A |
| RF48 | Cadastro de modelos de texto (nome do botão, texto, ordem, ativo). | A |
| RF49 | Cadastro de clínicas. | A |

## Requisitos não funcionais

| ID | Requisito |
|---|---|
| RNF01 | **PWA** instalável em desktop e celular, com layout responsivo; o upload de mídias deve funcionar bem no celular. |
| RNF02 | **LGPD**: dados de saúde só para quem tem permissão; toda leitura e alteração de documento clínico gera registro em `logs_auditoria` (inclusive `VIEW`). |
| RNF03 | Senhas com hash forte (bcrypt ou argon2); nunca em texto. Sessão com expiração. |
| RNF04 | Credenciais da API do Google fora do banco e do repositório (variáveis de ambiente ou cofre de segredos). |
| RNF05 | Arquivos de mídia **não** ficam no servidor do portal; avaliar compressão de vídeo e áudio antes do envio. |
| RNF06 | Toda verificação de permissão acontece na API, não só na tela. |
| RNF07 | Regras de integridade ficam no banco sempre que possível (FK, UNIQUE, CHECK); o que o banco não consegue garantir fica na API e está listado em [03-regras-de-negocio.md](03-regras-de-negocio.md). |
| RNF08 | Interface e mensagens em português; datas em dd/mm/aaaa e horário de Brasília. |
| RNF09 | Impressões (evolução, PTD, PTG, anamneses) seguem o layout dos modelos oficiais da clínica. |
| RNF10 | Nenhum registro clínico é apagado: alterações geram histórico e as exclusões são bloqueadas (ON DELETE RESTRICT). |
