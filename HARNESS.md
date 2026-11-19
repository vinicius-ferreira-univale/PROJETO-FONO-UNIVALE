# HARNESS — como trabalhar neste repositório

> **Harness** = o conjunto de regras, convenções e automações que guiam quem desenvolve aqui — o agente de IA **e** as pessoas.
> Este arquivo define **como** trabalhar. O **quê** construir está em [docs/SPEC.md](docs/SPEC.md) (índice: roadmap, decisões,
> backlog, pendências, segurança e um documento por módulo em `docs/modulos/`). O histórico do que já foi feito está em [docs/relatorios/](docs/relatorios/).
>
> Para ferramentas de IA: o Claude Code só carrega sozinho um arquivo chamado `CLAUDE.md`; por isso o [CLAUDE.md](CLAUDE.md) da raiz
> apenas importa este arquivo (`@HARNESS.md`). O [AGENTS.md](AGENTS.md) faz o mesmo para outras ferramentas (Cursor, Codex…).
> **Edite sempre este arquivo**, nunca os dois atalhos.

## Projeto em uma linha
**APP FONO** — sistema web (PWA) da Clínica-Escola de Fonoaudiologia da UNIVALE: agenda, prontuário, documentos clínicos
com aprovação do professor (evolução, PTD, PTG, anamneses) e mídias no Google Drive. Projeto de extensão do curso de Sistemas de Informação.

**Papéis:** o **dono** (responsável técnico do projeto) valida cada etapa e leva as dúvidas à clínica. As **regras de negócio vêm da clínica**
(professora coordenadora). O agente propõe e pergunta; nunca decide regra clínica sozinho.

## Regras inegociáveis
1. **Banco de dados é do dono.** O agente NÃO executa SQL, migrations, scripts de carga nem altera schema/dados.
   Quando o código exigir mudança no banco, criar **um arquivo de migração** `database/migrations/PENDING/NNN_descricao.sql`
   com o cabeçalho padrão (`Status: Proposta`), adicionar a linha no índice de [database/README.md](database/README.md)
   e avisar o dono. **`PENDING/` = falta rodar; `APPROVED/` = já executada.** Quando o dono informar que executou, mover o arquivo
   para `APPROVED/` (`git mv`) e atualizar cabeçalho e índice. Ler `database/01_schema.sql` é permitido; editar seu conteúdo, não. Atualizar o status/execução de uma
   migração só quando o dono informar que executou.
2. **Uma fase/etapa por vez.** Cada etapa de [docs/roadmap.md](docs/roadmap.md) é um prompt. Ao concluir, parar e aguardar validação explícita do dono antes de seguir.
3. **Relatório a cada prompt.** Todo prompt que alterar o projeto gera um relatório em `docs/relatorios/`
   (modelo em [docs/relatorios/README.md](docs/relatorios/README.md)) e atualiza o índice desse README.
   Atualizar também o documento do assunto: status da etapa em `docs/roadmap.md`, decisão nova em `docs/decisoes.md`,
   problema/melhoria em `docs/backlog.md`, pergunta para a clínica em `docs/pendencias.md`, regra de um módulo em `docs/modulos/<modulo>.md`;
   `docs/SPEC.md` só para visão, princípios e arquitetura.
4. **Foco em produção, poucos testes.** Validar só o mínimo para não quebrar: `node --check` / `require` dos módulos alterados no backend
   e `npm run build` no frontend. Não criar suítes de teste nem rodar validações longas sem pedido.
5. **Segurança e deploy ficam para a fase pré-deploy** (ver `docs/roadmap.md` e `docs/seguranca.md`). Não bloquear trabalho por isso,
   mas nunca versionar `.env`, credenciais do Google nem arquivos de `docs/infra/`. **Nunca usar dados reais de pacientes em desenvolvimento** (LGPD).
6. **Google Drive institucional da clínica.** É um sistema externo real. Toda escrita nele (criar pasta, abrir sessão de upload) passa pela
   trava do cliente da integração (`backend/src/integrations/google-drive/cliente.js`). Quem liga é **só o dono**, como responsável técnico:
   na tela **Técnico** (perfil TECNICO, ADR-32) ou por `DRIVE_ESCRITA_HABILITADA=true` no `.env`. Credenciais salvas na tela ficam
   cifradas com `CONFIG_CHAVE` (só no `.env`). Desligada, a função simula (registra no banco/log e devolve uma pasta fictícia). O agente nunca contorna a trava.
   O Vivver (SUS) **não** tem integração: é só copiar e colar.
7. Commits: um commit por etapa concluída na branch `desenvolvimento`, sem push. Mensagem `tipo(etapa-x.y): resumo`.

## Fluxo de uma etapa (resumo)
1. Ler o pedido ("execute a etapa X.Y"); conferir a linha em [docs/roadmap.md](docs/roadmap.md) e o documento do módulo em `docs/modulos/`.
2. Dúvida que muda o resultado (regra clínica, onde guardar dado, permissão) → perguntar ao dono antes de construir. Se depende da clínica, registrar em `docs/pendencias.md`.
3. Precisa de banco → proposta de migração (skill `nova-migracao`) e esperar o dono executar.
4. Implementar seguindo as convenções abaixo; verificar o mínimo.
5. Relatório + documentos do assunto (skill `novo-relatorio`), commit único da etapa.
6. Parar e esperar a validação do dono.

Etapa que ficou grande demais no meio do caminho: entregar o que está pronto e funcionando, registrar o resto como `X.Yb` no roadmap e parar.

## Como falar com o dono
- Português claro, sem jargão; exemplos concretos do dia a dia da clínica ("a Laura faltou na terça, sem atestado") valem mais que descrição técnica.
- Quando houver opções, recomendar uma e dizer por quê. Decisão tomada vira linha em `docs/decisoes.md`.
- Ao terminar, dizer o que o dono precisa fazer (testar, executar migração, validar, perguntar à clínica) em checklist.

## Automação do harness (`.claude/`)
| Arquivo | O que faz |
|---|---|
| [.claude/settings.json](.claude/settings.json) | Configuração do projeto para o Claude Code (hooks). Versionado: vale para todo o time. |
| [.claude/hooks/exigir-relatorio.js](.claude/hooks/exigir-relatorio.js) | Antes de qualquer `git commit` do agente, exige um relatório `docs/relatorios/R-*.md` novo ou alterado; sem ele, o commit é bloqueado (regra 3). |
| [.claude/skills/nova-migracao/](.claude/skills/nova-migracao/SKILL.md) | Roteiro para propor mudança de banco: arquivo `database/migrations/PENDING/NNN_*.sql` com cabeçalho padrão + índice (regra 1). |
| [.claude/skills/novo-relatorio/](.claude/skills/novo-relatorio/SKILL.md) | Roteiro do relatório de cada prompt e da atualização dos documentos do assunto (regra 3). |

As skills também servem de checklist para pessoas: o passo a passo está escrito em português em cada `SKILL.md`.
Configurações pessoais (não versionadas) vão em `.claude/settings.local.json`.

## Estrutura do repositório
```
backend/    API Node.js (Express, mysql2, Zod)           → npm run dev:back     (criado na Fase 2)
frontend/   React + Vite + Tailwind (PWA)                 → npm run dev:front    (criado na Fase 3)
database/   01_schema.sql (do dono) + seed/consultas de dev + migrations/{PENDING,APPROVED}/ + dicionário + DER
            → o agente só propõe; quem executa é o dono
docs/       SPEC.md (índice), roadmap, decisoes, backlog, pendencias, seguranca, modulos/, relatorios/, legado/
            (+ infra/ local, fora do git)
.claude/    automação do harness: settings.json (hooks), hooks/, skills/
HARNESS.md  este arquivo · CLAUDE.md e AGENTS.md = atalhos para as ferramentas de IA · README.md = porta de entrada
```

## Convenções de código
**Gerais**
- Idioma: domínio do negócio em **português** (como no banco: `atendimentos`, `evolucoes`, `id_professor_aprovacao`);
  espelho de API externa (Google Drive) com os **mesmos nomes da API** dela.
- Comentários em português, curtos, só quando explicam o "porquê".
- **Nomes de tabela no SQL exatamente como em `database/01_schema.sql`** (MAIÚSCULAS, ex.: `PERIODOS_LETIVOS`). Em servidor Linux o MySQL diferencia maiúsculas.

**Banco de dados (boas práticas do dono — valem para toda migração)**
- **Tabelas no plural**, em MAIÚSCULAS: `PACIENTES`, `PERIODOS_LETIVOS`, `MODELOS_TEXTO`.
- **Atributos no singular**, em minúsculas: `situacao`, `grau_parentesco`, `queixa_principal`.
- **Chave primária simples**, `INT AUTO_INCREMENT`, chamada `id_` + nome da tabela no singular: `PACIENTES.id_paciente`, `PERIODOS_LETIVOS.id_periodo_letivo`.
- **Sem chaves compostas.** Tabela associativa também tem PK própria (`RESPONSAVEIS_PACIENTES.id_responsavel_paciente`); a unicidade do par fica num `UNIQUE`.
- **Chave estrangeira com o mesmo nome da PK referenciada** (`id_paciente`); papéis diferentes ganham sufixo (`id_pessoa_criacao`, `id_professor_aprovacao`).
- **Palavras compostas separadas por `_`** (snake_case) em tabelas, colunas e constraints. Hífen exigiria crase em todo SQL, então não é usado.
- FKs declaradas depois das tabelas (`ALTER TABLE … ADD CONSTRAINT`), como no `01_schema.sql`.
- Nomes de constraint: `uk_<tabela>_<coluna>`, `chk_<tabela>_<regra>`, `fk_<tabela>_<referência>`, `idx_<tabela>_<coluna>`.
- Exceção: colunas que espelham API externa mantêm o nome da API (`drive_folder_id`).

**Backend** (ver `backend/README.md` quando existir)
- Organização por módulo: `src/modules/<modulo>/<modulo>.routes|controller|service.js` + `<tabela>.repository.js`
  (um repository por tabela principal). Integração externa em `src/integrations/google-drive/`.
- Estilo único: objeto literal exportado (`module.exports = { ... }`), sem `class` (exceção: `AppError`).
- Camadas: routes (URL + validação + permissão) → controller (HTTP; funções `async` — o Express 5 já envia o erro ao `errorHandler`, sem `wrapAll`) → service (regra) → repository (SQL).
  Repository não tem try/catch; não acessa outro módulo. Services podem usar repositories/services de outros módulos.
- Erros: services lançam `badRequest/notFound/conflict/forbidden` de `shared/errors`; nunca retornam `{ erro: ... }`
  nem fazem `res.status(500)`. O `errorHandler` global responde `{ error: { message, code?, details? } }`.
- **Erros de constraint do MySQL** (UNIQUE/CHECK/FK) são traduzidos pelo nome da constraint num catálogo único (`shared/errosBanco.js`)
  para mensagem em português — ex.: `uk_pacientes_alunos_um_atual` → "Este paciente já tem um aluno responsável atual". Nunca vira 500.
- Sucesso: controllers respondem com `ok(res, data, { meta?, message? })` / `created(...)` de `shared/http`
  → corpo `{ data, meta?, message? }`. Services de ação devolvem `{ data, message }`.
- Datas pelo helper único `shared/utils/datas` (`hoje()`, `agora()`, `periodo(inicio, fim)` — a data final inclui o dia inteiro). Fuso `America/Sao_Paulo`; o banco devolve datas como texto.
- Atualizações (PUT) usam `mergeDefined(existente, body)` de `shared/utils/objetos` — envio parcial não apaga campos.
- Validação com **Zod** via `validate({ body | params | query })` de `shared/validate` nas rotas; valores já convertidos em `req.validado` (peças prontas em `campos`). **Atenção:** no Zod 4, `.default()` continua valendo dentro de `.partial()` — esquema de edição (PUT) não pode ter `default`, senão envio parcial sobrescreve o valor.
- SQL sempre parametrizado (`?`), sem ORM. Depois de escrever SQL, rodar `npm run conferir -w backend` (confere tabelas/colunas/aliases contra o schema, mensagens de erro e permissões — sem acessar o banco). Fluxos multi-tabela (pessoa + subtipo, troca de responsável, histórico da evolução,
  sequência da pasta do Drive) usam `withTransaction` de `config/db.js`.
- **Permissões:** toda rota de `/api` usa `...protegido('CODIGO')` (login + permissão; `protegido()` = só login), de `middlewares/exigirPermissao`. Os códigos ficam em `shared/permissoes.js`, espelho da
  tabela `PERMISSOES` (mudou um, muda o outro). Permissão com escopo `VINCULADOS` → toda consulta de paciente/atendimento/documento/mídia
  filtra por `VW_ACESSO_ALUNO_PACIENTE` (helpers únicos `filtroEscopoPaciente` e `exigirAcessoPaciente` de `shared/escopo`; paciente fora do escopo responde 404). Catálogos conferidos com `npm run conferir:permissoes -w backend`.
- **Auditoria (LGPD):** abrir documento clínico ou ficha de paciente grava `VIEW` em `LOGS_AUDITORIA`; gravações gravam antes/depois.
  Usar o serviço único `auditoria.registrar(...)`, nunca SQL solto.
- Documento clínico nunca é apagado (sem rota DELETE para evolução, PTD, PTG, anamnese, atendimento).

**Frontend** (ver `frontend/README.md` quando existir)
- **Somente Tailwind.** Sem CSS-in-JS, sem classes CSS customizadas, sem outra lib de UI. Classes com `cn()` de `lib/cn`.
  Única exceção: valor configurado no banco (cor/imagem) entra por variável CSS no `style` e a classe lê a variável (ADR-30).
- **Tamanho da letra (A+, ADR-30):** usar `text-xs…4xl` ou `text-f10…f20` (escalam com o A+); **nunca `text-[Npx]`** nas telas (só nas impressões).
  Animações/tokens novos vão no `tailwind.config.js`. Exceção: folha de estilo de **impressão** (`@media print`) das impressões oficiais.
- Tema claro/escuro por variáveis no `tailwind.config.js` (classe `dark` troca as variáveis); telas não usam `dark:` nem cores fixas no JSX.
- Componentes base em `src/components/ui/` (Button, Card, Field/Input/Select/Textarea, Badge, Modal, MenuSuspenso, Page/PageHeader,
  LoadingState/EmptyState/Alert, Toast) — reutilizar antes de criar markup novo.
- **Layout (Fase 12, ADR-23/26):** menu lateral **azul-escuro de altura inteira** (marca + recolher no topo, grupos); cabeçalho fino só sobre o conteúdo (**trilha com a tela atual em destaque**; avisos, tema e usuário à direita); `Page` = **80% da largura, centralizada**, em todas as telas.
- **Listas de cadastro (ADR-26):** `BarraFiltros` (cartão: busca + filtros à esquerda; `resumo` + Lista/Cartões à direita) → `VisaoRegistros` (tabela ou cartões, `useVisaoLista` por tela). Cadastro pequeno filtra na própria lista com `filtrarPorTexto` (`lib/busca`).
  A busca ocupa o espaço livre do cartão; período (De/Até) entra no mesmo cartão com `FiltroPeriodo`; abas de tela usam `Abas` (botões em destaque).
- **Escolher registro de outro cadastro (ADR-27):** botão que abre `SeletorRegistros` (janela com a lista completa + filtro por nome; clicar escolhe e fecha). Nada de campo de busca solto com resultados embaixo.
- **Seções que abrem e fecham:** `<Card retratil chave="…">` (o `CardHeader` vira o botão; a escolha fica no navegador por `chave`).
  Janela modal sempre **no centro**, com fundo translúcido desfocado; sombras pelos tokens `shadow-cartao/elevado/flutuante`.
- Código por feature: `src/features/<modulo>/` (páginas, componentes, `api.js` com os hooks).
- Dados do servidor via **TanStack Query** nos `api.js`; telas não usam axios nem `useEffect` para buscar dados.
- Formatação só via `lib/format.js` (datas dd/mm/aaaa, idade); valores de ENUM (situações, tipos de participação, perfis) só via `lib/dominio.js`.
- Menu e botões escondidos conforme as permissões da sessão (mesmos códigos de `shared/permissoes.js`) — a garantia é sempre da API.
- **Mobile-first**: desenhar para 360px primeiro; listas viram cards no celular; `100dvh`; safe-area; `inputMode` em números. PWA instalável.
- **Padrão visual de listas:** barra de filtros no topo (busca + filtros que valem na hora + "Limpar filtros"), faixa de resumo da busca,
  tabela densa no computador (linhas alternadas, linha inteira clicável) e cartões no celular; alternância Lista/Cartões guardada no navegador;
  detalhe em `Modal` ou página controlada pela URL (`/pacientes?paciente=12`). Texto principal `text-f15`, nada abaixo de 12 px, sem cartão vazio.
  **Cadastros (Fase 12, ADR-19):** botão "+ Novo" no topo, coluna **Ações** com `AcoesLinha` (Ver / Editar / lixeira = **inativar** com `Confirmar`,
  seta circular = reativar), "Ver" em `Modal` com `Detalhes`, novo/editar em `Modal`. Paciente e documento clínico **nunca** têm lixeira.
- **Status de documento clínico** sempre pelo mesmo componente (`BadgeSituacao`): RASCUNHO, AGUARDANDO_APROVACAO, APROVADO, CONCLUIDO.
- **Copiar:** só onde a regra pede (botão **Copiar evolução** → texto puro para o Vivver). **Não** oferecer compartilhar por WhatsApp
  dados clínicos (LGPD). Número de WhatsApp na tela = `BotaoWhatsApp` (motivos administrativos com texto pronto, ADR-31).
