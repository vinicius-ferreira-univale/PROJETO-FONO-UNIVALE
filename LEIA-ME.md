# Kit harness — padrão Ser Chic

Leva para qualquer projeto o jeito de trabalhar do ERP Ser Chic Fitness: HARNESS.md, docs por assunto, relatório a cada prompt,
etapas validadas pelo dono, banco e sistemas em produção sob controle do dono, hook e skills em `.claude/`.

## Onde está
`C:\Users\Patrick\.claude\skills\iniciar-harness\` — é uma *skill pessoal* do Claude Code: vale em **todos** os projetos deste computador.

| Arquivo | Para quê |
|---|---|
| `SKILL.md` | O roteiro que o Claude segue (diagnóstico → perguntas → estrutura → documentação → R-000/R-001 → parar) |
| `modelos/` | Os arquivos-modelo que vão para o projeto (HARNESS, docs, database, `.claude/`) |
| `modelos/convencoes-node-react.md` | Convenções de código da stack do ERP (Express + React/Tailwind) |
| `PROMPT-CHAT-CLAUDE.md` | Versão para o chat do claude.ai (instruções de Projeto) |

## Como usar

**No Claude Code (VS Code ou terminal), dentro da pasta do projeto:**
1. Coloque a documentação que você já tem em `docs/legado/` (PDF, Word, Markdown — técnica e não técnica).
2. Digite `/iniciar-harness` e diga, por exemplo:
   *"Projeto existente, começado com outra IA. Minha documentação está em docs/legado. Quero revisar e seguir o padrão do ERP."*
3. O Claude faz o diagnóstico, faz as perguntas, cria o ponto de restauração, monta a estrutura, traduz a sua documentação
   para `docs/modulos/` e `docs/SPEC.md`, escreve o R-000 (análise) e o R-001, propõe as fases e **para** para você validar.

**No chat do claude.ai:** siga as instruções de `PROMPT-CHAT-CLAUDE.md` (Projeto + instruções coladas), ou envie o
`iniciar-harness.zip` em Configurações → Capacidades → Skills.

## Manter o padrão atualizado
Quando o ERP ganhar uma regra nova que deve valer em todos os projetos, atualize o modelo correspondente aqui
(`modelos/HARNESS.md` ou `modelos/convencoes-node-react.md`). Projetos já iniciados não mudam sozinhos: peça ao Claude para
"comparar o HARNESS.md deste projeto com o modelo do kit e propor o que falta".
