# Guia do Projeto — APP FONO

> **Para quem é este guia:** alunos que estão chegando ao projeto e precisam entender **o que** é o sistema, **por que** ele
> foi construído desse jeito e **para que serve cada arquivo**. Não é um manual de código: aqui você não vai ver funções
> linha a linha, e sim o papel de cada peça e como as peças conversam.
>
> **Este arquivo precisa estar em `docs/GUIA_DO_PROJETO.md`, dentro do repositório completo:** os links são relativos e só
> funcionam assim. Abra no VS Code (pré-visualização: `Ctrl+Shift+V`) ou no GitHub.
>
> Leia na ordem sugerida na seção 2. Quando um termo técnico aparecer e você não conhecer, consulte o
> **Glossário técnico** no fim (seção 10). Os termos da clínica (evolução, PTD, anamnese…) estão no glossário do
> [SPEC.md](SPEC.md#5-glossário).

---

## Sumário

1. [O projeto em uma página](#1-o-projeto-em-uma-página)
2. [Por onde começar a ler (trilha)](#2-por-onde-começar-a-ler-trilha)
3. [Visão geral: as camadas e como elas conversam](#3-visão-geral-as-camadas-e-como-elas-conversam)
4. [Raiz do repositório](#4-raiz-do-repositório)
5. [Camada de IA — o harness](#5-camada-de-ia--o-harness)
6. [Camada de documentação — `docs/`](#6-camada-de-documentação--docs)
7. [Camada de banco de dados — `database/`](#7-camada-de-banco-de-dados--database)
8. [Camada de backend — `backend/`](#8-camada-de-backend--backend)
9. [Camada de frontend — `frontend/`](#9-camada-de-frontend--frontend)
10. [Formulários compartilhados — `formularios/`](#10-formulários-compartilhados--formularios)
11. [Seguindo uma funcionalidade de ponta a ponta](#11-seguindo-uma-funcionalidade-de-ponta-a-ponta)
12. [Glossário técnico](#12-glossário-técnico)

---

## 1. O projeto em uma página

**O que é.** O APP FONO é um sistema web da **Clínica-Escola de Fonoaudiologia da UNIVALE**. Na clínica, alunos de
Fonoaudiologia (os *extensionistas*) atendem pacientes da comunidade e do SUS, sempre supervisionados por professores.
Antes do sistema, quase tudo era feito em papel e depois digitado à mão no **Vivver** (o sistema do SUS).

**Para que foi construído.** Para organizar o trabalho que acontece **antes** de a informação chegar ao Vivver:

| O que o sistema faz | Quem usa |
|---|---|
| Agenda de atendimentos, faltas, remarcações | Secretária, professores |
| Cadastro de pacientes, responsáveis e equipe | Secretária, professores |
| Documentos clínicos (evolução, PTD, PTG, anamneses) com **aprovação do professor** | Alunos escrevem, professores aprovam |
| Envio de fotos, áudios e vídeos para o **Google Drive** da clínica | Alunos (pelo celular) |
| Quadro de avisos, painel de pendências, relatórios | Todos, conforme o perfil |
| Botão **Copiar evolução** → colar no Vivver | Professores e alunos |

**O que ele não faz.** Não substitui o Vivver (não há integração; é copiar e colar), não dá acesso ao paciente e não
guarda arquivos no servidor (tudo vai para o Drive).

**Tecnologias (a "stack").**

| Camada | Tecnologia |
|---|---|
| Banco de dados | MySQL 8 |
| Backend (API) | Node.js 22 + Express 5, `mysql2` (sem ORM), Zod (validação), JWT (sessão), bcrypt (senhas) |
| Frontend (telas) | React 19 + Vite + Tailwind CSS 3 + TanStack Query + React Router 7, instalável como **PWA** |
| Arquivos | Google Drive (envio direto do navegador, em partes) |
| Processo de desenvolvimento | Agente de IA (Claude Code) guiado por um **harness** de regras, com validação humana |

**Contexto acadêmico.** É um projeto de extensão do curso de **Sistemas de Informação**. As **regras de negócio vêm da
clínica** (professora coordenadora). O **dono** do projeto (responsável técnico) valida cada etapa e leva as dúvidas à clínica.

---

## 2. Por onde começar a ler (trilha)

Não tente ler tudo de uma vez. Siga esta trilha, na ordem. Cada passo diz **o que** você está lendo e **o que deve sair
sabendo** dele.

| # | Leia | O que é | Você sai sabendo… | Tempo |
|---|---|---|---|---|
| 1 | Este guia, seções 1 a 4 | Mapa do projeto | O que é o sistema e onde fica cada coisa | 20 min |
| 2 | [README.md](../README.md) | Porta de entrada do repositório | O mapa resumido e como os documentos se ligam | 5 min |
| 3 | [docs/SPEC.md](SPEC.md) | Especificação geral | Atores, escopo, princípios, módulos, arquitetura e o **glossário da clínica** | 30 min |
| 4 | [HARNESS.md](../HARNESS.md) | Regras de trabalho | As regras inegociáveis e as **convenções de código** (leia com calma: vale para você também) | 30 min |
| 5 | [docs/roadmap.md](roadmap.md) | Plano em fases | Em que ordem o sistema foi construído e o que falta | 15 min |
| 6 | [docs/modulos/transversal-documentos-clinicos.md](modulos/transversal-documentos-clinicos.md) | O coração do sistema | O fluxo **rascunho → aguardando aprovação → aprovado** | 15 min |
| 7 | Um módulo à sua escolha em [docs/modulos/](modulos/) | Requisitos de uma área | Como um requisito (RF), uma regra (RN) e um critério de aceite são escritos | 15 min |
| 8 | [database/README.md](../database/README.md) e [dicionario-de-dados.md](../database/dicionario-de-dados.md) | O banco | As tabelas e como o banco é criado e alterado | 30 min |
| 9 | Seção 8 deste guia + [backend/README.md](../backend/README.md) | A API | O caminho de uma requisição: rota → controller → service → repository | 30 min |
| 10 | Seção 9 deste guia + [frontend/README.md](../frontend/README.md) | As telas | Como uma tela busca dados e quais componentes reutilizar | 30 min |
| 11 | Seção 11 deste guia | Ponta a ponta | Como uma ação do usuário atravessa todas as camadas | 20 min |
| 12 | Dois ou três relatórios em [docs/relatorios/](relatorios/README.md) (ex.: R-007, R-030, R-032) | Histórico | Como cada etapa foi pedida, feita e validada | 20 min |

> **Dica:** depois da trilha, coloque o sistema para rodar (seção 4, "Como rodar") e entre com cada perfil de teste.
> Usar o sistema antes de ler o código ajuda muito a entender para que serve cada arquivo.

---

## 3. Visão geral: as camadas e como elas conversam

```mermaid
flowchart TB
  subgraph IA["Camada de IA (harness)"]
    H[HARNESS.md · CLAUDE.md · AGENTS.md<br/>.claude/ hooks e skills]
  end
  subgraph DOC["Documentação"]
    D[docs/: SPEC, roadmap, módulos,<br/>decisões, pendências, relatórios]
  end
  subgraph APP["Sistema em execução"]
    F[Frontend — React/PWA<br/>telas no PC e no celular]
    B[Backend — API Express<br/>regras, permissões, auditoria]
    DB[(MySQL 8<br/>dados)]
    G[(Google Drive<br/>mídias)]
    FO[formularios/<br/>esquemas das anamneses]
  end
  H -->|guia quem escreve o código| APP
  D -->|diz o que construir| APP
  F -->|HTTP /api + token| B
  B -->|SQL parametrizado| DB
  B -->|cria pasta / abre envio<br/>com trava| G
  F -->|envia o arquivo direto| G
  FO --> F
  FO --> B
```

Pense no projeto em **duas metades**:

1. **O sistema em execução** — banco, backend e frontend. É o que a clínica usa.
2. **O processo de construção** — documentação e harness de IA. É o que garante que o sistema seja construído com
   ordem, rastreabilidade e sem decisões tomadas "no escuro".

Regra de ouro do projeto contra duplicação: **cada informação mora em um lugar só**. Requisitos ficam no módulo,
perguntas em `pendencias.md`, decisões em `decisoes.md`, estrutura do banco no `01_schema.sql`. O resto só aponta.

---

## 4. Raiz do repositório

```
clinica-fonoaudiologia-univale-2026/
├── README.md            porta de entrada
├── HARNESS.md           regras e convenções (pessoas e IA)
├── CLAUDE.md            atalho do HARNESS para o Claude Code
├── AGENTS.md            atalho do HARNESS para outras IAs
├── package.json         monorepo (workspaces backend + frontend)
├── package-lock.json    versões exatas das dependências
├── .nvmrc               versão do Node (22)
├── .gitignore           o que nunca vai para o git
├── .gitattributes       fim de linha e arquivos binários
├── .claude/             automação do harness (camada de IA)
├── database/            banco de dados
├── backend/             API
├── frontend/            telas (PWA)
├── formularios/         esquemas das anamneses (usados por back e front)
└── docs/                documentação
```

| Arquivo | O que faz / responsabilidade |
|---|---|
| `README.md` | Primeira coisa a ler. Diz o que é o projeto, a tabela "Se você vai… leia…", o mapa de pastas e como os documentos se ligam. |
| `HARNESS.md` | **Como trabalhar aqui.** Regras inegociáveis (banco é do dono, uma etapa por vez, relatório a cada prompt…), fluxo de uma etapa e todas as convenções de código de banco, backend e frontend. Detalhado na seção 5. |
| `CLAUDE.md` | Contém só `@HARNESS.md`. O Claude Code carrega automaticamente um arquivo com esse nome; a linha faz com que ele carregue o HARNESS. **Não edite**, edite o HARNESS. |
| `AGENTS.md` | Mesma ideia para outras ferramentas de IA (Cursor, Codex, Copilot): manda ler o HARNESS e resume o que nunca fazer. |
| `package.json` | Define o **monorepo**: um único `npm install` na raiz instala backend e frontend (`workspaces`). Atalhos: `npm run dev:back`, `npm run dev:front`, `npm run build:front`. Exige Node ≥ 22. |
| `package-lock.json` | Gerado pelo npm. Trava as versões exatas de todas as dependências para todos instalarem o mesmo. Não se edita à mão. |
| `.nvmrc` | Diz a versão do Node (`22`) para quem usa o `nvm`. |
| `.gitignore` | Impede que segredos (`.env`, chaves do Google), `node_modules/`, `dist/` e os guias de servidor (`docs/infra/`) vão para o git. É uma peça de **segurança**. |
| `.gitattributes` | Padroniza o fim de linha (LF) e marca PDFs, PNGs e DOCX como binários. Evita "arquivos alterados" falsos entre Windows e Linux. |

### Como rodar (resumo)

```bash
npm install                                  # na raiz
cp backend/.env.example backend/.env         # e ajustar usuário/senha do MySQL
# o banco é criado pelos scripts de database/ (ver seção 7)
npm run dev:back                             # API em http://localhost:3001
npm run dev:front                            # telas em http://localhost:5173
```

Usuários de teste (senha `123456`): `aline@exemplo.edu` (coordenação), `marcos@exemplo.edu` (professor),
`patrick@aluno.exemplo.edu` (aluno), `joana@exemplo.edu` (secretária).

---

## 5. Camada de IA — o harness

### 5.1 O que é e por que existe

Boa parte deste projeto foi escrita por um **agente de IA** (Claude Code), em etapas pequenas, com validação humana
entre elas. Uma IA sem regras tende a: mudar coisas que não deveria, tomar decisões de negócio sozinha, esquecer o que
fez ontem e não deixar rastro. O **harness** ("arreio") é o conjunto de regras, convenções e automações que evita isso.

Ele vale **para a IA e para as pessoas**: as mesmas regras que o agente segue são as que vocês devem seguir.

As ideias principais:

| Problema de trabalhar com IA | Como o harness resolve |
|---|---|
| A IA não lembra das conversas anteriores | Tudo fica escrito: relatório a cada prompt (`docs/relatorios/`), decisões, roadmap com status |
| A IA pode alterar dados reais | **Regra 1:** o agente nunca executa SQL; só **propõe** migrações e o dono executa |
| A IA pode fazer coisa demais de uma vez | **Regra 2:** uma etapa do roadmap por prompt, e para esperando validação |
| A IA pode inventar regra clínica | O agente pergunta; dúvidas da clínica vão para `docs/pendencias.md` |
| A IA pode escrever no Drive real da clínica | **Regra 6:** trava `DRIVE_ESCRITA_HABILITADA` que só o dono liga |
| A IA pode "esquecer" do relatório | **Hook** que bloqueia o `git commit` sem relatório |
| Cada prompt geraria código num estilo diferente | Convenções de código detalhadas no HARNESS |

### 5.2 Arquivos

| Arquivo | O que faz / responsabilidade |
|---|---|
| `HARNESS.md` | O documento central. Seções: **Projeto em uma linha**; **Regras inegociáveis** (7 regras); **Fluxo de uma etapa** (ler → perguntar → propor migração → implementar → relatório → parar); **Como falar com o dono**; **Automação** (tabela dos arquivos de `.claude/`); **Estrutura**; **Convenções de código** (banco, backend e frontend). Sempre que algo for "padrão do projeto", está aqui. |
| `CLAUDE.md` | Atalho que faz o Claude Code carregar o HARNESS em toda conversa. |
| `AGENTS.md` | Atalho equivalente para outras IAs. |
| `.claude/settings.json` | Configuração do Claude Code **versionada** (vale para todo o time). Registra um *hook* `PreToolUse`: antes de cada comando de terminal do agente, roda o script `exigir-relatorio.js`. |
| `.claude/hooks/exigir-relatorio.js` | Script Node que lê o comando que o agente vai executar. Se for `git commit` e não houver nenhum `docs/relatorios/R-*.md` novo ou alterado, **bloqueia** (sai com código 2). Garante a regra 3 de forma automática, não só "por boa vontade". |
| `.claude/skills/nova-migracao/SKILL.md` | **Skill** = roteiro que o agente segue para uma tarefa recorrente. Esta ensina a propor mudança no banco: número sequencial, arquivo em `database/migrations/PENDING/`, cabeçalho padrão com `Status: Proposta`, linha no índice do `database/README.md`, avisar o dono. Serve também de checklist para pessoas. |
| `.claude/skills/novo-relatorio/SKILL.md` | Roteiro do relatório de cada prompt: número, nome do arquivo, seções obrigatórias (Pedido, O que foi feito, Decisões, Ação do dono, Verificação), atualização do índice e dos documentos do assunto, commit. |
| `.claude/settings.local.json` | (não versionado) configurações pessoais de cada desenvolvedor. |

### 5.3 Como o trabalho com a IA acontece na prática

1. O dono pede: `Execute a etapa 7.3 do roadmap.`
2. O agente lê o HARNESS (automático), a linha da etapa no `roadmap.md` e o documento do módulo (`docs/modulos/m06-evolucao.md`).
3. Se houver dúvida de regra, **pergunta** antes de construir. Se precisar de banco, cria uma migração em `PENDING/` e espera.
4. Implementa seguindo as convenções e faz a verificação mínima (`node --check`, `npm run conferir -w backend`, `npm run build:front`).
5. Escreve o relatório `R-NNN`, atualiza roadmap/decisões/pendências, faz **um** commit `tipo(etapa-x.y): resumo`.
6. **Para.** O dono testa (com o [roteiro de validação](roteiro-validacao.md)) e responde "validado" ou `Corrija na etapa 7.3: …`.

> Para vocês, alunos: isso é **engenharia de software com IA**. Repare que a IA não é deixada solta; ela trabalha dentro
> de um processo com especificação, rastreabilidade, revisão humana e travas de segurança.

---

## 6. Camada de documentação — `docs/`

A documentação é dividida **por assunto**: cada tipo de informação tem o seu arquivo.

| Arquivo | O que é / responsabilidade |
|---|---|
| `SPEC.md` | **Índice** de toda a especificação + contexto da clínica, atores, escopo da versão 1, o que está fora do escopo, princípios, requisitos não funcionais (RNF01–RNF10), mapa dos módulos, arquitetura e **glossário da clínica**. Só muda quando muda visão, princípio ou arquitetura. |
| `roadmap.md` | O plano em **fases e etapas** (Fase 0 a 13). Cada linha é um prompt, com camada (Back/Front/Banco/Docs/Dono), referência, status (✅ validada, ☑️ concluída aguardando validação, ⏳ planejada, 🔒 bloqueada, 💭 futuro) e o relatório que a entregou. |
| `decisoes.md` | Registro de **decisões** em ordem cronológica (uma linha cada) e **ADRs** (*Architecture Decision Records*) detalhados: contexto, decisão e consequências. Ex.: ADR-01 (tabela `PESSOAS` com subtipos), ADR-04 (anamnese em JSON versionado), ADR-11 (mídias no Drive). Decisão antiga não é reescrita; a nova diz qual substitui. |
| `pendencias.md` | Perguntas que **só a clínica** pode responder (P-NN), com o que muda quando forem respondidas e a partir de qual etapa bloqueiam. |
| `backlog.md` | Problemas, lacunas e melhorias técnicas conhecidos (B-NN), com onde estão e qual etapa resolve. |
| `seguranca.md` | Checklist obrigatório **antes do deploy** (HTTPS, segredos, usuário do banco, LGPD…). Segurança foi adiada por decisão do dono, mas não esquecida. |
| `roteiro-validacao.md` | Passo a passo para o dono (ou testadores) validarem as etapas **usando o sistema**, sem ler código, em 5 rodadas por perfil. |
| `GUIA_DO_PROJETO.md` | Este guia. |
| `modulos/` | Um documento por módulo (ver abaixo). |
| `relatorios/` | Histórico do desenvolvimento (ver abaixo). |
| `reuniao/2026-11-17_perguntas-e-validacao.md` | Documento levado à reunião com a clínica: perguntas abertas e itens para validar. |
| `legado/` | **Fontes originais da clínica. Não editar.** |

### 6.1 `docs/modulos/` — os requisitos

Cada arquivo segue o mesmo molde: onde está o código, etapas do roadmap, **requisitos funcionais (RF)**, **regras de
negócio (RN)** com a coluna **Onde** (Banco, API ou Tela), fluxos, dados usados, permissões e **critérios de aceite**.

| Arquivo | Módulo |
|---|---|
| `m01-acesso-e-permissoes.md` | Login, sessão, perfis (PROFESSOR, ALUNO, FUNCIONARIO, COORDENADOR) e permissões com escopo TODOS/VINCULADOS |
| `m02-cadastros.md` | Cadastro de pessoas: professores, alunos, funcionários, pacientes, responsáveis |
| `m03-academico.md` | Períodos letivos, grupos de alunos e matrículas |
| `m04-pacientes.md` | Ficha do paciente, aluno responsável (com histórico de trocas) e situação (ativo, desligado…) |
| `m05-agenda-e-atendimentos.md` | Agendar, remarcar, cancelar, faltas, clínicas e equipe de cada atendimento |
| `m06-evolucao.md` | Evolução de cada atendimento, modelos de texto, cópia para o Vivver, folha de evolução |
| `m07-ptd.md` | Planejamento Terapêutico Diário (duas aprovações: planejamento e resultado) |
| `m08-ptg.md` | Planejamento Terapêutico Geral (um por paciente) |
| `m09-anamneses.md` | Os 4 formulários de anamnese, versionados |
| `m10-midias-drive.md` | Pastas e envio de mídias ao Google Drive |
| `m11-notificacoes.md` | Quadro de avisos automáticos e manuais |
| `m12-relatorios.md` | Painel de pendências, dashboard e relatórios (faltas, extensionistas, atendimentos) |
| `m13-sistema.md` | Clínicas, exames, modelos de texto e configurações |
| `transversal-documentos-clinicos.md` | Fluxo **comum** de aprovação de todos os documentos clínicos |
| `transversal-auditoria-lgpd.md` | O que é registrado na auditoria e por quê (LGPD) |

> **Observação:** alguns caminhos citados no cabeçalho dos módulos foram escritos antes do código existir (ex.:
> `features/permissoes/`, `features/atendimentos/`). O caminho real está nas seções 8 e 9 deste guia.

### 6.2 `docs/relatorios/` — o histórico

- `README.md` — modelo do relatório e **índice** com todos eles (ID, data, etapa, título, commit).
- `R-000` a `R-0NN` — **um relatório por prompt** que alterou o projeto. Nome: `R-NNN_AAAA-MM-DD_titulo-curto.md`.
  Cada um conta: o que foi pedido, o que foi feito (arquivo por arquivo), as decisões, o que o dono precisa fazer e o que
  foi (e o que **não** foi) verificado.

Como os relatórios contam a história do projeto:

| Faixa | Assunto |
|---|---|
| R-000 a R-006 | Análise inicial, harness, padrão de nomes do banco, ajustes do schema |
| R-007 a R-012 | Fundação do backend: estrutura, conexão, erros, auditoria, senhas |
| R-013 a R-018 | Fundação do frontend: estrutura, componentes base, cliente HTTP, layout, PWA |
| R-019 a R-026 | Login, permissões, pacientes, responsáveis, aluno responsável |
| R-027 a R-042 | Agenda, atendimentos, documentos clínicos (evolução, PTD, PTG, anamneses) |
| R-043 a R-058 | Configurações, painel, relatórios, avisos, impressões, PWA offline, segurança, mobile |
| R-059 a R-077 | Migrações, cadastros, acadêmico, equipe, permissões, Drive, roteiro de validação, demonstração |
| R-078 em diante | Fase 12 (padrão visual do protótipo), Fase 13 (relatórios), scripts de instalação |

> **Exercício recomendado:** escolha uma tela do sistema, ache no roadmap a etapa que a criou e leia o relatório dela.
> Você vai ver quais arquivos foram criados e por quê.

### 6.3 `docs/legado/` — de onde vieram as regras

| Arquivo | O que é |
|---|---|
| `formularios/folha_evolucao.pdf` | Modelo em papel da folha de evolução. A impressão do sistema reproduz esse layout. |
| `formularios/modelo_ptd.pdf` / `modelo_ptg.pdf` | Modelos oficiais do PTD e do PTG. |
| `formularios/anamnese_*.pdf` (4 arquivos) | As 4 anamneses em papel (triagem adulto, triagem infantil/motricidade orofacial, vocal, linguagem infantil). Foram "transcritas" para os JSON de `formularios/`. |
| `reuniao/notas_reuniao_28-10-2026.docx` | Notas da reunião de levantamento de requisitos com a clínica. |
| `reuniao/respostas_q1-q18.txt` | Respostas da clínica às perguntas Q1–Q18. Base de muitas regras de negócio. |

`docs/infra/` (se existir na sua máquina) guarda acesso a servidor e **nunca** vai para o git.

---

## 7. Camada de banco de dados — `database/`

### 7.1 Princípios

- **O banco é do dono.** Ninguém (nem a IA) altera o schema por conta própria. Mudanças viram **migrações** revisadas.
- **Regras no banco sempre que possível:** chaves estrangeiras, `UNIQUE` e `CHECK` garantem a integridade. O que o banco
  não consegue garantir, a API garante (e o módulo diz "Onde: API").
- **Nada clínico é apagado:** as FKs usam `ON DELETE RESTRICT`; registros são **inativados**, não excluídos.
- **Padrão de nomes:** tabelas no plural em MAIÚSCULAS (`PACIENTES`), colunas no singular em minúsculas (`situacao`),
  chave primária `id_<tabela no singular>` (`id_paciente`), sem chaves compostas, FK com o mesmo nome da PK referenciada.

### 7.2 Arquivos

| Arquivo | O que faz / responsabilidade |
|---|---|
| `README.md` | Manual do banco: ordem de execução dos scripts, como recriar em desenvolvimento, usuários de teste, padrão de nomes, fluxo das migrações e **índice de migrações** (número, etapa, status, data local, produção). |
| `01_schema.sql` | **Fonte da verdade.** Cria o banco `clinica_fonoaudiologia` inteiro: 30 tabelas, 3 views, constraints, índices e o catálogo inicial de perfis e permissões. Só roda em banco vazio. Pode ser lido; não deve ser editado (mudanças vão por migração). |
| `02_seed_dev.sql` | Dados **fictícios** de desenvolvimento: equipe, alunos, pacientes, clínicas. As senhas vêm como marcador `TROCAR_HASH`. |
| `03_consultas_apoio.sql` | Consultas de referência **C1 a C8** (permissões, faltas, folha de evolução, extensionistas, pendências, Drive, notificações). A API usa a mesma lógica; o arquivo serve para testar no MySQL e documentar. |
| `04_senhas_dev.sql` | Põe a senha `123456` (hash bcrypt) nos usuários do seed. Gerado pelo script `npm run senha -w backend -- seed "123456"`. Só desenvolvimento. |
| `05_seed_demo.sql` | Dados de **demonstração** para apresentar o sistema: pacientes, cerca de 28 atendimentos com datas relativas ao dia em que roda, evoluções em todos os status, PTD/PTG, avisos. Tem bloco para remover. |
| `dicionario-de-dados.md` | Todas as tabelas, colunas, tipos, chaves, regras e índices, em português. **Gerado** a partir do schema (não editar à mão). |
| `der.mmd` | Diagrama Entidade-Relacionamento em Mermaid. **Gerado**. Abra em [mermaid.live](https://mermaid.live) para ver como imagem. |
| `gerar_documentacao.py` | Script Python que lê o `01_schema.sql` e gera o dicionário e o DER. Não acessa o banco. |
| `gerar_instalacao.py` | Script Python que junta os arquivos na ordem certa e gera a pasta `instalacao/`. Não acessa o banco. |
| `instalacao/01_banco_completo.sql` | **Gerado.** Schema + todas as migrações aprovadas, numa tacada só. Para instalar o banco atual do zero em outro computador. |
| `instalacao/02_dados_apresentacao.sql` | **Gerado.** Seed + senhas + exames de exemplo + demonstração. Rodar logo depois do anterior. |
| `migrations/PENDING/` | Migrações **propostas que ainda não foram executadas**. Pasta vazia = banco em dia. (`.gitkeep` só mantém a pasta no git.) |
| `migrations/APPROVED/` | Migrações **já executadas** pelo dono. Cada arquivo tem cabeçalho com número, título, etapa, relatório, datas e status. |

**Migrações executadas até agora:**

| Nº | O que mudou |
|---|---|
| 001 | Novos códigos de permissão (equipe, acadêmico, clínicas, situação do paciente, aviso manual) |
| 002 | Secretária cadastra equipe e clínicas; alunos publicam aviso |
| 003 | Tabelas `EXAMES` e `CLINICAS_EXAMES` (exames oferecidos por cada clínica) |
| 004 | Permissão `EQUIPE_VER` (consultar a equipe sem alterar) |
| 005 | Professores, coordenação e secretaria fazem o cadastro completo (CRUD) |
| 006 | Prontuário opcional, Instagram da pessoa, anamnese inativada com motivo |

### 7.3 As tabelas, por assunto

| Assunto | Tabelas | Para que servem |
|---|---|---|
| Pessoas | `PESSOAS`, `PROFESSORES`, `ALUNOS`, `FUNCIONARIOS`, `PACIENTES`, `RESPONSAVEIS` | `PESSOAS` guarda o comum (nome, CPF, contato) e o tipo; cada subtipo guarda o específico (CRFa, RA, prontuário…). Cada pessoa tem **uma** categoria (ADR-01). |
| Vínculos do paciente | `RESPONSAVEIS_PACIENTES`, `PACIENTES_ALUNOS`, `PACIENTES_SITUACOES_HISTORICOS` | Quem é responsável por quem; qual aluno acompanha o paciente (com histórico de trocas); mudanças de situação com motivo. |
| Acadêmico | `PERIODOS_LETIVOS`, `GRUPOS`, `MATRICULAS` | Semestres, grupos de alunos e matrícula do aluno no grupo. |
| Clínicas | `CLINICAS`, `EXAMES`, `CLINICAS_EXAMES` | Áreas de atendimento (Voz, Linguagem…) e os exames de cada uma. |
| Atendimentos | `ATENDIMENTOS`, `ATENDIMENTOS_CLINICAS`, `ATENDIMENTOS_PARTICIPANTES` | A consulta (data, situação, falta), as clínicas envolvidas e a equipe (EXECUTOU, ACOMPANHOU, SUPERVISIONOU). |
| Documentos clínicos | `EVOLUCOES`, `EVOLUCOES_HISTORICOS`, `PTDS`, `PTGS`, `ANAMNESES`, `MODELOS_TEXTO` | Os documentos com situação de aprovação; histórico de versões da evolução; textos-padrão (botões). |
| Mídias | `ATENDIMENTOS_PASTAS_DRIVE` | Qual pasta do Drive pertence a qual atendimento. |
| Avisos | `NOTIFICACOES`, `NOTIFICACOES_LEITURAS` | O aviso e quem já leu. |
| Sistema | `CONFIGURACOES` | Chaves de configuração (ex.: pasta raiz do Drive, link do Vivver). |
| Segurança | `PERFIS`, `PERMISSOES`, `PERFIS_PERMISSOES`, `LOGS_AUDITORIA` | Quem pode o quê (RBAC com escopo) e a trilha de auditoria (LGPD). |
| Views | `VW_LOGINS`, `VW_ACESSO_ALUNO_PACIENTE`, `VW_PERMISSOES_PESSOA` | Consultas prontas: quem pode fazer login; quais pacientes cada aluno pode ver; permissões efetivas de cada pessoa. |

---

## 8. Camada de backend — `backend/`

### 8.1 O que é

A **API**: um servidor Node.js/Express que recebe pedidos das telas em `/api/...`, confere **login e permissão**,
aplica as **regras de negócio**, fala com o **banco** e com o **Google Drive**, grava a **auditoria** e responde em JSON.

Toda resposta tem o mesmo formato:
- sucesso: `{ data, meta?, message? }`
- erro: `{ error: { message, code?, details? } }` — sempre com mensagem em português pronta para a tela.

### 8.2 A arquitetura em camadas (leia com atenção)

Cada módulo de negócio tem **quatro tipos de arquivo**, e cada um tem uma única responsabilidade:

```mermaid
flowchart LR
  T[Tela] -->|PUT /api/atendimentos/12/evolucao| R
  R["*.routes.js<br/>URL + validação (Zod)<br/>+ permissão"] --> C["*.controller.js<br/>lê req, chama o service,<br/>responde HTTP"]
  C --> S["*.service.js<br/>REGRA DE NEGÓCIO<br/>transação, auditoria"]
  S --> RP["*.repository.js<br/>SQL de UMA tabela"]
  RP --> DB[(MySQL)]
```

| Arquivo | Responsabilidade | Não pode |
|---|---|---|
| `<modulo>.routes.js` | Declara as URLs, valida a entrada com Zod e exige a permissão (`...protegido('CODIGO')`) | Ter regra de negócio |
| `<modulo>.controller.js` | Pega os dados validados de `req`, chama o service e responde com `ok()`/`created()` | Ter SQL ou regra |
| `<modulo>.service.js` | As **regras**: o que pode, o que não pode, transações, auditoria, avisos. Lança erros (`badRequest`, `notFound`…) | Montar resposta HTTP |
| `<tabela>.repository.js` | O SQL de **uma tabela** (sempre parametrizado com `?`) | Ter try/catch, regra ou acessar outro módulo |

Por que separar assim? Porque cada coisa fica num lugar previsível. Quer saber **quem pode** chamar algo? Rotas. Quer
saber **a regra**? Service. Quer saber **o SQL**? Repository. Isso permite que várias pessoas (e a IA) trabalhem sem
se atrapalhar.

### 8.3 Arquivos da raiz do backend

| Arquivo | O que faz |
|---|---|
| `README.md` | Como rodar a API, criar o usuário do banco, estrutura de pastas, convenções de banco e de resposta. |
| `package.json` | Dependências (`express`, `mysql2`, `zod`, `jsonwebtoken`, `bcryptjs`) e scripts: `dev` (recarrega ao salvar), `start`, `senha` e os `conferir:*`. |
| `.env.example` | Modelo do arquivo de configuração. Variáveis: servidor (`PORT`), banco (`DB_*`), sessão (`JWT_SEGREDO`, `JWT_SEGREDO_RENOVACAO`, `JWT_VALIDADE`, `SESSAO_DIAS`), trava do Drive (`DRIVE_ESCRITA_HABILITADA`) e credenciais do Google (`GOOGLE_*`). Copie para `.env` (que **nunca** vai para o git). |

### 8.4 `backend/scripts/` — ferramentas de conferência

Scripts que **só leem arquivos** (não acessam o banco). Rodam com `npm run conferir -w backend` e substituem uma
suíte de testes pesada (regra 4 do harness: poucos testes, foco em produção).

| Arquivo | O que confere / faz |
|---|---|
| `conferir-sql.js` | Lê todo SQL escrito no backend e confere contra o `01_schema.sql` + migrações: a tabela existe? As colunas de `INSERT`/`UPDATE` existem? Cada `alias.coluna` existe? Pega erro de digitação antes de rodar. |
| `conferir-erros-banco.js` | Confere se **toda** `UNIQUE` e `CHECK` do schema tem mensagem em português em `shared/errosBanco.js`. |
| `conferir-permissoes.js` | Confere se a lista de permissões do backend, a do frontend e a tabela `PERMISSOES` do banco batem. |
| `conferir-formularios.js` | Confere os JSON de `formularios/`: JSON válido, ids únicos, tipos de campo conhecidos, `versoes.json` apontando para arquivos que existem. |
| `senha.js` | Utilitário: gera hash bcrypt de uma senha, gera o `04_senhas_dev.sql` e imprime o SQL do primeiro usuário de um banco novo (para o dono executar). |

### 8.5 `backend/src/` — entrada e configuração

| Arquivo | O que faz |
|---|---|
| `server.js` | **Ponto de entrada.** Sobe a API na porta configurada e fecha o pool do banco ao encerrar. |
| `app.js` | Monta o Express: proteções gerais, leitura de JSON, **registro de todas as rotas** de `/api/...`, rota 404 e o tratador único de erros. É o melhor lugar para ver "quais endpoints existem". |
| `config/env.js` | **Único** lugar que lê o `.env`. Converte os valores (número, booleano) e exige as variáveis obrigatórias em produção. Nenhum outro arquivo lê `process.env`. |
| `config/db.js` | Conexão com o MySQL: um *pool* para toda a API; `query(sql, params, conexao?)`; `withTransaction(fn)` para operações em várias tabelas (tudo ou nada); `bancoDisponivel()`. Configura fuso de Brasília e faz datas voltarem como texto (evita bugs de fuso). |

### 8.6 `backend/src/middlewares/` — o que roda antes das rotas

*Middleware* é uma função que intercepta a requisição antes (ou depois) de ela chegar ao controller.

| Arquivo | O que faz |
|---|---|
| `autenticar.js` | Exige login: lê o cabeçalho `Authorization: Bearer <token>`, valida e coloca o usuário (com permissões) em `req.usuario`. Confere a conta no banco a **cada** pedido: usuário bloqueado perde acesso na hora. |
| `exigirPermissao.js` | Autorização: `exigirPermissao('CODIGO')` e o atalho `protegido('CODIGO')` (= login + permissão). Sem a permissão no perfil → 403. |
| `errorHandler.js` | Tratador **único** de erros: transforma qualquer falha em `{ error: { message, … } }`. Traduz erros do MySQL (UNIQUE, CHECK, FK) para português. Também tem a resposta de rota inexistente (404). |
| `seguranca.js` | Proteções gerais: cabeçalhos de segurança, proíbe cache das respostas (dados de saúde) e limita a quantidade de requisições. |

### 8.7 `backend/src/shared/` — peças usadas por todos os módulos

| Arquivo | O que faz |
|---|---|
| `errors.js` | A classe `AppError` e os atalhos `badRequest` (400), `unauthorized` (401), `forbidden` (403), `notFound` (404), `conflict` (409). Services **lançam** estes erros; nunca retornam `{ erro }`. |
| `errosBanco.js` | Catálogo que traduz o **nome da constraint** em mensagem. Ex.: `uk_pacientes_alunos_um_atual` → "Este paciente já tem um aluno responsável atual". Erro de banco nunca vira "500". |
| `http.js` | `ok(res, data)` e `created(res, data)`: respostas de sucesso no formato padrão. |
| `validate.js` | Liga o Zod às rotas: `validate({ body, params, query })`. Os valores convertidos ficam em `req.validado`. Tem peças prontas (`campos`: id, CPF, telefone, data…). |
| `permissoes.js` | Catálogo de **códigos de permissão** (espelho da tabela `PERMISSOES`). O frontend tem uma cópia em `lib/permissoes.js`; o script `conferir:permissoes` garante que batem. |
| `escopo.js` | Escopo das permissões sobre pacientes: `TODOS` ou só `VINCULADOS` (os pacientes do aluno). `filtroEscopoPaciente` gera o trecho do `WHERE`; `exigirAcessoPaciente` responde 404 se o paciente estiver fora do escopo. |
| `senha.js` | Gera e confere hash bcrypt. Senha em texto nunca vai para o banco nem para log. |
| `cookies.js` | Leitura simples do cabeçalho `Cookie` (usado pelo token de renovação). |
| `limiteTentativas.js` | Limita tentativas erradas (ex.: login) por IP + e-mail, em memória. |
| `paginacao.js` | Padrão de paginação: `?pagina=1&porPagina=20` → `meta { pagina, porPagina, total, paginas }`. |
| `utils/datas.js` | Datas no horário de Brasília: `hoje()`, `agora()`, `periodo(inicio, fim)` (a data final inclui o dia inteiro). Todo o backend usa daqui. |
| `utils/objetos.js` | `mergeDefined(existente, body)`: numa edição, campo não enviado não apaga o que já existia. `escolher(...)`: copia só as chaves permitidas. |

### 8.8 `backend/src/integrations/google-drive/` — sistema externo

| Arquivo | O que faz |
|---|---|
| `cliente.js` | **Toda** escrita no Google Drive passa por aqui (criar pasta, abrir sessão de envio). Respeita a **trava** `DRIVE_ESCRITA_HABILITADA`: desligada (padrão), nada chega ao Google; a função simula, registra e devolve uma pasta fictícia. Usa os mesmos nomes de campo da API do Google (`id`, `webViewLink`, `parents`). |
| `autenticacao.js` | Obtém o token de acesso ao Google, de dois jeitos (escolhidos por `GOOGLE_AUTH_MODO`): conta de serviço (Drive compartilhado) ou OAuth de uma conta da clínica. Guarda o token em memória até perto de expirar. Sem biblioteca do Google. |

### 8.9 `backend/src/modules/` — os módulos de negócio

Rotas listadas como `/api/...`. Os arquivos `controller` e `routes` seguem o padrão da seção 8.2; abaixo, o que cada
módulo faz e o papel dos arquivos que fogem do padrão ou que merecem destaque.

#### `health/` — saúde da API
| Arquivo | O que faz |
|---|---|
| `health.routes.js` / `.controller.js` / `.service.js` | `GET /api/health`: responde se a API está no ar e se o banco responde (200 "ok" ou 503 "degradado"). Primeiro teste depois de subir a API. |

#### `auth/` — login e sessão (M01)
| Arquivo | O que faz |
|---|---|
| `auth.routes.js` | `POST /entrar`, `POST /renovar`, `POST /sair`, `GET /eu`, `POST /senha` em `/api/auth`. |
| `auth.controller.js` | Recebe os pedidos e cuida do **cookie httpOnly** de renovação. |
| `auth.service.js` | Login (sem revelar se o e-mail existe), geração dos tokens (acesso curto + renovação), dados da sessão, troca da própria senha. |
| `logins.repository.js` | Lê a view `VW_LOGINS` (quem pode entrar e o hash da senha). |
| `permissoes.repository.js` | Lê as permissões efetivas da pessoa (`VW_PERMISSOES_PESSOA`). |

#### `pessoas/` — equipe (M02)
| Arquivo | O que faz |
|---|---|
| `equipe.routes.js` / `.controller.js` / `.service.js` | `/api/equipe`: cadastrar, editar, ativar/inativar/bloquear professores, alunos e funcionários e redefinir senha. Grava `PESSOAS` + subtipo na mesma transação; e-mail de login único. |
| `equipe.repository.js` | SQL da lista e da ficha dos membros da equipe (junta `PESSOAS` com o subtipo). |
| `pessoas.repository.js` | SQL da tabela `PESSOAS` (dados comuns), usado por equipe, pacientes e responsáveis. |
| `alunos.routes.js` / `.controller.js` / `.repository.js` | Listas para **escolha** em formulários: alunos ativos (`/api/alunos/opcoes`) e professores ativos. |
| `pessoas.esquemas.js` | Esquema Zod dos campos de pessoa (nome, CPF, contato, Instagram…), reutilizado por equipe, pacientes e responsáveis. |

#### `pacientes/` — pacientes e responsáveis (M02, M04)
| Arquivo | O que faz |
|---|---|
| `pacientes.routes.js` | `/api/pacientes`: lista, ficha, criar, editar, situação, aluno responsável, vínculos com responsáveis. Também **monta** as sub-rotas `/:id/ptg`, `/:id/anamneses` e `/:id/evolucoes`. |
| `pacientes.controller.js` / `pacientes.service.js` | Regras do paciente: abrir a ficha grava `VIEW` na auditoria; mudanças de situação permitidas; troca do aluno responsável com histórico; ligar responsável existente ou novo na mesma operação. |
| `pacientes.repository.js` | SQL de `PACIENTES`. |
| `pacientesAlunos.repository.js` | SQL de `PACIENTES_ALUNOS` (aluno responsável atual e histórico). |
| `pacientesSituacoes.repository.js` | SQL de `PACIENTES_SITUACOES_HISTORICOS`. |
| `responsaveis.routes.js` / `.controller.js` / `.service.js` | `/api/responsaveis`: cadastro próprio de responsáveis; abrir a ficha grava `VIEW`. |
| `responsaveis.repository.js` | SQL de `RESPONSAVEIS`. |
| `responsaveisPacientes.repository.js` | SQL de `RESPONSAVEIS_PACIENTES` (o vínculo e o grau de parentesco). |

#### `academico/` — períodos, grupos e matrículas (M03)
| Arquivo | O que faz |
|---|---|
| `academico.routes.js` | Exporta três roteadores: `/api/periodos-letivos`, `/api/grupos`, `/api/matriculas`. |
| `academico.controller.js` / `.service.js` | Criar e editar períodos e grupos (com auditoria), matricular e trocar de grupo (um grupo ativo por período), finalizar matrícula. Grupo é só organização: não dá permissão. |
| `periodosLetivos.repository.js`, `grupos.repository.js`, `matriculas.repository.js` | SQL de cada tabela. |

#### `atendimentos/` — agenda (M05)
| Arquivo | O que faz |
|---|---|
| `atendimentos.routes.js` | `/api/atendimentos`: agenda, detalhe, agendar, remarcar, cancelar, clínicas, equipe, realizar, falta. **Monta** as sub-rotas `/:id/evolucao`, `/:id/ptd` e `/:id/midias`. |
| `atendimentos.controller.js` / `.service.js` | Regras: só `AGENDADO` pode ser remarcado/cancelado; para virar `REALIZADO` precisa de professor supervisor na equipe; falta justificada ou não; contagem de faltas no semestre; abrir o atendimento grava `VIEW`. |
| `atendimentos.repository.js` | SQL de `ATENDIMENTOS`. |
| `atendimentosClinicas.repository.js` | SQL de `ATENDIMENTOS_CLINICAS`. |
| `atendimentosParticipantes.repository.js` | SQL de `ATENDIMENTOS_PARTICIPANTES` (a equipe). |

#### `documentos/` — o núcleo comum dos documentos clínicos
| Arquivo | O que faz |
|---|---|
| `documentos.service.js` | **Um dos arquivos mais importantes.** Implementa a máquina de estados usada por evolução, PTD, PTG e anamnese: `RASCUNHO` → `AGUARDANDO_APROVACAO` (aluno envia) → `APROVADO` (professor aprova); aluno que altera documento aprovado o devolve para aprovação. Exporta `transicao` (calcula a próxima situação), `autoria`, `registrar` (grava auditoria e o aviso no quadro) e `registrarLeitura` (`VIEW`). Não tem rotas: é usado pelos outros módulos. |

#### `evolucoes/` — evolução (M06)
| Arquivo | O que faz |
|---|---|
| `evolucoes.routes.js` | Dois roteadores: `porAtendimento` (`/api/atendimentos/:id/evolucao`) e `doPaciente` (`/api/pacientes/:id/evolucoes`, a folha de evolução). |
| `evolucoes.controller.js` / `.service.js` | Uma evolução por atendimento, salvar/enviar/aprovar pelo núcleo de documentos, histórico de versões, folha de evolução para impressão (cada evolução lida grava `VIEW`). |
| `evolucoes.repository.js` | SQL de `EVOLUCOES` e `EVOLUCOES_HISTORICOS`. |

#### `ptds/` e `ptgs/` — planejamentos (M07, M08)
| Arquivo | O que faz |
|---|---|
| `ptds.routes.js` / `.controller.js` / `.service.js` / `.repository.js` | PTD de um atendimento (`/api/atendimentos/:id/ptd`), com **duas** aprovações: o planejamento e, depois da sessão, o resultado (`CONCLUIDO`). Nunca bloqueia o atendimento. |
| `ptgs.routes.js` / `.controller.js` / `.service.js` / `.repository.js` | PTG do paciente (`/api/pacientes/:id/ptg`), um por paciente, com aprovação do professor. |

#### `anamneses/` — formulários (M09)
| Arquivo | O que faz |
|---|---|
| `anamneses.routes.js` | Dois roteadores: `doPaciente` (`/api/pacientes/:id/anamneses`) e `porId` (`/api/anamneses/:id`). |
| `anamneses.controller.js` / `.service.js` | Criar (usa a versão atual do formulário), alterar (valida com a versão em que foi criada), aprovar e **inativar com motivo** (nunca apagar). |
| `anamneses.repository.js` | SQL de `ANAMNESES` (respostas em JSON). |
| `esquemas.js` | Lê os JSON de `formularios/` e **valida as respostas** contra o esquema. É a ponte entre a pasta compartilhada e a API. |

#### `midias/` — Google Drive (M10)
| Arquivo | O que faz |
|---|---|
| `midias.routes.js` | `/api/atendimentos/:id/midias`: `GET/POST /pasta`, `POST /envios` (abre sessão de envio), `POST /envios/confirmar`. |
| `midias.controller.js` / `.service.js` | Cria a pasta do atendimento no padrão `001_20261112_maria-da-silva` e abre a sessão de envio resumível — **sempre** pelo `cliente.js` com a trava. |
| `atendimentosPastasDrive.repository.js` | SQL de `ATENDIMENTOS_PASTAS_DRIVE`. |

#### `notificacoes/` — quadro de avisos (M11)
| Arquivo | O que faz |
|---|---|
| `notificacoes.routes.js` / `.controller.js` | `/api/notificacoes`: listar, contar novas, marcar como lida, publicar aviso manual. |
| `notificacoes.service.js` | `notificar(...)`, chamado **pelos outros módulos** dentro da mesma transação (ex.: "evolução aguardando aprovação"); aviso manual; leitura por pessoa e por perfil. |
| `notificacoes.repository.js` | SQL de `NOTIFICACOES` e `NOTIFICACOES_LEITURAS`. |

#### `relatorios/` — painel e relatórios (M12)
| Arquivo | O que faz |
|---|---|
| `painel.routes.js` / `.controller.js` / `.service.js` / `.repository.js` | `/api/painel`: **pendências** (aguardando aprovação, rascunhos, PTD pendente, atendimento sem evolução), sempre no escopo de quem pede, e **indicadores** do dashboard (totais e atendimentos por mês). |
| `relatorios.routes.js` / `.controller.js` / `.service.js` / `.repository.js` | `/api/relatorios`: faltas por paciente, participação dos extensionistas e substituições, atendimentos do período. Só exibem; decisões são da clínica. |

#### `sistema/` — cadastros de apoio e administração (M13, M01)
| Arquivo | O que faz |
|---|---|
| `clinicas.*.js` | `/api/clinicas`: cadastro de clínicas (Voz, Linguagem…). Inativar tira da agenda nova sem afetar os atendimentos antigos. |
| `clinicasExames.repository.js` | SQL de `CLINICAS_EXAMES` (quais exames cada clínica oferece). |
| `exames.*.js` | `/api/exames`: catálogo de exames. |
| `modelosTexto.*.js` | `/api/modelos-texto`: textos-padrão que viram botões na tela da evolução ("FALTOU", "CANCELADO"…). Não se apaga: inativa. |
| `configuracoes.*.js` | `/api/configuracoes`: chaves do sistema; toda alteração grava quem e quando. |
| `configuracoes.catalogo.js` | Lista fechada das chaves de configuração que o sistema conhece (chave desconhecida é recusada) e como tratar cada uma (ex.: aceita o link inteiro da pasta do Drive e guarda só o ID). |
| `perfisPermissoes.*.js` | `/api/permissoes`: a grade **perfil × permissão** (Não / Todos / Vinculados). Impede que o sistema fique sem ninguém para administrar permissões. |

#### `auditoria/` — LGPD (transversal)
| Arquivo | O que faz |
|---|---|
| `auditoria.service.js` | **Único caminho** para gravar em `LOGS_AUDITORIA`: quem, quando, de onde, o quê (`VIEW`, criação, alteração com antes/depois). Dentro de uma transação, se a auditoria falhar, a operação inteira é desfeita. |
| `logsAuditoria.repository.js` | SQL de `LOGS_AUDITORIA`. |

---

## 9. Camada de frontend — `frontend/`

### 9.1 O que é

As **telas** do sistema: uma aplicação React que roda no navegador, **instalável como aplicativo (PWA)** no computador
e no celular. Ela não acessa o banco: tudo passa pela API.

Princípios que você vai ver em todo o código:
- **Somente Tailwind** para estilo (sem CSS próprio, sem biblioteca de componentes de terceiros).
- **Tema claro/escuro** por variáveis: as telas usam nomes como `bg-fundo`, `text-texto`, `bg-primaria`, nunca cores fixas.
- **Mobile-first**: desenhado primeiro para 360 px de largura.
- **Dados só por TanStack Query**, dentro dos `api.js` de cada feature; telas não chamam `fetch`/axios direto.
- **Organização por feature** (módulo): tudo de "pacientes" fica em `features/pacientes/`.
- A tela **esconde** o que o usuário não pode fazer, mas quem **garante** a permissão é sempre a API.

### 9.2 Arquivos da raiz do frontend

| Arquivo | O que faz |
|---|---|
| `README.md` | Como rodar, estrutura, tabela de cores do tema, impressões oficiais e PWA. |
| `package.json` | Dependências (`react`, `react-router`, `@tanstack/react-query`, `clsx`, `tailwind-merge`) e de desenvolvimento (`vite`, `tailwindcss`, `vite-plugin-pwa`…). Scripts `dev`, `build`. |
| `index.html` | A única página HTML. Tem a `div#raiz` onde o React desenha e um script que aplica o tema escuro **antes** de desenhar (evita "piscar"). |
| `vite.config.js` | Configuração do Vite: plugin do React, **proxy** de `/api` para `localhost:3001` em desenvolvimento, **PWA** (nome, ícones, cache só da "casca" do app — dados da API nunca ficam em cache) e acesso à pasta `../formularios`. |
| `tailwind.config.js` | **Tokens do design**: cores do tema (ligadas às variáveis do `index.css`), cores fixas da impressão (papel sempre branco), sombras, animações. Cor nova entra aqui. |
| `postcss.config.js` | Liga Tailwind e Autoprefixer ao processo de build. Raramente muda. |
| `scripts/gerar_icones.py` | Gera os ícones do PWA em `public/` (troque a cor no script e rode de novo). |
| `public/` | Arquivos servidos como estão: `favicon.svg`, `apple-touch-icon.png`, `icone-192.png`, `icone-512.png`, `icone-maskable-512.png` (ícones do app instalado). Logos da impressão vão em `public/impressao/`. |

### 9.3 `frontend/src/` — entrada

| Arquivo | O que faz |
|---|---|
| `main.jsx` | **Ponto de entrada.** Monta o React com os "provedores" que valem para o app inteiro: cache de dados (TanStack Query), sessão do usuário, mensagens (Toast), faixas do PWA e o roteador. |
| `rotas.jsx` | **Todas as rotas (URLs) das telas**: `/login`, `/` (início), `/agenda`, `/atendimentos/:id`, `/pacientes/:id`, `/documentos`, `/relatorios`, `/cadastros/*`, `/sistema/*`, `/imprimir/*` (impressões) e `/vitrine/*` (só desenvolvimento). Melhor lugar para descobrir "qual arquivo desenha esta tela". |
| `index.css` | Importa o Tailwind, define as **variáveis de cor** do tema claro (`:root`) e escuro (`.dark`) e o bloco `@media print` (A4, paisagem) — a única folha de estilo fora do Tailwind. |

### 9.4 `frontend/src/lib/` — utilitários sem tela

| Arquivo | O que faz |
|---|---|
| `api.js` | **Cliente HTTP único.** Põe o token em cada pedido, renova a sessão quando expira, transforma o erro da API numa mensagem. Só os `features/*/api.js` usam. |
| `consultas.js` | Configuração única do TanStack Query (cache, quando repetir: só falhas de rede, nunca erro de regra 4xx). |
| `permissoes.js` | Cópia dos códigos de permissão do backend + função `pode(usuario, codigo)`. |
| `dominio.js` | Valores fixos do banco (situações, tipos de participação, perfis, graus de parentesco) com **rótulo e cor** para a tela. Telas nunca escrevem `'AGUARDANDO_APROVACAO'` na mão. |
| `format.js` | **Única** fonte de formatação: data `dd/mm/aaaa`, hora, dia da semana, idade, CPF, telefone, prontuário, tamanho de arquivo… |
| `datas.js` | Contas com datas (somar dias, início da semana/mês) para a agenda e os filtros. |
| `busca.js` | `filtrarPorTexto`: busca sem acento e sem maiúsculas nas listas pequenas. |
| `cn.js` | Junta classes do Tailwind resolvendo conflitos (`px-2` vs `px-4`). |
| `tema.js` | `useTema()`: alterna claro/escuro e lembra a escolha no navegador. |
| `copiar.js` | Copia texto puro para a área de transferência (botão **Copiar evolução** → Vivver). |
| `envioResumivel.js` | Envia um arquivo **direto do aparelho para o Google Drive**, em partes, com barra de progresso; se a conexão cair, continua de onde parou. |
| `useAtrasado.js` | Hook de *debounce*: o valor só muda depois de um tempo sem alteração (ex.: a busca só consulta a API quando a pessoa para de digitar). |

### 9.5 `frontend/src/components/` — componentes reutilizáveis

**`components/ui/`** — os blocos de montar de todas as telas. Antes de criar markup novo, procure aqui.

| Arquivo | O que oferece |
|---|---|
| `index.js` | Reexporta tudo: `import { Button, Card, Modal } from '../../components/ui'`. |
| `Button.jsx` | Botão padrão (variantes primária, secundária, fantasma, perigo; tamanhos; estado "carregando") e `Spinner`. |
| `Card.jsx` | Cartão (`Card`, `CardHeader`, `CardBody`), inclusive **retrátil** (abre/fecha e lembra a escolha). |
| `Field.jsx` | Campos de formulário: `Field` (rótulo + ajuda + erro), `Input`, `Textarea`, `Select`, `Checkbox`. |
| `Badge.jsx` | Etiqueta de estado e `BadgeSituacao`, **o único** jeito de mostrar a situação de um documento clínico. |
| `Modal.jsx` | Janela no centro com fundo desfocado; fecha com Esc/clique fora; prende o foco (acessibilidade). |
| `Estados.jsx` | `LoadingState` (carregando), `EmptyState` (nada encontrado + o que fazer) e `Alert` (aviso na tela). |
| `Page.jsx` | `Page` (área de conteúdo, 80% da largura, centralizada) e `PageHeader` (título + ações + voltar). |
| `Lista.jsx` | O **padrão de listas**: `BarraFiltros`, resumo, `VisaoRegistros` (tabela no computador / cartões no celular), alternância Lista/Cartões lembrada por tela. |
| `AcoesRegistro.jsx` | `AcoesLinha` (Ver / Editar / lixeira = **inativar** / reativar), `Confirmar` e `Detalhes`. |
| `SeletorRegistros.jsx` | Janela para **escolher** um registro de outro cadastro (lista completa + filtro por nome). |
| `Abas.jsx` | Abas em destaque e `FiltroPeriodo` (De/Até). |
| `MenuSuspenso.jsx` | Menu que abre abaixo de um botão (ex.: menu do usuário). |
| `Toast.jsx` | Mensagens curtas que somem sozinhas: `useToast().sucesso(...)` / `.erro(...)`. |
| `TextoNumerado.jsx` | Caixa de texto que numera a lista automaticamente (colunas do PTD/PTG). |
| `Icone.jsx` | Ícones SVG simples, sem biblioteca externa. |

**`components/layout/`** — a "moldura" do sistema.

| Arquivo | O que faz |
|---|---|
| `AppLayout.jsx` | Estrutura de todas as telas internas: menu lateral azul-escuro (computador), barra inferior com atalhos (celular), cabeçalho com a trilha, avisos, tema e usuário. |
| `menu.js` | **Lista dos itens do menu**, com a permissão exigida para cada um e quais aparecem na barra do celular. |
| `AvisosApp.jsx` | Faixas do PWA: "Há uma nova versão" (só atualiza quando a pessoa toca, para não perder texto digitado) e "Sem internet". |

**`components/impressao/`**

| Arquivo | O que faz |
|---|---|
| `Impressao.jsx` | Base de **todas as impressões oficiais**: `LayoutImpressao` (rotas `/imprimir/*`, sem menu), `Folha` (A4 retrato ou paisagem), `CabecalhoClinica` (logos), `CampoLinha`, `Assinaturas`, `BotaoImprimir`. |

### 9.6 `frontend/src/features/` — as telas, por módulo

Cada pasta tem as páginas (`*Page.jsx`), os componentes daquela área e um **`api.js`** com os *hooks* do TanStack Query
(`usePacientes`, `useSalvarPaciente`…). Regra: **a tela só usa os hooks do `api.js`**.

#### `auth/` — login e sessão
| Arquivo | O que faz |
|---|---|
| `sessao.jsx` | Guarda a sessão: token **só em memória** (some ao fechar a aba); ao recarregar, a sessão volta pelo cookie de renovação. Fornece `usuario`, `entrar`, `sair` e `pode(codigo)`. |
| `LoginPage.jsx` | Tela de login. |
| `RotaProtegida.jsx` | Sem login, manda para `/login` e volta depois. |
| `LayoutComSessao.jsx` | Exige login e monta o `AppLayout` com o menu filtrado pelas permissões e o usuário no canto (Minha conta, Sair). |
| `MinhaContaPage.jsx` | Dados do usuário e troca da própria senha. |

#### `inicio/` — tela inicial
| Arquivo | O que faz |
|---|---|
| `InicioPage.jsx` | Painel inicial por perfil: números de pendências, atendimentos de hoje, dashboard para coordenação/secretaria. |
| `Indicadores.jsx` | Dashboard com cartões, gráfico de barras por mês e rosca por situação, em **SVG puro** (sem biblioteca de gráficos). |
| `api.js` | `useSaudeApi` (estado da API e do banco). |
| `EmConstrucaoPage.jsx` | Tela provisória que diz em qual etapa do roadmap aquela tela entra. |
| `NaoEncontradoPage.jsx` | Página 404. |

#### `pacientes/` — pacientes e responsáveis
| Arquivo | O que faz |
|---|---|
| `PacientesPage.jsx` | Lista de pacientes com filtros na URL. **Sem lixeira**: paciente nunca é apagado. |
| `FichaPacientePage.jsx` | Ficha do paciente: dados, responsáveis, aluno responsável, situação, PTG, anamneses (abrir grava `VIEW` pela API). |
| `PacienteForm.jsx` | Cadastro/edição do paciente em janela. |
| `ResponsaveisDoPaciente.jsx` | Seção da ficha: ligar responsáveis existentes ou novos, editar e desfazer vínculo. |
| `ResponsaveisPage.jsx` | Cadastro próprio de responsáveis (com os pacientes vinculados). |
| `AlunoResponsavel.jsx` | Aluno responsável atual, troca com motivo e histórico. |
| `SituacaoPaciente.jsx` | Situação com histórico: quem mudou, quando e por quê. |
| `api.js` | Hooks de pacientes, responsáveis, vínculos, aluno responsável e situação. |

#### `agenda/` — agenda e atendimento
| Arquivo | O que faz |
|---|---|
| `AgendaPage.jsx` | Calendário do mês/semana com a cor da situação; "+" agenda naquele dia. |
| `AtendimentosPage.jsx` | Os mesmos atendimentos em **lista**, com busca, situação e período. |
| `AgendarForm.jsx` | Formulário de novo atendimento: paciente, data, hora, clínicas. |
| `EscolherClinicas.jsx` | Botões liga/desliga para escolher várias clínicas. |
| `AtendimentoPage.jsx` | **Tela do atendimento**: dados, clínicas, equipe, realizar/falta, evolução, PTD e mídias, em seções retráteis. |
| `EquipeAtendimento.jsx` | Seção "Equipe": incluir quem executou, acompanhou e supervisionou. |
| `SessaoAtendimento.jsx` | Alerta de faltas do paciente no semestre, botão Realizar e registro de falta. |
| `api.js` | Hooks da agenda, do atendimento, das ações (remarcar, cancelar…), da equipe e das faltas. |

#### `evolucoes/`, `ptds/`, `ptgs/` — documentos clínicos
| Arquivo | O que faz |
|---|---|
| `evolucoes/EvolucaoEditor.jsx` | Editor da evolução: botões de modelos de texto, salvar/enviar/aprovar, **Copiar evolução** (Vivver), autores e versões. |
| `evolucoes/FolhaEvolucaoImpressao.jsx` | Folha de evolução no layout oficial (`folha_evolucao.pdf`). |
| `evolucoes/eventos.js` | Pequeno "canal" para outras partes da tela mandarem texto ao editor (ex.: resultado do PTD) sem depender dele. |
| `evolucoes/api.js` | Hooks da evolução e da folha de evolução. |
| `ptds/PtdEditor.jsx` | PTD do atendimento: planejamento (1ª aprovação) e resultado (2ª aprovação). |
| `ptds/PtdImpressao.jsx` | PTD no layout do `modelo_ptd.pdf` (folha paisagem). |
| `ptds/api.js` | Hooks do PTD. |
| `ptgs/PtgEditor.jsx` | PTG do paciente, na ficha. |
| `ptgs/PtgImpressao.jsx` | PTG no layout do `modelo_ptg.pdf`. |
| `ptgs/api.js` | Hooks do PTG. |

#### `anamneses/` — o "motor de formulário"
| Arquivo | O que faz |
|---|---|
| `esquemas.js` | Lê os mesmos JSON de `formularios/` que o backend usa. |
| `FormularioAnamnese.jsx` | **Desenha qualquer anamnese** a partir do esquema (seções recolhíveis, contagem de preenchidos); preenche dados do cadastro automaticamente. |
| `CampoFormulario.jsx` | Transforma **um campo** do esquema (texto, data, sim/não, escolha, escala, lista de itens…) no controle da tela. |
| `EditorAnamnese.jsx` | Preenchimento de uma anamnese nova ou existente, com salvar/enviar/aprovar. |
| `AnamnesesDoPaciente.jsx` | Seção de anamneses na ficha do paciente (abrir, nova, descartar, inativar). |
| `AnamnesePage.jsx` | Página própria de uma anamnese (para links de avisos e pendências). |
| `AnamneseImpressao.jsx` | Imprime qualquer anamnese no estilo do papel: `( X )` no marcado, linha em branco no vazio. |
| `api.js` | Hooks das anamneses. |

> Repare na ideia: **um único motor** desenha os 4 formulários. Formulário novo = um JSON novo, não uma tela nova.

#### `midias/` — envio ao Drive
| Arquivo | O que faz |
|---|---|
| `MidiasAtendimento.jsx` | Seção "Mídias" do atendimento: abrir a pasta no Drive e enviar foto/áudio/vídeo com progresso (um arquivo por vez no celular). |
| `api.js` | Hooks da pasta e do envio (abrir sessão e confirmar). |

#### `notificacoes/`, `painel/`, `relatorios/`
| Arquivo | O que faz |
|---|---|
| `notificacoes/NotificacoesPage.jsx` | Quadro de avisos (automáticos e manuais), com link para o registro de origem. |
| `notificacoes/NovoAviso.jsx` | Publicar aviso manual para todos ou um perfil (sem dado de paciente — LGPD). |
| `notificacoes/api.js` | Hooks; confere avisos novos a cada minuto (sem push). |
| `painel/PendenciasPage.jsx` | Tela "Documentos": as quatro listas de pendências, na ordem que importa para o perfil. |
| `painel/GrupoPendencias.jsx` | Uma lista de pendências com total e linhas clicáveis. |
| `painel/grupos.js` | Textos, ordem por perfil e link de cada tipo de pendência. |
| `painel/api.js` | `usePendencias`, `useIndicadores`. |
| `relatorios/RelatoriosPage.jsx` | Tela de relatórios com abas; relatório e período ficam na URL. |
| `relatorios/catalogo.js` | **Catálogo dos relatórios**: relatório novo = uma entrada aqui + a tela + a rota da API. |
| `relatorios/FaltasRelatorio.jsx` | Faltas por paciente no período (alerta perto do limite). |
| `relatorios/ExtensionistasRelatorio.jsx` | Participação dos alunos e substituições deduzidas. |
| `relatorios/AtendimentosRelatorio.jsx` | Atendimentos do período com números por situação. |
| `relatorios/RelatorioImpressao.jsx` | Uma impressão/PDF única para todos os relatórios. |
| `relatorios/periodo.js` | Semestre atual como período padrão. |
| `relatorios/api.js` | Hooks dos relatórios. |

#### `equipe/`, `academico/`, `sistema/` — cadastros e administração
| Arquivo | O que faz |
|---|---|
| `equipe/EquipePage.jsx` | Lista e ficha de professores, alunos e secretaria (atalhos do menu abrem já filtrada); ativar/inativar/bloquear e redefinir senha. |
| `equipe/MembroForm.jsx` | Cadastro/edição de membro da equipe (senha inicial só no cadastro). |
| `equipe/api.js` | Hooks da equipe. |
| `academico/AcademicoPage.jsx` | Abas de períodos letivos, grupos e matrículas. |
| `academico/api.js` | Hooks do acadêmico. |
| `sistema/ClinicasPage.jsx` | Cadastro de clínicas e dos exames de cada uma. |
| `sistema/ExamesPage.jsx` | Catálogo de exames. |
| `sistema/ModelosTextoPage.jsx` | Cadastro dos modelos de texto da evolução. |
| `sistema/ConfiguracoesPage.jsx` | Configurações do sistema (pasta do Drive, link do Vivver…). |
| `sistema/PermissoesPage.jsx` | Grade perfil × permissão (Não / Todos / Vinculados); cada toque já salva. |
| `sistema/api.js` | Hooks de tudo acima. |

#### `dev/` — só em desenvolvimento
| Arquivo | O que faz |
|---|---|
| `VitrinePage.jsx` | `/vitrine`: mostra todos os componentes base para conferir visual e tema. |
| `VitrineFormularioPage.jsx` | `/vitrine/formulario`: formulário de demonstração com todos os tipos de campo (testar o motor). |
| `VitrineImpressaoPage.jsx` | `/vitrine/impressao`: confere a base de impressão em retrato e paisagem. |

---

## 10. Formulários compartilhados — `formularios/`

As 4 anamneses são **formulários fixos** que vieram de PDFs em papel. Em vez de programar uma tela para cada uma,
a estrutura de cada formulário foi descrita em **JSON**. O frontend desenha a tela a partir dele e o backend valida as
respostas com **o mesmo arquivo** — uma única fonte, sem divergência (ADR-04).

| Arquivo | O que é |
|---|---|
| `README.md` | Formato do esquema, tipos de campo aceitos e **regras de versão** (versão publicada nunca muda; cada anamnese é exibida com a versão em que foi preenchida). |
| `versoes.json` | Qual versão de cada formulário é usada numa anamnese **nova**. |
| `esquemas/TRIAGEM_ADULTO/1.0.json` | Anamnese adulto + triagem. |
| `esquemas/TRIAGEM_INFANTIL_MO/1.0.json` | Triagem infantil / motricidade orofacial. |
| `esquemas/ANAMNESE_VOCAL/1.0.json` | Anamnese vocal. |
| `esquemas/ANAMNESE_LINGUAGEM_INFANTIL/1.0.json` | Anamnese de linguagem infantil. |

Para mudar um formulário: criar `1.1.json` (ou `2.0.json`), atualizar `versoes.json` e rodar
`npm run conferir:formularios -w backend`. As anamneses antigas continuam com a versão antiga.

---

## 11. Seguindo uma funcionalidade de ponta a ponta

**Cenário:** o aluno Patrick termina a sessão da paciente Maria e **envia a evolução para aprovação**.

| # | Onde | O que acontece |
|---|---|---|
| 1 | `frontend/src/features/agenda/AtendimentoPage.jsx` | A tela do atendimento mostra a seção Evolução. |
| 2 | `frontend/src/features/evolucoes/EvolucaoEditor.jsx` | Patrick clica num modelo de texto, completa o texto e clica em **Enviar para aprovação**. |
| 3 | `frontend/src/features/evolucoes/api.js` | O hook `useSalvarEvolucao` chama a API com `{ texto, acao: 'enviar' }`. |
| 4 | `frontend/src/lib/api.js` | O cliente HTTP envia `PUT /api/atendimentos/12/evolucao` com o token. |
| 5 | `backend/src/app.js` → `middlewares/seguranca.js` | A requisição entra na API e passa pelas proteções gerais. |
| 6 | `modules/atendimentos/atendimentos.routes.js` | Encaminha `/:id/evolucao` para as rotas da evolução. |
| 7 | `modules/evolucoes/evolucoes.routes.js` | `protegido(...)` → `autenticar.js` (quem é?) + `exigirPermissao.js` (pode?); `validate` (Zod) confere o corpo. |
| 8 | `evolucoes.controller.js` | Pega `req.validado` e chama o service. |
| 9 | `evolucoes.service.js` + `shared/escopo.js` | Confere se a paciente está no escopo do Patrick (VINCULADOS). |
| 10 | `documentos/documentos.service.js` | `transicao(...)`: de `RASCUNHO` para `AGUARDANDO_APROVACAO` (só professor aprova). |
| 11 | `config/db.js` → `withTransaction` | Numa transação: `evolucoes.repository.js` grava o texto e o histórico; o `registrar(...)` do núcleo de documentos grava a auditoria (`auditoria.service.js`) e o aviso no quadro (`notificacoes.service.js`). Se algo falhar, tudo é desfeito. |
| 12 | `evolucoes.controller.js` → `shared/http.js` | Responde no formato padrão `{ data, message }`. |
| 13 | Frontend | O TanStack Query recarrega a evolução; a tela mostra `BadgeSituacao` "Aguardando aprovação" e um Toast. |
| 14 | `features/painel/PendenciasPage.jsx` | O professor Marcos vê a pendência, abre, aprova; depois usa **Copiar evolução** e cola no Vivver. |

Se a regra tivesse sido violada (ex.: atendimento de outra paciente), o service lançaria `notFound(...)` e o
`errorHandler.js` responderia `{ error: { message } }` — a tela mostraria a mensagem em português.

> **Exercício:** faça o mesmo caminho para "a secretária registra que a Laura faltou na terça, sem atestado".
> Comece em `features/agenda/SessaoAtendimento.jsx` e termine em `atendimentos.service.js`.

---

## 12. Glossário técnico

Termos de **desenvolvimento**. Os termos **da clínica** estão no [glossário do SPEC](SPEC.md#5-glossário).

| Termo | Significado neste projeto |
|---|---|
| **ADR** | *Architecture Decision Record*: registro de uma decisão importante com contexto e consequências (`docs/decisoes.md`). |
| **Agente de IA** | Programa (aqui, o Claude Code) que lê o projeto, executa comandos e escreve código a partir de pedidos em linguagem natural. |
| **API** | O backend: conjunto de URLs (`/api/...`) que as telas chamam para ler e gravar dados. |
| **Auditoria** | Registro de quem viu ou alterou dados de saúde, exigido pela LGPD (`LOGS_AUDITORIA`). |
| **bcrypt** | Algoritmo de *hash* de senha: guarda uma "impressão digital" irreversível, nunca a senha. |
| **Build** | Gerar a versão otimizada do frontend para produção (`npm run build:front` → `frontend/dist`). |
| **CHECK / UNIQUE / FK** | Regras do banco: valor permitido / sem repetição / referência a outra tabela. |
| **Controller** | Camada que traduz HTTP ↔ service. |
| **CRUD** | *Create, Read, Update, Delete*. Aqui o "Delete" de cadastro é **inativar**. |
| **DER** | Diagrama Entidade-Relacionamento (`database/der.mmd`). |
| **Endpoint** | Uma URL + método da API (ex.: `PUT /api/atendimentos/:id/remarcar`). |
| **Escopo** | Alcance de uma permissão: `TODOS` os pacientes ou só os `VINCULADOS` ao aluno. |
| **Express** | Framework Node.js para criar a API. |
| **Feature** | Pasta do frontend por módulo de negócio (`features/pacientes/`). |
| **Harness** | Conjunto de regras, convenções e automações que guiam quem desenvolve (IA e pessoas). |
| **Hook (Claude Code)** | Script que roda automaticamente antes/depois de uma ação do agente (ex.: bloquear commit sem relatório). |
| **Hook (React)** | Função `useAlgo()` que dá estado ou dados a um componente (ex.: `usePacientes`). |
| **JWT** | Token assinado que prova quem está logado. Aqui: token de acesso curto (em memória) + token de renovação (cookie httpOnly). |
| **LGPD** | Lei Geral de Proteção de Dados. Dados de saúde são sensíveis: acesso restrito, auditoria, nada de dado real em desenvolvimento. |
| **Middleware** | Função que roda antes do controller (login, permissão, segurança) ou trata o erro depois. |
| **Migração** | Arquivo SQL numerado que muda o banco de forma controlada (`PENDING` → executada pelo dono → `APPROVED`). |
| **Monorepo** | Um repositório com vários projetos (backend e frontend) gerenciados juntos (`workspaces`). |
| **ORM** | Biblioteca que gera SQL a partir de objetos. **Não** usamos: o SQL é escrito à mão, parametrizado. |
| **Pool de conexões** | Conjunto de conexões com o banco reaproveitadas pela API inteira. |
| **Prompt** | O pedido feito ao agente de IA. Aqui, uma etapa do roadmap = um prompt. |
| **PWA** | *Progressive Web App*: site que pode ser instalado como aplicativo e abre sem internet (só a "casca"). |
| **RBAC** | Controle de acesso por papéis (perfis): cada perfil tem uma lista de permissões. |
| **Repository** | Camada que contém o SQL de uma tabela. |
| **RF / RN / RNF** | Requisito funcional / Regra de negócio / Requisito não funcional (numerados nos documentos). |
| **Seed** | Script que preenche o banco com dados fictícios para testar. |
| **Service** | Camada com as regras de negócio. |
| **Service worker** | Script do navegador que guarda a "casca" do PWA para abrir offline. |
| **Skill** | Roteiro escrito (`SKILL.md`) que o agente segue para uma tarefa recorrente. |
| **SQL parametrizado** | SQL com `?` no lugar dos valores; impede *SQL injection*. |
| **Tailwind** | Framework de CSS por classes utilitárias (`px-4`, `bg-primaria`). |
| **TanStack Query** | Biblioteca que busca, guarda em cache e recarrega os dados da API nas telas. |
| **Token de design** | Nome de cor/sombra do tema (`bg-fundo`, `shadow-cartao`) em vez de valor fixo. |
| **Transação** | Grupo de operações no banco que acontece por inteiro ou é desfeito por inteiro. |
| **Trava do Drive** | Variável `DRIVE_ESCRITA_HABILITADA`: desligada, o sistema só simula a escrita no Google Drive. |
| **View (banco)** | Consulta salva no banco que funciona como uma tabela de leitura (`VW_...`). |
| **Vite** | Ferramenta que roda o frontend em desenvolvimento e gera o build. |
| **Zod** | Biblioteca de validação: descreve o formato esperado dos dados e gera mensagens de erro. |
