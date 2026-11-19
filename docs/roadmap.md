# Roadmap — fases e etapas

> **Cada linha é um prompt.** As etapas são pequenas de propósito: geram rápido, são fáceis de revisar e, se algo sair errado,
> o estrago é pequeno e a correção é imediata. Uma etapa por vez, com validação do dono entre elas (HARNESS.md, regra 2).
> Ao concluir ou validar uma etapa, atualizar o status aqui. Índice geral: [SPEC.md](SPEC.md). Histórico: [relatorios/](relatorios/README.md).

Legenda: ✅ Validada · ☑️ Concluída — aguardando validação · ⏳ Planejada · 🔒 Bloqueada por pendência · 💭 Futuro
Camada: **Back** = API · **Front** = telas · **Banco** = proposta de migração/SQL (o dono executa) · **Docs** · **Dono** = ação do dono, sem prompt

## Como pedir uma etapa
O prompt pode ser curto, porque o contexto está nos documentos:

```text
Execute a etapa 4.1 do roadmap.
```

O agente lê o [HARNESS](../HARNESS.md), a linha da etapa e o documento do módulo (coluna **Ref.**), implementa só aquilo,
verifica o mínimo, escreve o relatório, faz o commit e **para**. Se precisar de ajuste: `Corrija na etapa 4.1: <o que está errado>`
(gera um relatório novo, sem avançar). Se uma etapa crescer demais, ela é dividida em `X.Ya` / `X.Yb`.

> Para validar as etapas ☑️ usando o sistema: [roteiro-validacao.md](roteiro-validacao.md).

## Visão geral

```mermaid
flowchart LR
  F0[0-1 Organização<br/>e banco] --> F2[2 Fundação<br/>backend]
  F0 --> F3[3 Fundação<br/>frontend]
  F2 & F3 --> F4[4 Acesso e<br/>cadastros]
  F4 --> F5[5 Acadêmico e<br/>pacientes]
  F5 --> F6[6 Agenda e<br/>atendimentos]
  F6 --> F7[7 Documentos<br/>clínicos]
  F7 --> F8[8 Mídias, avisos<br/>e relatórios]
  F8 --> F9[9 Impressões]
  F9 --> F10[10 PWA e<br/>mobile]
  F10 --> F11[11 Pré-deploy]
  classDef marco fill:#e8f5e9,stroke:#2e7d32
  class F6,F7 marco
```

**Marcos de uso pela clínica:** ao fim da **Fase 6** a secretária já agenda e registra faltas; ao fim da **Fase 7** o fluxo
aluno → professor → Vivver funciona (núcleo do sistema). As Fases 2 e 3 podem andar em paralelo (pessoas diferentes).

---

## Fase 0–1 — Organização e banco

| # | Etapa | Camada | Ref. | Status | Relatório |
|---|---|---|---|---|---|
| 0 | Ponto de restauração (git init, branch `desenvolvimento`, commit do estado recebido) | Docs | — | ✅ | R-001 |
| 1.1 | Harness, reestruturação da documentação por assunto, roadmap | Docs | — | ✅ | R-000, R-001 |
| 1.2 | Banco no padrão de nomes do dono: schema, consultas, seed, dicionário e DER gerados, módulos atualizados | Banco + Docs | HARNESS | ✅ | R-003, R-004 |
| 1.3 | Catálogo de permissões: códigos que faltam (equipe, acadêmico, situação do paciente, clínicas, aviso manual) e quem recebe | Banco | B-01 | ☑️ migrações 001 e 002 executadas | R-060, R-065 |
| 1.4 | Executar schema + seed + consultas num MySQL 8 local vazio e informar o resultado | Dono | B-06 | ✅ | R-005, R-006 |
| 1.5 | Levar à clínica as perguntas abertas (documento da reunião de 17/11) | Dono | [pendências](pendencias.md) | ⏳ documento pronto | R-076 |

## Fase 2 — Fundação do backend

| # | Etapa | Camada | Ref. | Status | Relatório |
|---|---|---|---|---|---|
| 2.1 | Estrutura do monorepo (npm workspaces), `backend/` com Express, `GET /api/health`, `.env.example`, scripts `dev:back` | Back | SPEC §4 | ✅ | R-007 |
| 2.2 | `config/db.js` (pool mysql2 com `charset: 'utf8mb4_0900_ai_ci'`, fuso `-03:00`, `withTransaction`) e `config/env.js`; health checa o banco | Back | SPEC §4 | ☑️ | R-008 |
| 2.3 | `shared/`: AppError + `badRequest/notFound/conflict/forbidden`, `errorHandler`, `ok/created`, `validate` (Zod), `mergeDefined`, `utils/datas` | Back | HARNESS | ☑️ | R-009 |
| 2.4 | Catálogo de erros do banco (`shared/errosBanco.js`): constraint → mensagem em português (todas as `uk_`/`chk_`/`fk_` do schema) | Back | SPEC §4.4 | ☑️ | R-010 |
| 2.5 | Serviço de auditoria (`auditoria.registrar`) em `LOGS_AUDITORIA` | Back | [auditoria](modulos/transversal-auditoria-lgpd.md) | ☑️ | R-011 |
| 2.6 | Script `npm run senha:hash` + SQL proposto do primeiro usuário (coordenadora) para o dono executar | Back + Banco | M01 | ☑️ | R-012 |

## Fase 3 — Fundação do frontend

| # | Etapa | Camada | Ref. | Status | Relatório |
|---|---|---|---|---|---|
| 3.1 | `frontend/` com Vite + React + Tailwind, tokens de tema claro/escuro, `cn()`, React Router, script `dev:front` | Front | HARNESS | ☑️ | R-013 |
| 3.2 | Componentes base parte 1: Button, Card, Field/Input/Select/Textarea, Badge, `BadgeSituacao` | Front | HARNESS | ☑️ | R-014 |
| 3.3 | Componentes base parte 2: Modal, Page/PageHeader, LoadingState/EmptyState/Alert, Toast | Front | HARNESS | ☑️ | R-015 |
| 3.4 | Cliente HTTP (token, erro padrão), provider TanStack Query, `lib/format` (dd/mm/aaaa, idade), `lib/dominio` (valores dos CHECK do schema) | Front | HARNESS | ☑️ | R-016 |
| 3.5 | App shell: menu lateral no computador, barra inferior no celular, rotas, página 404 | Front | HARNESS | ☑️ | R-017 |
| 3.6 | PWA base: manifest, ícones, service worker, instalação no PC e no celular | Front | RNF01 | ☑️ | R-018 |

## Fase 4 — Acesso e cadastros (M01, M02)

| # | Etapa | Camada | Ref. | Status | Relatório |
|---|---|---|---|---|---|
| 4.1 | Login: `VW_LOGINS` + bcrypt, JWT (acesso + refresh), `GET /auth/me`, auditoria de LOGIN | Back | [M01](modulos/m01-acesso-e-permissoes.md) RF01–02 | ☑️ | R-019 |
| 4.2 | Permissões: carregar C1 no login, middleware `autenticar` + `exigirPermissao`, `shared/permissoes.js`, helper `filtroEscopoPaciente` | Back | M01 RN05–07, RN46 | ☑️ | R-020 |
| 4.3 | Tela de login, sessão no front, rota protegida, menu montado pelas permissões, sair | Front | M01 | ☑️ | R-021 |
| 4.4 | Equipe: CRUD de professores, alunos e funcionários (transação PESSOAS + subtipo, e-mail único entre categorias) | Back | [M02](modulos/m02-cadastros.md) RF06, B-02, B-03 | ☑️ | R-067 |
| 4.5 | Telas da equipe (lista padrão + formulário) | Front | M02 | ☑️ | R-067 |
| 4.6 | Pacientes e responsáveis: CRUD, vínculo responsável ↔ paciente, busca por nome/CPF/RA/prontuário | Back | M02 RF07–09 | ☑️ | R-022 |
| 4.7 | Telas de pacientes e responsáveis (lista, busca, formulário, vínculos) | Front | M02 | ☑️ | R-023 |
| 4.8a | Troca da própria senha (back + tela "Minha conta") | Back + Front | M01 RF05 | ☑️ | R-024 |
| 4.8b | Bloquear/inativar usuário e redefinir senha pelo administrador | Back + Front | M01 RF03, RF05 | ☑️ | R-067 |

## Fase 5 — Acadêmico e pacientes (M03, M04)

| # | Etapa | Camada | Ref. | Status | Relatório |
|---|---|---|---|---|---|
| 5.1 | Períodos letivos e grupos (CRUD) | Back | [M03](modulos/m03-academico.md) RF10 | ☑️ (vale após a migração 001) | R-064 |
| 5.2 | Matrículas e troca de grupo (transação) | Back | M03 RF11, RN13 | ☑️ (vale após a migração 001) | R-064 |
| 5.3 | Telas acadêmicas (períodos, grupos, matrículas) | Front | M03 | ☑️ | R-066 |
| 5.4a | Aluno responsável: definir/trocar em transação, histórico, aviso `PACIENTE_ATRIBUIDO` + `GET /api/alunos/opcoes` | Back | [M04](modulos/m04-pacientes.md) RF12 | ☑️ | R-025 |
| 5.4b | Situação do paciente (alta, desligamento…) com histórico e motivo | Back | M04 RF14 | ☑️ (vale após a migração 001) | R-063 |
| 5.5a | Ficha do paciente: dados, responsáveis, aluno responsável (troca + histórico) | Front | M04 RF13 | ☑️ | R-023, R-026 |
| 5.5b | Ficha: situação do paciente e histórico de situação | Front | M04 RF14 | ☑️ | R-063 |

## Fase 6 — Agenda e atendimentos (M13 clínicas, M05) · *marco: secretária usando*

| # | Etapa | Camada | Ref. | Status | Relatório |
|---|---|---|---|---|---|
| 6.1 | Cadastro de clínicas (back + tela) | Back + Front | [M13](modulos/m13-sistema.md) RF49 | ☑️ (vale após a migração 001) | R-061 |
| 6.2 | Atendimentos: agendar, remarcar (gera novo), cancelar, clínicas envolvidas, filtro de escopo | Back | [M05](modulos/m05-agenda-e-atendimentos.md) RF15 | ☑️ | R-027 |
| 6.3 | Equipe do atendimento, registrar REALIZADO (exige SUPERVISIONOU), falta (justificada, quem/quando), contagem de faltas (C3) | Back | M05 RF16–18, RN19, RN22–24 | ☑️ (quem recebe EQUIPE_GERENCIAR: P2) | R-068 |
| 6.4 | Agenda dia/semana com filtros por clínica, professor e aluno (aluno vê só os seus) | Front | M05 RF19 | ☑️ | R-028 |
| 6.5a | Tela do atendimento: dados, clínicas, equipe (leitura), remarcar, cancelar | Front | M05 RF15 | ☑️ | R-029 |
| 6.5b | Tela do atendimento: montar equipe, realizar, registrar falta, alerta de faltas (destaque em 2) | Front | M05 RF16–18 | ☑️ (quem vê os botões: P2) | R-069 |

## Fase 7 — Documentos clínicos (M06–M09) · *marco: fluxo aluno → professor → Vivver*

| # | Etapa | Camada | Ref. | Status | Relatório |
|---|---|---|---|---|---|
| 7.1 | Núcleo de documentos clínicos: transições comuns, aprovação, auditoria `VIEW`, notificação `DOCUMENTO_*` gravada | Back | [documentos clínicos](modulos/transversal-documentos-clinicos.md) | ☑️ | R-030 |
| 7.2 | Modelos de texto (back + tela de cadastro) | Back + Front | M13 RF48 | ☑️ | R-031 |
| 7.3 | Evolução: criar/alterar com histórico na mesma transação, enviar, aprovar, autores (RF24) | Back | [M06](modulos/m06-evolucao.md) RF20, RF23–24 | ☑️ | R-032 |
| 7.4 | Tela da evolução: botões de modelo no cursor, **Copiar evolução**, aprovar, ver histórico | Front | M06 RF21–22 | ☑️ | R-033 |
| 7.5 | PTD: duas fases (planejamento/resultado), não bloqueia atendimento | Back | [M07](modulos/m07-ptd.md) RF26–28 | ☑️ | R-034 |
| 7.6 | Tela do PTD: colunas numeradas, resultado só após aprovar, levar resultado para a evolução (RF29) | Front | M07 | ☑️ | R-035 |
| 7.7 | Anamneses: API + validação do JSON contra o esquema (pacote de esquemas compartilhado) | Back | [M09](modulos/m09-anamneses.md) RF34–35 | ☑️ | R-037 |
| 7.8 | Motor de formulário no front: renderiza esquema, todos os tipos de campo, `origem` (pré-preenchimento), rascunho/enviar | Front | M09 RF36 | ☑️ | R-038 |
| 7.9 | Esquema `TRIAGEM_ADULTO` v1.0 (transcrição do PDF) | Front | M09 | ☑️ | R-039 |
| 7.10 | Esquema `TRIAGEM_INFANTIL_MO` v1.0 (inclui 29 figuras `lista_itens`) | Front | M09 | ☑️ | R-040 |
| 7.11 | Esquema `ANAMNESE_VOCAL` v1.0 | Front | M09 | ☑️ | R-041 |
| 7.12 | Esquema `ANAMNESE_LINGUAGEM_INFANTIL` v1.0 — seções 1 a 13 | Front | M09 | ☑️ | R-042 |
| 7.13 | Esquema `ANAMNESE_LINGUAGEM_INFANTIL` v1.0 — seções 14 a 26 | Front | M09 | ☑️ | R-042 |
| 7.14 | PTG: back + tela (um por paciente, aprovação) | Back + Front | [M08](modulos/m08-ptg.md) RF31 | ☑️ | R-036 |

## Fase 8 — Mídias, notificações, relatórios e configurações (M10–M13)

| # | Etapa | Camada | Ref. | Status | Relatório |
|---|---|---|---|---|---|
| 8.1 | Configurações (pasta raiz do Drive, link do Vivver): back + tela, com auditoria | Back + Front | M13 RF47 | ☑️ | R-043 |
| 8.2 | Cliente Google Drive com trava `DRIVE_ESCRITA_HABILITADA`; criar pasta com sequência por paciente (C7, transação) | Back | [M10](modulos/m10-midias-drive.md) RF39 | ☑️ (simulado; nome: P5; acesso ao Google: P8) | R-072 |
| 8.3 | Sessão de upload resumível + confirmação de envio + auditoria `MIDIA_ENVIADA` | Back | M10 RF38 | ☑️ (simulado) | R-073 |
| 8.4 | Envio de mídia na tela do atendimento (câmera/arquivo no celular, progresso, retomar) + abrir pasta no Drive | Front | M10 RF38, RF40 | ☑️ (simulado; envio real após P8) | R-074 |
| 8.5 | Notificações: serviço `notificar`, eventos ligados nos módulos, quadro (C8), marcar como lida | Back | [M11](modulos/m11-notificacoes.md) RF41–42 | ☑️ (lista final de eventos: P9) | R-048 |
| 8.6 | Quadro de notificações + indicador de "nova" no menu | Front | M11 | ☑️ | R-049 |
| 8.7 | Aviso manual para todos ou para um perfil (back + tela) | Back + Front | M11 RF43 | ☑️ (vale após a migração 001) | R-062 |
| 8.8 | Painel de pendências (C6, C6b, C6c) | Back | [M12](modulos/m12-relatorios.md) RF44 | ☑️ | R-044 |
| 8.9 | Painel inicial por perfil (professor, secretária, aluno) | Front | M12 | ☑️ | R-045 |
| 8.10 | Relatório de faltas por paciente e período (back + tela) | Back + Front | M12 RF45 | ☑️ | R-046 |
| 8.11 | Relatório de participação dos extensionistas + substituições (back + tela) | Back + Front | M12 RF46 | ☑️ | R-047 |
| 8.12 | Tela de permissões por perfil (coordenadora) | Back + Front | M01 RF04 | ☑️ (quem administra: P4) | R-070 |

## Fase 9 — Impressões no layout oficial (RNF09)

| # | Etapa | Camada | Ref. | Status | Relatório |
|---|---|---|---|---|---|
| 9.1 | Base de impressão: página A4, cabeçalho da clínica, `@media print`, botão Imprimir | Front | RNF09 | ☑️ | R-050 |
| 9.2 | Folha de evolução (C4) + página de participantes (C4b) | Back + Front | M06 RF25 | ☑️ | R-051 |
| 9.3 | Impressão do PTD (`modelo_ptd.pdf`) | Front | M07 RF30 | ☑️ | R-052 |
| 9.4 | Impressão do PTG (`modelo_ptg.pdf`) | Front | M08 RF33 | ☑️ | R-053 |
| 9.5 | Impressão das anamneses a partir do esquema (as 4) | Front | M09 RF37 | ☑️ | R-054 |

## Fase 10 — PWA e mobile

| # | Etapa | Camada | Ref. | Status | Relatório |
|---|---|---|---|---|---|
| 10.1 | Revisão de todas as telas em 360px (listas em cartões, toques, teclado numérico) | Front | RNF01 | ☑️ (auditoria de código; conferir no celular) | R-057 |
| 10.2 | PWA: aviso de nova versão, tela offline amigável, ícones finais | Front | RNF01 | ☑️ (ícones finais: aguardam o logo da clínica) | R-055 |
| 10.3 | Compressão de vídeo/áudio antes do envio | Front | M10 | 🔒 P10 | |

## Fase 11 — Pré-deploy

| # | Etapa | Camada | Ref. | Status | Relatório |
|---|---|---|---|---|---|
| 11.1 | Segurança: checklist de [seguranca.md](seguranca.md) (rate limit, headers, CORS, segredos, índices P16) | Back | seguranca.md | ☑️ (índices: P16, com dados reais) | R-056 |
| 11.2a | Revisão LGPD: `VIEW` em todas as aberturas de dado clínico (atendimento, responsável, listas com conteúdo clínico) | Back | [auditoria](modulos/transversal-auditoria-lgpd.md) | ☑️ | R-071 |
| 11.2b | Política de retenção e exclusão (por quanto tempo guardar, quem autoriza apagar) | Back + Banco | P12 | 🔒 P12 | |
| 11.3 | Carga inicial real: usuários, clínicas, modelos de texto (SQL proposto para o dono) | Banco | — | ⏳ | |
| 11.4 | Deploy (servidor a definir com a UNIVALE), HTTPS, backup | Dono + Back | — | ⏳ | |

## Fase 12 — Visual moderno (pedido do dono em 17/11)

| # | Etapa | Camada | Ref. | Status | Relatório |
|---|---|---|---|---|---|
| 12.1 | Cabeçalho de fora a fora (marca; avisos, tema e menu do usuário à direita), menu lateral limpo, sombras e cantos novos, janela modal no centro com fundo translúcido desfocado | Front | ADR-18 | ☑️ | R-078 |
| 12.3 | Menu no estilo do protótipo: lateral escuro e recolhível, grupos (Principal, Gestão clínica, Gestão acadêmica, Administração), ícones próprios, trilha no cabeçalho, atalhos Alunos/Professores/Secretaria/Matrículas/Períodos; cor principal = azul da marca | Front | ADR-21 | ☑️ | R-081 |
| 12.4 | Tela de Responsáveis (lista, Ver, Editar, Inativar, pacientes vinculados) | Back + Front | análise do protótipo | ☑️ | R-082 |
| 12.5 | Agenda: visão Lista e Mês (com "+" no dia), janela de novo atendimento com resumo | Front | análise do protótipo | ☑️ (equipe continua na tela do atendimento) | R-083 |
| 12.6 | Dashboard da coordenação/secretaria: cartões e gráficos (atendimentos por mês e por situação) | Back + Front | análise do protótipo | ☑️ | R-084 |
| 12.7 | Grupos em cartões com membros; pacientes com local físico (CPF sai da lista) | Back + Front | análise do protótipo | ☑️ | R-085 |
| 12.13 | CRUD dos cadastros para professor/coordenação e secretaria (migração 005); conteúdo em 80% centralizado; trilha no cabeçalho com destaque; barra de filtros única (cartão) com resumo e Lista/Cartões em todas as listas de cadastro | Banco + Front | ADR-25, ADR-26 | ☑️ (migração 005 executada em 18/11) | R-090 |
| 12.14 | Relatórios: abas em destaque ("Pacientes" e "Extensionistas"), período De/Até dentro do cartão de filtros, busca ocupando o espaço livre; mesmo padrão nas abas do Acadêmico e em todas as barras de filtro | Front | ADR-26 | ☑️ | R-091 |
| 12.15 | Prontuário opcional e Instagram (migração 006); parentesco em lista fechada; responsáveis (vários) e aluno responsável escolhidos em janela com a lista; anamnese preenchida na própria ficha (seções que abrem/fecham, etiquetas de tipo, descartar a não salva, inativar a salva com motivo) | Banco + Back + Front | ADR-27 | ☑️ (migração 006 executada em 18/11) | R-092 |
| 12.16 | Menu "Atendimentos" (abaixo de Agenda): lista das consultas com busca, situação, período, Lista/Cartões e acesso à ficha; seções Equipe, Mídias, Evolução e PTD do atendimento abrem e fecham (`Card retratil`) | Front | ADR-26 | ☑️ | R-096 |
| 12.16b | Confirmação antes de o botão de modelo de texto apagar texto escrito à mão (pedido do dono em 18/11) | Front | — | ☑️ | R-097 |
| 12.15b | Mesmo seletor em janela em Novo atendimento (paciente), Equipe do atendimento (professor/aluno) e Matrícula (aluno) | Front | ADR-27 | ☑️ | R-101 |
| 12.12 | Detalhes do protótipo: setinha de recolher ao lado da marca, cabeçalho fino só sobre o conteúdo com o nome da tela, trilha no começo do conteúdo, conteúdo alinhado à esquerda e na largura | Front | ADR-23 | ☑️ | R-089 |
| 12.11 | Paleta, cartões, sombras, etiquetas e gráficos no padrão do protótipo (barras agrupadas + rosca); dashboard com próximos atendimentos e botões Novo aluno/paciente/atendimento | Front | ADR-24 | ☑️ | R-088 |
| 12.10 | Menu escuro de altura inteira (marca no topo, recolher no rodapé), cabeçalho só sobre o conteúdo — como no protótipo | Front | ADR-23 | ☑️ | R-087 |
| 12.9 | Alunos, Professores, Secretaria e Toda a equipe visíveis para todos, exceto alunos: professores **só consultam** (permissão `EQUIPE_VER`) | Banco + Back + Front | ADR-22 | ☑️ (migração 004 executada) | R-086 |
| 12.8 | **Exames dentro das clínicas:** catálogo de exames (CRUD) e vínculo clínica × exame no cadastro da clínica | Banco + Back + Front | ADR-20 | ☑️ (migração 003 executada) | R-080 |
| 12.2 | Padrão de listas: lista ao entrar + "Novo", ícones Ver/Editar/Excluir(=inativar), cadastro e edição em janela modal em todas as telas de cadastro | Front | ADR-19 | ☑️ | R-079 |

## Fase 13 — Relatórios completos e BI (pedido do dono em 18/11)
Catálogo proposto em [m12-relatorios.md](modulos/m12-relatorios.md#catálogo-proposto-fase-13). Todo relatório: filtros na tela, Lista/Cartões, **Imprimir / PDF** na mesma folha oficial.

| Etapa | Entrega | Camada | Ref. | Status | Relatório |
|---|---|---|---|---|---|
| 13.1 | Base: catálogo de relatórios, impressão/PDF única (`/imprimir/relatorios`), relatório **Atendimentos do período** (números por situação + lista, até 400 dias); Faltas e Extensionistas imprimíveis | Back + Front | ADR-28 | ☑️ | R-097 |
| 13.2 | Atendimentos: por clínica, por professor, por dia da semana/horário; remarcações e cancelamentos com motivo | Back + Front | ADR-28 | ☑️ | R-102 |
| 13.3 | Pacientes: por situação (com aluno responsável), novos no período, sem atendimento há X dias, faixa etária | Back + Front | ADR-28 | ☑️ | R-103 |
| 13.4 | Acadêmico: pacientes por aluno (carga), matrículas por grupo/período, alunos sem paciente | Back + Front | ADR-28 | ☑️ | R-104 |
| 13.5 | Documentos clínicos: pendências por aluno/professor, tempo até aprovação, anamneses por tipo e inativadas, evoluções atrasadas | Back + Front | ADR-28 | ☑️ | R-105 |
| 13.6 | BI: painel do período com gráficos (imprimível) e comparação com o período anterior; aba "Visão geral" | Front | ADR-28 | ☑️ | R-106 |
| 13.6b | Exportação **CSV/Excel** dos relatórios (para BI externo, ex.: Power BI) — aguarda decisão do dono (LGPD: dados de pacientes saem do sistema) | Front | ADR-28 | ⏳ decisão | — |
| 13.7 | Relatórios: tabela na tela igual à folha (padrão) + "Gráficos e detalhes"; folha em pé ou deitada; sem folha em branco | Front | ADR-28 | ☑️ | R-108 |
| 13.8 | Relatórios: escolher colunas (caixinhas; tela e impressão iguais) + dados completos (responsáveis, contatos, equipe do atendimento) | Front + Back | ADR-28 | ☑️ | R-110 |
| 13.9 | Botão Agendar na ficha; RA do aluno opcional (migração 007); professor agenda/registra falta (migração 008, opcional — P1); em pé/deitada em todas as impressões | Front + Back | ADR-25, ADR-28 | ☑️ (007 e 008 executadas) | R-111 |
| 13.10 | Logomarcas da UNIVALE e da clínica por link (Configurações); página Sobre e suporte com créditos e chamado por e-mail/WhatsApp | Front + Back | ADR-29 | ☑️ | R-112 |
| 13.11 | Nome do sistema/clínica configuráveis; A−/A+ só da letra; fundo da tela de entrada (cor, modelos, imagem com desfoque/camada, quadro vidro/plástico); correção da rolagem travada pelas janelas | Front + Back | ADR-30 | ☑️ | R-113 |
| 13.12 | WhatsApp com um clique: motivo (lembrete, confirmação, remarcação, falta, contato), consulta e texto pronto; textos em Configurações | Front + Back | ADR-31 | ☑️ | R-114 |
| 13.12b | Suporte e créditos só após o login (sem dados do responsável técnico na tela de entrada) | Front + Back | ADR-29 | ☑️ | R-115 |
| 13.13 | Folha do relatório: tabela encolhe a letra (até 6 px) para caber 100% na largura | Front | ADR-28 | ☑️ | R-116 |
| 13.14 | Tela Técnico (perfil TECNICO): credenciais do Google cifradas no banco, envio real ao Drive e Testar conexão | Front + Back + Banco | ADR-32 | ☑️ (aguarda migração 009 e CONFIG_CHAVE) | R-117 |

## Futuro 💭
- Subpasta do Drive por paciente (P5).
- Permissões individuais por pessoa (exceções ao perfil).
- Sugestão de alterações/objetivos dos PTDs no PTG (RF32, prioridade B).
- Integração com o Vivver, se um dia houver API.
