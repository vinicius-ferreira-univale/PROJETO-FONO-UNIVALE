---
name: iniciar-harness
description: Monta (ou adota) o padrão de desenvolvimento Ser Chic num projeto — HARNESS.md, CLAUDE.md/AGENTS.md, docs (SPEC, roadmap, decisões, backlog, segurança, módulos, relatórios), skills e hook de relatório em .claude/. Use ao iniciar um projeto novo, ao revisar/reestruturar um projeto começado por outra IA ou ferramenta, ou quando o dono pedir "seguir o mesmo padrão do ERP". Também traduz documentação existente (técnica e não técnica) para a estrutura de docs.
---

# Iniciar harness — padrão Ser Chic

Este roteiro instala no projeto atual o mesmo jeito de trabalhar do ERP Ser Chic Fitness: **regras explícitas (HARNESS.md),
documentação por assunto (docs/), relatório a cada prompt, uma etapa por vez com validação do dono, banco e sistemas em produção
sob controle do dono.** Os modelos ficam em `modelos/` (ao lado deste arquivo). Os textos marcados `{{ASSIM}}` são preenchidos com o projeto.

> Tudo em português, linguagem simples com o dono. O dono decide regra de negócio; o agente propõe e pergunta.

## 1. Diagnóstico (só leitura)
Antes de qualquer arquivo, descubra o que já existe:
- Tem `git`? Qual branch, há alterações não commitadas?
- Tem código? Stack (package.json, requirements, composer…), estrutura de pastas, banco (schema, migrations, ORM), integrações externas
  (APIs de loja, pagamento, nota fiscal, mensagens), `.env` versionado.
- Tem documentação? (README, pastas `docs/`, PDFs, arquivos soltos, `CLAUDE.md`/`AGENTS.md`/`.cursorrules` de outra ferramenta.)
- Já existe `HARNESS.md`? Se existir, **não recrie**: só complete o que faltar.

Defina o **modo**:
- **A — Projeto novo** (sem código ou quase nada).
- **B — Projeto existente** (já começou, inclusive com outra IA): precisa de revisão antes de construir.

## 2. Perguntas ao dono (uma rodada só, só o que muda o resultado)
Use AskUserQuestion quando disponível. Pergunte apenas o que o diagnóstico não respondeu:
1. Nome do projeto e o que ele é **em uma linha**; para quem (dono, equipe, clientes).
2. Onde está a documentação que o dono já tem (técnica e não técnica) — se ainda não estiver no repositório, peça para colocar em `docs/legado/`.
3. Banco de dados: existe? **Quem executa mudanças** (padrão: só o dono — regra 1)?
4. Sistemas externos **em produção** que o projeto pode alterar (loja, pagamentos, nota fiscal, mensagens)? Precisam de trava de escrita?
5. Branch de trabalho (padrão: `reestruturacao` no modo B, `desenvolvimento` no modo A) e se pode commitar (padrão: commit por etapa, sem push).
6. Stack: manter a atual (modo B) ou usar a padrão Ser Chic — Node.js/Express + MySQL + React/Vite/Tailwind, PWA mobile-first (modo A)?

## 3. Ponto de restauração (modo B)
Com a confirmação do dono: criar a branch de trabalho e um commit "como está" de tudo que estiver pendente, **antes** de mexer.
Nunca apagar nem reescrever histórico. `.env` e chaves que já estiverem versionados: anotar em `docs/seguranca.md`, não "consertar" agora.

## 4. Montar a estrutura
Copie os modelos para a raiz do projeto, preenchendo os `{{...}}` e **removendo o que não se aplica** (sem banco → sem regra 1,
sem `database/` e sem a skill `nova-migracao`; sem sistema externo em produção → sem a regra 6):

```
HARNESS.md                       ← modelos/HARNESS.md
CLAUDE.md                        ← modelos/CLAUDE.md   (só "@HARNESS.md")
AGENTS.md                        ← modelos/AGENTS.md
docs/SPEC.md                     ← modelos/docs/SPEC.md
docs/roadmap.md                  ← modelos/docs/roadmap.md
docs/decisoes.md                 ← modelos/docs/decisoes.md
docs/backlog.md                  ← modelos/docs/backlog.md
docs/seguranca.md                ← modelos/docs/seguranca.md
docs/modulos/<modulo>.md         ← modelos/docs/modulos/_modelo.md (um por módulo de negócio)
docs/relatorios/README.md        ← modelos/docs/relatorios/README.md
docs/legado/                     ← documentação antiga, intacta (modo B)
database/README.md               ← modelos/database/README.md  (+ database/migrations/)
.claude/settings.json            ← modelos/claude/settings.json
.claude/hooks/exigir-relatorio.js← modelos/claude/hooks/exigir-relatorio.js
.claude/skills/novo-relatorio/SKILL.md ← modelos/claude/skills/novo-relatorio/SKILL.md
.claude/skills/nova-migracao/SKILL.md  ← modelos/claude/skills/nova-migracao/SKILL.md
```

- **Convenções de código** (seção do HARNESS.md): se a stack for Node/Express + React/Tailwind, use `modelos/convencoes-node-react.md`.
  Outra stack: escreva convenções equivalentes com os mesmos princípios (camadas routes→controller→service→repository; erros e respostas
  num formato único; validação declarativa; SQL parametrizado; componentes base reutilizados; dados do servidor por uma lib de cache;
  mobile-first) e marque como **proposta** para o dono validar.
- `.gitignore`: garantir `.env`, `docs/infra/` e `.claude/settings.local.json`.

## 5. Documentação existente → estrutura (modo B, ou modo A quando o dono trouxer documentos)
1. **Guarde os originais** em `docs/legado/` sem editar (são a fonte; citar de lá).
2. **Documentação não técnica** (processos, fluxos, exemplos, como funciona): vira as regras de negócio em `docs/modulos/<modulo>.md`
   — um arquivo por assunto do negócio. Preserve os **exemplos do dono** (são o melhor teste de entendimento). Termos do negócio → glossário do SPEC.
3. **Documentação técnica** (arquitetura, banco, APIs): vira `docs/SPEC.md` §4 (arquitetura) e o que cada módulo usa no seu documento.
4. **Compare documentação × código real.** O que o código faz diferente do documento, o que está documentado e não existe,
   o que existe e não está documentado → cada item vira uma linha `B-NN` em `docs/backlog.md`. Não corrija nada ainda.
5. Ambiguidade ou contradição entre documentos → **pergunta ao dono** (lista "Perguntas em aberto" no R-000), nunca escolha sozinho.

## 6. Relatórios iniciais
- **R-000 — Análise inicial** (sem alterar código): arquitetura real, estado do código (compila? sobe?), bugs funcionais (B-NN),
  segurança (vai para `docs/seguranca.md`), padronização, aderência à documentação, perguntas em aberto e **proposta de fases**.
  No modo A: R-000 = definição inicial (visão, princípios, módulos, stack, fases).
- **R-001 — Harness e documentação inicial**: o que foi criado no passo 4 e 5.
- `docs/roadmap.md` com as fases propostas. Sequência típica do modo B (a mesma do ERP):
  0 ponto de restauração · 1 organização/docs · 2 backend por módulos + padrões · 3 frontend por features + componentes base ·
  4 PWA/mobile · 5.x funcionalidades, uma por etapa · 6 pré-deploy (segurança, usuários/permissões, deploy).
- Commit único na branch de trabalho (o hook exige o relatório), mensagem `chore(fase-0-1): harness e documentacao inicial`.

## 7. Parar
Apresente ao dono, em linguagem simples: o que foi criado, o diagnóstico em 5–10 linhas, as perguntas em aberto e as fases propostas.
**Não comece a Fase 2** — aguarde a validação explícita (regra 2).
