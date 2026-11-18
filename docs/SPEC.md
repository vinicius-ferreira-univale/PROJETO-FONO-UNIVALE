# SPEC — APP FONO

> **Índice** do que estamos construindo. Cada assunto tem o seu documento (abaixo); atualize o documento do assunto,
> não este, salvo mudança de visão, princípio ou arquitetura.
> Como trabalhar (regras, convenções e automações para pessoas e agentes de IA): [HARNESS.md](../HARNESS.md). Histórico: [relatorios/](relatorios/README.md).

## Documentos

| Documento | Conteúdo |
|---|---|
| [../HARNESS.md](../HARNESS.md) | **Como trabalhar:** regras, convenções, fluxo de etapa e automações (hooks e skills em `.claude/`) |
| [roadmap.md](roadmap.md) | **Fases e etapas** (uma etapa = um prompt), com status e relatório |
| [roteiro-validacao.md](roteiro-validacao.md) | Passo a passo para validar as etapas ☑️ usando o sistema (5 rodadas, por perfil) |
| [decisoes.md](decisoes.md) | Decisões registradas (tabela + ADR-01 a ADR-11 detalhados) |
| [pendencias.md](pendencias.md) | Perguntas que dependem da clínica (P-NN) e o que muda quando forem respondidas |
| [backlog.md](backlog.md) | Problemas e divergências conhecidos (B-NN) |
| [seguranca.md](seguranca.md) | Itens obrigatórios antes do deploy (inclui LGPD) |
| [modulos/](modulos/) | Um documento por módulo: requisitos (RF), regras (RN), fluxos, dados, permissões e critérios de aceite — ver §3 |
| [../database/README.md](../database/README.md) | Como criar o banco, migrações e status por ambiente |
| [../database/dicionario-de-dados.md](../database/dicionario-de-dados.md) | Dicionário de dados completo (todas as tabelas e colunas) |
| [legado/](legado/) | Fontes originais da clínica: formulários oficiais (PDF), notas da reunião e respostas Q1–Q18. Não editar. |

## 1. Contexto

A Clínica-Escola de Fonoaudiologia da UNIVALE (Governador Valadares) atende pacientes da comunidade e do SUS com alunos
extensionistas de Fonoaudiologia, sob supervisão de professores. Hoje boa parte do trabalho é feita em papel e copiada à mão
para o **Vivver**, o sistema do SUS usado pela clínica.

O APP FONO **não substitui o Vivver**. Ele organiza o que a clínica faz antes de chegar lá: agenda, equipe de cada atendimento,
evolução, planejamento terapêutico, anamneses e mídias. Ao final, a evolução aprovada é copiada do APP FONO e colada no Vivver.

É um **projeto de extensão do curso de Sistemas de Informação**: alunos de SI com professor orientador, para a professora
coordenadora da clínica e os alunos extensionistas de Fonoaudiologia.

### Atores

| Ator | Usa o sistema? | O que faz |
|---|---|---|
| **Secretária** (funcionário) | Sim | Agenda atendimentos, cadastra pacientes e responsáveis, registra faltas; lê os documentos clínicos |
| **Professor** | Sim | Supervisiona atendimentos, monta a equipe, preenche, corrige e **aprova** documentos clínicos |
| **Professora coordenadora** | Sim | As mesmas permissões de professor; também administra as permissões do sistema |
| **Aluno extensionista** | Sim | Executa ou acompanha atendimentos, preenche evolução, PTD, PTG e anamneses (sempre sujeitos à aprovação), envia mídias |
| **Paciente** | Não | É atendido; seus dados ficam no prontuário |
| **Responsável** pelo paciente | Não | Mãe, pai ou outro responsável; só contato e vínculo |

### Escopo da versão 1
- Cadastro de pessoas (professores, alunos, secretária, pacientes, responsáveis) com login para quem usa o sistema.
- Períodos letivos, grupos de alunos e matrículas.
- Aluno responsável por paciente, com histórico de trocas.
- Agenda de atendimentos, clínicas envolvidas, equipe (quem executou, acompanhou e supervisionou), faltas.
- Documentos clínicos com aprovação do professor: **evolução**, **PTD**, **PTG** e **4 anamneses** (formulários fixos).
- Modelos de texto (botões) para a evolução; botão **Copiar evolução** para o Vivver.
- Upload de mídias (foto, áudio, vídeo) para o **Google Drive** da clínica.
- Quadro de notificações (geral e por perfil).
- Relatórios: folha de evolução, faltas, participação dos extensionistas, pendências.
- Permissões configuráveis por perfil; auditoria de acesso a dados de saúde (LGPD).

### Fora do escopo (por enquanto)
- Integração automática com o Vivver (a transferência é por copiar e colar).
- Criador de formulários dinâmico: os formulários são fixos; um formulário novo exige nova versão do sistema.
- Acesso do paciente ou do responsável ao sistema.
- Notificações push, e-mail ou WhatsApp.
- Armazenamento de arquivos no servidor do portal (tudo vai para o Drive).
- Bloqueio automático de paciente por faltas (o sistema só mostra; a decisão é da clínica).

## 2. Princípios e requisitos não funcionais

1. **Apoio ao Vivver, não substituto.** Tudo converge para a evolução aprovada, copiada como texto puro.
2. **Aluno preenche, professor aprova.** Fluxo único de aprovação para todos os documentos clínicos ([documentos clínicos](modulos/transversal-documentos-clinicos.md)).
3. **O sistema mostra, a clínica decide.** Faltas, desligamentos e PTD pendente não bloqueiam nada automaticamente.
4. **Mobile-first.** O aluno usa o celular na sessão (mídias, evolução).
5. **Banco sob controle do dono.** Mudanças de schema são propostas como migrações e executadas por ele.
6. **Não interferir no Drive da clínica** sem trava e liberação do dono.

| ID | Requisito não funcional |
|---|---|
| RNF01 | **PWA** instalável em desktop e celular, com layout responsivo; o upload de mídias deve funcionar bem no celular. |
| RNF02 | **LGPD**: dados de saúde só para quem tem permissão; toda leitura e alteração de documento clínico gera registro em `LOGS_AUDITORIA` (inclusive `VIEW`). Ver [auditoria e LGPD](modulos/transversal-auditoria-lgpd.md). |
| RNF03 | Senhas com hash forte (bcrypt ou argon2); nunca em texto. Sessão com expiração. |
| RNF04 | Credenciais da API do Google fora do banco e do repositório (variáveis de ambiente ou cofre de segredos). |
| RNF05 | Arquivos de mídia **não** ficam no servidor do portal; avaliar compressão de vídeo e áudio antes do envio. |
| RNF06 | Toda verificação de permissão acontece na API, não só na tela. |
| RNF07 | Regras de integridade ficam no banco sempre que possível (FK, UNIQUE, CHECK); o que o banco não garante fica na API e está marcado como **API** nas tabelas de regras de cada módulo. |
| RNF08 | Interface e mensagens em português; datas em dd/mm/aaaa e horário de Brasília. |
| RNF09 | Impressões (evolução, PTD, PTG, anamneses) seguem o layout dos modelos oficiais da clínica ([legado/formularios/](legado/formularios/)). |
| RNF10 | Nenhum registro clínico é apagado: alterações geram histórico e as exclusões são bloqueadas (ON DELETE RESTRICT). |

Coluna **Onde** nas tabelas de regras (RN) dos módulos: **Banco** = constraint/estrutura (a API só traduz o erro para português);
**API** = o banco não garante, a API implementa; **Tela** = só apresentação.

## 3. Módulos

```mermaid
flowchart LR
  subgraph Base
    M01[M01 Acesso e permissões]
    M13[M13 Sistema<br/>clínicas · modelos · config]
  end
  subgraph Operação
    M02[M02 Cadastros] --> M04[M04 Pacientes e<br/>aluno responsável]
    M03[M03 Acadêmico]
    M04 --> M05[M05 Agenda e<br/>atendimentos]
  end
  subgraph Documentos clínicos
    M06[M06 Evolução]
    M07[M07 PTD]
    M08[M08 PTG]
    M09[M09 Anamneses]
  end
  subgraph Apoio
    M10[M10 Mídias no Drive]
    M11[M11 Notificações]
    M12[M12 Relatórios]
  end
  M01 --> M02
  M13 --> M05
  M05 --> M06 & M07 & M10
  M04 --> M08 & M09
  M06 & M07 & M08 & M09 --> M12
  M06 & M07 --> M11
  M06 -. copiar e colar .-> V[(Vivver / SUS)]
  M10 --> G[(Google Drive<br/>da clínica)]
```

| Código | Módulo | Situação | Documento |
|---|---|---|---|
| — | Fluxo comum dos documentos clínicos | Especificado | [transversal-documentos-clinicos.md](modulos/transversal-documentos-clinicos.md) |
| — | Auditoria e LGPD | Especificado | [transversal-auditoria-lgpd.md](modulos/transversal-auditoria-lgpd.md) |
| M01 | Acesso e permissões | Especificado | [m01-acesso-e-permissoes.md](modulos/m01-acesso-e-permissoes.md) |
| M02 | Cadastros de pessoas | Especificado | [m02-cadastros.md](modulos/m02-cadastros.md) |
| M03 | Organização acadêmica | Especificado | [m03-academico.md](modulos/m03-academico.md) |
| M04 | Pacientes e aluno responsável | Especificado | [m04-pacientes.md](modulos/m04-pacientes.md) |
| M05 | Agenda e atendimentos | Especificado | [m05-agenda-e-atendimentos.md](modulos/m05-agenda-e-atendimentos.md) |
| M06 | Evolução | Especificado | [m06-evolucao.md](modulos/m06-evolucao.md) |
| M07 | PTD | Especificado | [m07-ptd.md](modulos/m07-ptd.md) |
| M08 | PTG | Especificado | [m08-ptg.md](modulos/m08-ptg.md) |
| M09 | Anamneses | Especificado | [m09-anamneses.md](modulos/m09-anamneses.md) |
| M10 | Mídias no Google Drive | Especificado | [m10-midias-drive.md](modulos/m10-midias-drive.md) |
| M11 | Notificações | Especificado | [m11-notificacoes.md](modulos/m11-notificacoes.md) |
| M12 | Relatórios e painel | Especificado | [m12-relatorios.md](modulos/m12-relatorios.md) |
| M13 | Sistema (configurações, modelos de texto, clínicas) | Especificado | [m13-sistema.md](modulos/m13-sistema.md) |

Prioridade dos requisitos: **A** = necessário para a clínica começar a usar · **M** = logo em seguida · **B** = desejável.

## 4. Arquitetura

### 4.1 Stack e bibliotecas

| Camada | Escolha | Motivo |
|---|---|---|
| Backend | Node.js + Express, módulos routes → controller → service → repository | Padrão Ser Chic do time (decisão de 2026-11-16) |
| Validação | Zod | Declarativa, mensagens em português |
| Banco | MySQL 8.0.16+ (CHECK ativo), `mysql2` sem ORM, SQL parametrizado | Regras de integridade no banco (RNF07) |
| Autenticação | E-mail + senha (bcrypt), JWT com expiração e refresh | RNF03 |
| Frontend | React + Vite + Tailwind + TanStack Query, PWA | Instalável no PC e no celular (RNF01) |
| Arquivos | Google Drive institucional da clínica (upload resumível direto do navegador) | Arquivos fora do servidor (RNF05) |

### 4.2 Visão geral

```mermaid
flowchart LR
  U[Secretária · Professor · Aluno<br/>PWA no PC/celular] -->|HTTPS + JWT| API[API Express<br/>permissão + escopo + auditoria]
  API -->|SQL parametrizado| DB[(MySQL 8<br/>01_schema.sql)]
  API -->|cria pasta + sessão de upload<br/>trava DRIVE_ESCRITA_HABILITADA| G[(Google Drive)]
  U -->|envia o arquivo direto, resumível| G
  U -. Copiar evolução .-> V[(Vivver)]
```

### 4.3 Estrutura (alvo)
```
backend/src/
  config/          db.js (pool, withTransaction), env.js
  shared/          errors, errosBanco (catálogo de constraints), http, validate, permissoes, utils/datas
  middlewares/     autenticar, exigirPermissao, errorHandler
  modules/         auth, pessoas, pacientes, academico, atendimentos, documentos, evolucoes, ptds, ptgs,
                   anamneses, midias, notificacoes, relatorios, sistema, auditoria
  integrations/    google-drive/ (cliente com trava)
frontend/src/
  components/ui/   componentes base
  features/<modulo>/  páginas, componentes, api.js
  formularios/     esquemas versionados das anamneses (compartilhados com a validação da API — ver decisões)
  lib/             cn, format, dominio, api
```

Convenções detalhadas em [HARNESS.md](../HARNESS.md#convenções-de-código).

### 4.4 Critérios de aceite da fundação (antigo M00)
- [ ] `database/01_schema.sql` roda limpo num MySQL 8 vazio; o seed de desenvolvimento roda em seguida.
- [ ] Uma violação de `uk_pacientes_alunos_um_atual` vira a mensagem "Este paciente já tem um aluno responsável atual" (e não um erro 500).
- [ ] O PWA instala no desktop e no celular.

## 5. Glossário

| Termo (como a clínica fala) | Significado | No código |
|---|---|---|
| **Anamnese** | Entrevista clínica inicial (ou de reavaliação) sobre a história do paciente. 4 modelos fixos; pode haver mais de uma por paciente. | `ANAMNESES` |
| **Triagem** | Avaliação rápida que vem junto com algumas anamneses (infantil e adulto). Parte do mesmo formulário. | `tipo_formulario` |
| **Atendimento** / **consulta** | Uma sessão agendada de um paciente. Unidade central: tem equipe, clínicas, evolução, PTD e pasta de mídias. | `ATENDIMENTOS` |
| **Clínica** / **"exame"** | Área de atendimento: Voz, Linguagem Infantil, Motricidade Orofacial etc. Um atendimento pode envolver várias. | `CLINICAS`, `ATENDIMENTOS_CLINICAS` |
| **Evolução** | Relato do que aconteceu no atendimento. Obrigatória para todo atendimento, inclusive cancelado ou com falta. | `EVOLUCOES` |
| **Folha de evolução** | Lista cronológica das evoluções do paciente, impressa no formato oficial. | consulta C4/C4b |
| **PTD** — Planejamento Terapêutico Diário | Plano de **um atendimento**: alterações, objetivos, estratégias e, depois da sessão, o resultado. | `PTDS` |
| **PTG** — Planejamento Terapêutico Geral | Plano **geral do paciente**: hipótese diagnóstica, alterações, objetivos e estratégias. Um por paciente. | `PTGS` |
| **Aluno responsável** | Extensionista que acompanha o paciente de forma fixa. Um por paciente por vez; trocas ficam no histórico. | `PACIENTES_ALUNOS` |
| **Equipe do atendimento** | Quem participou: **SUPERVISIONOU** (professor responsável, um só), **EXECUTOU** ou **ACOMPANHOU**. | `ATENDIMENTOS_PARTICIPANTES` |
| **Substituição** | O aluno responsável não executou e outro aluno executou. Não é marcada: o sistema deduz. | consulta C5b |
| **Extensionista** | Aluno de Fonoaudiologia que atua na clínica como atividade de extensão. | `ALUNOS` |
| **Grupo** (GP) | Organização dos alunos feita pela professora. Não dá permissão nem se liga ao atendimento. | `GRUPOS` |
| **Período letivo** | Semestre acadêmico (ex.: 2026/2). Usado para matrículas e filtros de relatório. | `PERIODOS_LETIVOS` |
| **Falta justificada** | Falta com justificativa (ex.: atestado). Não conta no limite interno de 3 faltas por semestre. | `falta_justificada` |
| **Desligamento** | Perda do tratamento pelo paciente. Sempre manual, com motivo e responsável. | `PACIENTES_SITUACOES_HISTORICOS` |
| **Aguardando aprovação** | Status de um documento clínico depois que um aluno o salva ou altera. Só o professor aprova. | `AGUARDANDO_APROVACAO` |
| **Modelo de texto** | Texto-padrão cadastrado que vira um botão na tela da evolução (ex.: "CANCELADO", "FALTOU"). | `MODELOS_TEXTO` |
| **Vivver** | Sistema do SUS usado pela clínica. Recebe a evolução por copiar e colar. | — |
| **Prontuário** | Registro do paciente, com código e local físico do prontuário em papel. | `cod_prontuario` |
| **CNS** / **CRFa** / **RA** | Cartão Nacional de Saúde (opcional) / registro do professor no Conselho / registro acadêmico do aluno. | colunas próprias |
| **Perfil** | PROFESSOR, ALUNO, FUNCIONARIO ou COORDENADOR (este soma permissões ao professor). | `PERFIS` |
| **Escopo** | Alcance de uma permissão: TODOS os pacientes ou só os VINCULADOS ao aluno. | `PERFIS_PERMISSOES.escopo` |
