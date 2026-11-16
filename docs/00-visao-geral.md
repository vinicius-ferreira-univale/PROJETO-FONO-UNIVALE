# 00 — Visão geral

## Contexto

A Clínica-Escola de Fonoaudiologia da UNIVALE (Governador Valadares) atende pacientes da comunidade e do SUS com alunos extensionistas de Fonoaudiologia, sob supervisão de professores. Hoje boa parte do trabalho é feito em papel e copiado à mão para o **Vivver**, o sistema do SUS usado pela clínica.

O APP FONO **não substitui o Vivver**. Ele organiza o que a clínica faz antes de chegar lá: agenda, equipe de cada atendimento, evolução, planejamento terapêutico, anamneses e mídias. Ao final, a evolução aprovada é copiada do APP FONO e colada no Vivver.

O sistema é desenvolvido como **projeto de extensão do curso de Sistemas de Informação**: alunos de SI com professor orientador, para a professora coordenadora da clínica e os alunos extensionistas de Fonoaudiologia.

## Atores

| Ator | Usa o sistema? | O que faz |
|---|---|---|
| **Secretária** (funcionário) | Sim | Agenda atendimentos, cadastra pacientes e responsáveis, registra faltas; lê os documentos clínicos |
| **Professor** | Sim | Supervisiona atendimentos, monta a equipe, preenche, corrige e **aprova** documentos clínicos |
| **Professora coordenadora** | Sim | As mesmas permissões de professor; também administra as permissões do sistema |
| **Aluno extensionista** (Fonoaudiologia) | Sim | Executa ou acompanha atendimentos, preenche evolução, PTD, PTG e anamneses (sempre sujeitos à aprovação), envia mídias |
| **Paciente** | Não | É atendido; seus dados ficam no prontuário |
| **Responsável** pelo paciente | Não | Mãe, pai ou outro responsável; só contato e vínculo |

## Escopo da versão 1

- Cadastro de pessoas (professores, alunos, secretária, pacientes, responsáveis) com login para quem usa o sistema.
- Períodos letivos, grupos de alunos e matrículas.
- Aluno responsável por paciente, com histórico de trocas.
- Agenda de atendimentos, clínicas envolvidas, equipe (quem executou, acompanhou e supervisionou), faltas.
- Documentos clínicos com aprovação do professor: **evolução**, **PTD**, **PTG** e **4 anamneses** (formulários estáticos).
- Modelos de texto (botões) para a evolução; botão **Copiar evolução** para o Vivver.
- Upload de mídias (foto, áudio, vídeo) para o **Google Drive** da clínica.
- Quadro de notificações (geral e por perfil).
- Relatórios: folha de evolução, faltas, participação dos extensionistas, pendências.
- Permissões configuráveis por perfil; auditoria de acesso a dados de saúde (LGPD).

## Fora do escopo (por enquanto)

- Integração automática com o Vivver (a transferência é por copiar e colar).
- Criador de formulários dinâmico: os formulários são fixos; um formulário novo exige nova versão do sistema.
- Acesso do paciente ou do responsável ao sistema.
- Notificações push, e-mail ou WhatsApp.
- Armazenamento de arquivos no servidor do portal (tudo vai para o Drive).
- Bloqueio automático de paciente por faltas (o sistema só mostra; a decisão é da clínica).

## Stack

| Camada | Escolha | Situação |
|---|---|---|
| Front-end | React + Vite, como **PWA** (instalável no computador e no celular) | Definido |
| Banco de dados | MySQL 8.0.16+ (testado em MariaDB 10.5+) | Definido |
| Back-end / API | Conforme o padrão do time (ex.: Node.js com NestJS ou Express) | A definir no projeto |
| Arquivos | Google Drive institucional da clínica, via API do Google | Definido |

## Documentos relacionados

- Regras: [03-regras-de-negocio.md](03-regras-de-negocio.md)
- Modelo de dados: [04-modelo-de-dados.md](04-modelo-de-dados.md)
- Módulos e ordem de implementação: [11-modulos-e-backlog.md](11-modulos-e-backlog.md)
