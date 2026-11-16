# HARNESS — como trabalhar neste repositório

> **Harness** = o conjunto de regras, convenções e automações que guiam quem desenvolve aqui — o agente de IA **e** as pessoas.
> Este arquivo define **como** trabalhar. O **quê** construir está em [docs/SPEC.md](docs/SPEC.md) (índice: roadmap, decisões,
> backlog, segurança e um documento por módulo em `docs/modulos/`). O histórico do que já foi feito está em [docs/relatorios/](docs/relatorios/).
>
> Para ferramentas de IA: o Claude Code só carrega sozinho um arquivo chamado `CLAUDE.md`; por isso o [CLAUDE.md](CLAUDE.md) da raiz
> apenas importa este arquivo (`@HARNESS.md`). O [AGENTS.md](AGENTS.md) faz o mesmo para outras ferramentas (Cursor, Codex…).
> **Edite sempre este arquivo**, nunca os dois atalhos.

## Projeto em uma linha
{{PROJETO_EM_UMA_LINHA}}

## Regras inegociáveis
1. **Banco de dados é do dono.** O agente NÃO executa SQL, migrations, scripts de carga nem altera schema/dados.
   Quando o código exigir mudança no banco, criar **um arquivo de migração** `database/migrations/NNN_descricao.sql`
   com o cabeçalho padrão (`Status: Proposta`), adicionar a linha no índice de [database/README.md](database/README.md)
   e avisar o dono. Ler `database/schema.sql` é permitido; editar seu conteúdo, não. Atualizar o status/execução de uma
   migração só quando o dono informar que executou.
2. **Uma fase/etapa por vez.** Ao concluir, parar e aguardar validação explícita do dono antes de seguir.
3. **Relatório a cada prompt.** Todo prompt que alterar o projeto gera um relatório em `docs/relatorios/`
   (modelo em [docs/relatorios/README.md](docs/relatorios/README.md)) e atualiza o índice desse README.
   Atualizar também o documento do assunto: status da etapa em `docs/roadmap.md`, decisão nova em `docs/decisoes.md`,
   problema/melhoria em `docs/backlog.md`, regra de um módulo em `docs/modulos/<modulo>.md`; `docs/SPEC.md` só para visão,
   princípios e arquitetura.
4. **Foco em produção, poucos testes.** Validar só o mínimo para não quebrar ({{VERIFICACAO_MINIMA — ex.: build do front, `node --check`/`require` dos módulos do back}}).
   Não criar suítes de teste nem rodar validações longas sem pedido.
5. **Segurança e deploy ficam para a fase pré-deploy** (ver `docs/roadmap.md` e `docs/seguranca.md`). Não bloquear trabalho por isso,
   mas nunca versionar arquivos de `docs/infra/` nem adicionar novos segredos ao git.
6. **Sistemas externos em produção.** {{SISTEMAS_EXTERNOS — ex.: "A loja Nuvemshop está em produção."}} Toda escrita neles passa pela
   trava do cliente da integração (`{{ARQUIVO_DA_TRAVA}}`), ligada por chave no `.env` que **só o dono** liga ou desliga. O agente nunca
   contorna a trava nem chama a API por fora dela. Função nova que escreve no sistema externo checa a trava e, desligada, simula só no banco próprio.
   Integrações acionadas manualmente (botão na tela) não são automatizadas sem pedido.
7. Commits: um commit por fase/etapa concluída na branch `{{BRANCH}}`, sem push.

## Fluxo de uma etapa (resumo)
1. Ler o pedido; conferir a etapa em [docs/roadmap.md](docs/roadmap.md) e o documento do módulo em `docs/modulos/`.
2. Dúvida que muda o resultado (regra de negócio, onde guardar dado, o que o sistema externo permite) → perguntar ao dono antes de construir.
3. Precisa de banco → proposta de migração (skill `nova-migracao`) e esperar o dono executar.
4. Implementar seguindo as convenções abaixo; verificar o mínimo.
5. Relatório + documentos do assunto (skill `novo-relatorio`), commit único da etapa.
6. Parar e esperar a validação do dono.

## Como falar com o dono
- Português claro, sem jargão; o dono é quem conhece o negócio, não necessariamente o código.
- Exemplos concretos do dia a dia ("uma venda de 2 peças no Pix") valem mais que descrição técnica.
- Quando houver opções, recomendar uma e dizer por quê. Decisão tomada vira linha em `docs/decisoes.md`.
- Ao terminar, dizer o que o dono precisa fazer (testar, executar migração, validar) em checklist.

## Automação do harness (`.claude/`)
| Arquivo | O que faz |
|---|---|
| [.claude/settings.json](.claude/settings.json) | Configuração do projeto para o Claude Code (hooks). Versionado: vale para todo o time. |
| [.claude/hooks/exigir-relatorio.js](.claude/hooks/exigir-relatorio.js) | Antes de qualquer `git commit` do agente, exige um relatório `docs/relatorios/R-*.md` novo ou alterado; sem ele, o commit é bloqueado (regra 3). |
| [.claude/skills/nova-migracao/](.claude/skills/nova-migracao/SKILL.md) | Roteiro para propor mudança de banco: arquivo `database/migrations/NNN_*.sql` com cabeçalho padrão + índice (regra 1). |
| [.claude/skills/novo-relatorio/](.claude/skills/novo-relatorio/SKILL.md) | Roteiro do relatório de cada prompt e da atualização dos documentos do assunto (regra 3). |

As skills também servem de checklist para pessoas: o passo a passo está escrito em português em cada `SKILL.md`.
Configurações pessoais (não versionadas) vão em `.claude/settings.local.json`.

## Estrutura do repositório
```
{{ESTRUTURA — ex.:
backend/    API Node.js (Express, mysql2)                     → npm run dev:back
frontend/   React + Vite + Tailwind (PWA)                     → npm run dev:front}}
database/   schema.sql (dump do dono) + migrations/ + README.md  → o agente só propõe; quem executa é o dono
docs/       SPEC.md (índice), roadmap, decisoes, backlog, seguranca, modulos/, relatorios/, legado/
            (+ infra/ local, fora do git)
.claude/    automação do harness: settings.json (hooks), hooks/, skills/
HARNESS.md  este arquivo · CLAUDE.md e AGENTS.md = atalhos para as ferramentas de IA
```

## Convenções de código
**Gerais**
- Idioma: domínio do negócio em **português**; espelho de sistemas externos com os **mesmos nomes da API** deles (em geral inglês).
- Comentários em português, curtos, só quando explicam o "porquê".

{{CONVENCOES_DA_STACK — copiar de convencoes-node-react.md ou escrever as equivalentes}}
