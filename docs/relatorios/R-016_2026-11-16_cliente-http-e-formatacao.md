# R-016 — Cliente HTTP, cache de dados, formatação e domínio

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 3.4 — cliente HTTP, TanStack Query, lib/format, lib/dominio |
| Branch / commit | desenvolvimento / commit `feat(etapa-3.4)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). Etapa 3.4.

## O que foi feito
- `frontend/src/lib/api.js`:
  - `api.get/post/put/patch/delete` sobre `/api`, com o token no cabeçalho;
  - erro no formato padrão vira `ErroApi` (`status`, `code`, `details`, `porCampo` para os formulários);
  - sem internet → mensagem clara (`SEM_CONEXAO`);
  - **renovação automática**: num 401, tenta renovar o token uma vez e repete o pedido; se não der, chama `aoExpirar` (volta ao login). Os ganchos são preenchidos pela sessão na 4.3.
- `frontend/src/lib/consultas.js` — TanStack Query: cache de 30 s, sem recarregar ao trocar de aba, repete só falha de rede/servidor (erro de regra não).
- `frontend/src/lib/format.js` — `data`, `hora`, `dataHora`, `diaSemana`, `hojeISO`, `idade` (abaixo de 3 anos mostra meses: "1 ano e 10 meses"), `cpf`, `telefone`, `nomeCurto`, `texto`, `plural`. Não converte fuso: a API já devolve no horário de Brasília.
- `frontend/src/lib/dominio.js` — todos os valores dos CHECK do schema com rótulo e tom: documentos, atendimento, participação, paciente, usuário, cadastro, período, matrícula, tipo de pessoa, perfil, escopo, formulários. Helpers `opcoes(mapa)` e `rotulo(mapa, valor)`.
- `main.jsx` — `QueryClientProvider`.
- `features/inicio/api.js` + tela inicial mostrando **API** e **banco** (primeiro uso real do cliente).
- Dependência: `@tanstack/react-query` 5.

## Decisões tomadas
- Sessão (definida aqui, implementada na 4.1/4.3): **token de acesso só em memória** + **token de renovação em cookie httpOnly** (o JavaScript não lê; protege contra roubo por script). Evita guardar token no `localStorage`.

## Ação necessária do dono
- [ ] `npm run dev:back` + `npm run dev:front`: a tela inicial deve mostrar "API: no ar" e "Banco de dados: ok" (com o `backend/.env` configurado).
- [ ] Validar a etapa 3.4.

## Verificação realizada
- `npm run build:front` ok.
- Formatação testada: `12/11/2026`, `12/11/2026 14:05`, `quinta`, `6 anos`, `1 ano e 10 meses`, `6 meses`, CPF, telefone, nome curto.
- Valores de `dominio.js` conferidos contra os CHECK do schema: todos iguais.
- Ponta a ponta com backend + Vite dev (backend sem banco): página 200, `/vitrine` 200, `/api/health` pelo proxy → 503 `degradado`. Processos encerrados depois.
