# APP FONO — Documentação do projeto

Sistema de gestão da Clínica-Escola de Fonoaudiologia da UNIVALE: agenda, prontuário, documentos clínicos (evolução, PTD, PTG, anamneses), equipe de atendimento e mídias no Google Drive.

É um projeto de extensão do curso de Sistemas de Informação, desenvolvido por alunos com professor orientador, para a clínica, sua professora coordenadora e os alunos extensionistas de Fonoaudiologia.

Esta pasta reúne **o que o sistema precisa fazer e por quê**. O **como** (arquitetura de código, convenções, agentes, regras do Claude Code) fica no padrão de projeto do time: os arquivos daqui servem de fonte para as specs e o contexto do harness.

## Por onde começar

| Se você vai… | Leia |
|---|---|
| Entender o projeto em 5 minutos | [docs/00-visao-geral.md](docs/00-visao-geral.md) |
| Criar o banco | [database/](#banco-de-dados) |
| Escrever specs ou tarefas | [docs/11-modulos-e-backlog.md](docs/11-modulos-e-backlog.md) |
| Implementar uma regra | [docs/03-regras-de-negocio.md](docs/03-regras-de-negocio.md) |
| Implementar permissões | [docs/06-permissoes.md](docs/06-permissoes.md) |
| Implementar um formulário clínico | [docs/08-formularios.md](docs/08-formularios.md) + PDFs em `referencias/formularios/` |

## Conteúdo

```
docs/
  00-visao-geral.md          contexto, atores, escopo, stack
  01-glossario.md            termos da clínica e do sistema
  02-requisitos.md           requisitos funcionais (RF) e não funcionais (RNF)
  03-regras-de-negocio.md    regras numeradas (RN), com onde cada uma é garantida
  04-modelo-de-dados.md      visão do modelo + dicionário de dados completo
  05-fluxos-e-estados.md     máquinas de estado (atendimento, documentos, vínculos)
  06-permissoes.md           perfis, permissões configuráveis e escopo
  07-integracoes.md          Google Drive, Vivver, notificações, auditoria
  08-formularios.md          evolução, PTD, PTG e as 4 anamneses
  09-decisoes.md             registro de decisões (ADR) e alternativas descartadas
  10-pendencias.md           o que ainda depende da clínica
  11-modulos-e-backlog.md    módulos, ordem sugerida e critérios de aceite
database/
  01_schema.sql              cria o banco inteiro (APAGA e recria as tabelas)
  02_seed_dev.sql            dados FICTÍCIOS para desenvolvimento
  03_consultas_apoio.sql     consultas de referência (relatórios, pendências, Drive)
  der.png / der.mmd          diagrama ER (imagem e fonte Mermaid)
referencias/
  formularios/               PDFs oficiais da clínica (fonte dos formulários)
  reuniao/                   notas da entrevista, respostas Q1–Q18, modelo v1
```

## Banco de dados

Requer **MySQL 8.0.16+** (CHECK constraints ativos) ou **MariaDB 10.5+**.

```bash
mysql -u root -p < database/01_schema.sql      # ATENÇÃO: apaga e recria todas as tabelas
mysql -u root -p < database/02_seed_dev.sql    # só em desenvolvimento
mysql -u root -p < database/03_consultas_apoio.sql   # opcional: confere as consultas
```

O script foi executado e testado (schema, dados de exemplo, consultas e todas as regras de integridade) em MariaDB. No MySQL 8, rode uma vez antes de seguir: as duas engines têm diferenças pequenas em colunas geradas e CHECK.

As senhas no seed são marcadores (`TROCAR_HASH`). Gere hashes reais pela aplicação antes de testar o login.

## Histórico do modelo

O modelo chegou à **v8** em 12/11/2026, depois da entrevista de 28/10/2026, das respostas Q1–Q18 e dos formulários enviados pela clínica. A v1 original (DER e script) está em `referencias/reuniao/` para comparação.
