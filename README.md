<<<<<<< HEAD
# APP FONO — Clínica-Escola de Fonoaudiologia UNIVALE
=======
# PROJETO-FONO-UNIVALE
>>>>>>> 21faa05c4859bc3ec4150b344beb7285698b7bde

Sistema web (PWA) para a clínica-escola: **agenda**, **prontuário**, **documentos clínicos com aprovação do professor**
(evolução, PTD, PTG, anamneses) e **mídias no Google Drive**. A evolução aprovada é copiada para o Vivver (SUS).
Projeto de extensão do curso de Sistemas de Informação.

> **Situação:** documentação e banco especificados; código ainda não iniciado. Próxima etapa: ver [docs/roadmap.md](docs/roadmap.md).

## Por onde começar

| Se você vai… | Leia |
|---|---|
| Entender o projeto em 5 minutos | [docs/SPEC.md](docs/SPEC.md) — contexto, atores, escopo, módulos, arquitetura, glossário |
| Saber **como trabalhar** aqui (pessoas e IA) | [HARNESS.md](HARNESS.md) |
| Ver o que vem a seguir / pedir a próxima etapa | [docs/roadmap.md](docs/roadmap.md) — uma etapa = um prompt |
| Implementar um módulo | `docs/modulos/mNN-*.md` — requisitos, regras, fluxos, permissões e aceite |
| Mexer no banco | [database/README.md](database/README.md) (o agente só propõe migrações) |
| Saber o que falta a clínica responder | [docs/pendencias.md](docs/pendencias.md) |
| Implementar um formulário clínico | [docs/modulos/m09-anamneses.md](docs/modulos/m09-anamneses.md) + PDFs em [docs/legado/formularios/](docs/legado/formularios/) |

## Mapa do repositório

```
APP FONO/
├── README.md                 ← você está aqui
├── HARNESS.md                ← regras, convenções e fluxo de trabalho (CLAUDE.md e AGENTS.md apontam para ele)
├── .claude/                  ← hook (bloqueia commit sem relatório) e skills: novo-relatorio, nova-migracao
├── database/
│   ├── 01_schema.sql         ← fonte da verdade do banco
│   ├── 02_seed_dev.sql       ← dados fictícios de desenvolvimento
│   ├── 03_consultas_apoio.sql← consultas C1–C8 usadas pela API
│   ├── dicionario-de-dados.md, der.mmd  ← gerados a partir do schema
│   └── migrations/           ← PENDING/ (falta rodar) · APPROVED/ (já executadas)
├── docs/
│   ├── SPEC.md               ← índice + visão + arquitetura + glossário
│   ├── roadmap.md            ← fases e etapas (prompts)
│   ├── decisoes.md           ← decisões + ADR-01..11
│   ├── pendencias.md         ← perguntas para a clínica (P-NN)
│   ├── backlog.md            ← problemas conhecidos (B-NN)
│   ├── seguranca.md          ← checklist pré-deploy + LGPD
│   ├── modulos/              ← um arquivo por módulo (M01–M13 + 2 transversais)
│   ├── relatorios/           ← R-NNN, um por prompt que altera o projeto
│   └── legado/               ← fontes originais da clínica (PDFs e reunião) — não editar
├── backend/                  ← (Fase 2) API Node + Express
└── frontend/                 ← (Fase 3) React + Vite + Tailwind (PWA)
```

## Como os documentos se ligam

```mermaid
flowchart TB
  R[README] --> H[HARNESS<br/>como trabalhar]
  R --> S[SPEC<br/>o quê e por quê]
  H --> RM[roadmap<br/>etapa = prompt]
  S --> MOD[modulos/mNN<br/>RF · RN · fluxo · aceite]
  RM -->|coluna Ref.| MOD
  MOD --> P[pendencias<br/>P-NN]
  MOD --> DB[(database/<br/>01_schema.sql)]
  MOD --> L[legado/formularios<br/>PDFs oficiais]
  RM --> REL[relatorios/R-NNN]
  REL --> D[decisoes]
  REL --> B[backlog B-NN]
```

**Regra de ouro contra duplicação:** cada informação mora em **um** lugar. Requisitos e regras ficam no módulo; perguntas em
`pendencias.md`; decisões em `decisoes.md`; estrutura do banco no `01_schema.sql`. Os outros documentos apenas apontam.

## Stack
Node.js + Express · MySQL 8 · React + Vite + Tailwind + TanStack Query · PWA · Google Drive API. Detalhes em [SPEC §4](docs/SPEC.md#4-arquitetura).
