<!-- Convenções da stack padrão Ser Chic (Node/Express + MySQL + React/Vite/Tailwind). Copiar para a seção "Convenções de código" do HARNESS.md. -->

**Backend** (ver `backend/README.md`)
- Organização por módulo: `src/modules/<modulo>/<modulo>.routes|controller|service.js` + `<tabela>.repository.js`
  (um repository por tabela principal). Integração externa em `src/integrations/<sistema>/`.
- Estilo único: objeto literal exportado (`module.exports = { ... }`), sem `class` (exceção: `AppError`).
- Camadas: routes (URL + validação) → controller (HTTP, `wrapAll`) → service (regra) → repository (SQL).
  Repository não tem try/catch; não acessa outro módulo. Services podem usar repositories/services de outros módulos.
- Erros: services lançam `badRequest/notFound/conflict` de `shared/errors`; nunca retornam `{ erro: ... }`
  nem fazem `res.status(500)`. O `errorHandler` global responde `{ error: { message, code?, details? } }`.
- Sucesso: controllers respondem com `ok(res, data, { meta?, message? })` / `created(...)` de `shared/http`
  → corpo `{ data, meta?, message? }`. Services de ação devolvem `{ data, message }`.
- Filtros de período usam um helper único (`shared/utils/datas`); a data final inclui o dia inteiro.
- Atualizações (PUT) usam `mergeDefined(existente, body)` — envio parcial não apaga campos.
- Validação com **Zod** via `validate({ body | params | query })` nas rotas. Schemas no próprio `*.routes.js` enquanto forem pequenos.
- SQL sempre parametrizado (`?`), sem ORM. Fluxos multi-tabela usam `withTransaction` de `config/db.js`.
- Permissões: toda rota de `/api` exige uma permissão de `shared/permissoes.js` (fonte única); o front usa a mesma lista para esconder menu e botões.

**Frontend** (ver `frontend/README.md`)
- **Somente Tailwind.** Sem CSS-in-JS, sem classes CSS customizadas, sem outra lib de UI. Classes com `cn()` de `lib/cn`.
  Animações/tokens novos vão no `tailwind.config.js`.
- Tema claro/escuro por variáveis no `tailwind.config.js` (classe `dark` troca as variáveis); telas não usam `dark:` nem cores fixas no JSX.
- Componentes base em `src/components/ui/` (Button, Card, Field/Input/Select, Badge, Modal, Page/PageHeader,
  LoadingState/EmptyState/Alert, Toast) — reutilizar antes de criar markup novo.
- Código por feature: `src/features/<modulo>/` (páginas, componentes, `api.js` com os hooks).
- Dados do servidor via **TanStack Query** nos `api.js`; telas não usam axios nem `useEffect` para buscar dados.
- Formatação só via `lib/format.js`; valores de ENUM (status, formas de pagamento, origens) só via `lib/dominio.js`.
- **Mobile-first**: desenhar para 360px primeiro; listas viram cards no celular; `100dvh`; safe-area; `inputMode` em números. PWA instalável.
- **Padrão visual de listas:** barra de filtros no topo (busca + filtros que valem na hora + "Limpar filtros"), faixa de resumo da busca,
  tabela densa no computador (linhas alternadas, linha inteira clicável) e cartões no celular; alternância Lista/Cartões guardada no navegador;
  detalhe em `Modal` controlado por parâmetro na URL (`/vendas?venda=207`). Texto principal `text-[15px]`, nada abaixo de 12 px,
  números `tabular-nums` à direita, sem cartão vazio.
- **Copiar/compartilhar:** toda informação que pode responder a um cliente ganha a ação padrão de copiar e compartilhar (WhatsApp / compartilhar do celular).
