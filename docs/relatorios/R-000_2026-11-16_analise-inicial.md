# R-000 — Análise inicial do projeto

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | — (diagnóstico, sem alterações) |
| Branch / commit | desenvolvimento / 9b37321 (estado recebido) |
| Status | Concluído |

## Pedido
Analisar toda a documentação e os arquivos do projeto, onde estavam misturados os arquivos-padrão de inicialização (kit harness Ser Chic)
e os documentos gerados no chat do Claude após a análise e a construção do modelo; reestruturar sem ambiguidade nem redundância,
organizar visualmente e criar o planejamento de fases (backend e frontend) em etapas pequenas, uma por prompt.

## Documentação recebida
- `docs/00`–`11` (chat do Claude) — técnica e não técnica — visão, glossário, requisitos, regras, modelo de dados, fluxos, permissões, integrações, formulários, ADRs, pendências, módulos.
- `database/01_schema.sql` (v8 no recebimento; **v9 em edição pelo dono durante a análise**), `02_seed_dev.sql`, `03_consultas_apoio.sql`, `der.mmd/png`.
- `referencias/formularios/*.pdf` (7 formulários oficiais) e `referencias/reuniao/` (notas, respostas Q1–Q18, modelo v1) — fontes da clínica.
- `SKILL.md`, `LEIA-ME.md`, `PROMPT-CHAT-CLAUDE.md`, `modelos/` — cópias do kit harness (a SKILL.md era uma versão mais antiga da que está em `~/.claude/skills/iniciar-harness`).

## Resultado
- **Arquitetura real:** não há código. Stack do backend estava "a definir (NestJS ou Express)" → decidido: padrão Ser Chic (Express).
- **Estado:** pasta sem git (criado neste prompt). Documentação de boa qualidade e consistente entre si; o banco v8 foi testado em MariaDB.
- **Redundâncias encontradas:** duas estruturas de documentação concorrentes (numerada 00–11 × harness SPEC/modulos/roadmap);
  dois "backlogs" com sentidos diferentes (`11-modulos-e-backlog` = plano de módulos; harness `backlog` = problemas); dois registros de decisões
  (ADRs × tabela do harness); kit do harness duplicado no projeto; README da raiz misturando visão e instruções de banco.
- **Documentação × banco:** a v9 mudou nomes de tabela e não tem seed — dicionário, DER, seed e consultas ficaram em v8. Itens B-01 a B-13 em [backlog](../backlog.md).
  Mais relevantes: consultas e seed incompatíveis com a v9 (B-02, B-03); faltam códigos de permissão para cadastros de equipe, acadêmico, clínicas, situação do paciente e aviso manual (B-12);
  FK `ON DELETE CASCADE` no histórico de situação contra a regra "nada clínico é apagado" (B-10).
- **Segurança:** sem segredos versionados; seed com senhas marcadoras; credenciais do Google previstas fora do repo → [seguranca.md](../seguranca.md).
- **Padronização:** exemplo de guard NestJS nos docs (ajustado para Express); exemplo de esquema de formulário em TypeScript (ajustado para JS).

## Perguntas em aberto
- [ ] P1–P16 em [pendencias.md](../pendencias.md). As que bloqueiam primeiro: P11/P14 (etapa 4.4), P3 (5.4), P2 (6.3), P6 (7.3), P13 (7.5).
- [ ] Dono: avisar quando a v9 do schema estiver fechada (libera as etapas 1.2 e 1.3).

## Proposta de fases
0–1 organização e banco v9 · 2 fundação backend · 3 fundação frontend · 4 acesso e cadastros · 5 acadêmico e pacientes ·
6 agenda e atendimentos · 7 documentos clínicos · 8 mídias, notificações, relatórios · 9 impressões · 10 PWA/mobile · 11 pré-deploy.
Detalhe em [roadmap.md](../roadmap.md) (≈ 75 etapas, uma por prompt).

## Ação necessária do dono
- [ ] Validar a estrutura e as fases.
- [ ] Responder/levar à clínica as perguntas bloqueantes.
