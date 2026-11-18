# R-086 — Equipe visível para todos, exceto alunos (professor só consulta)

| Campo | Valor |
|---|---|
| Data | 2026-11-18 |
| Fase / etapa | 12.9 (nova) |
| Branch / commit | desenvolvimento / commit `feat(etapa-12.9)` (ver git log) |
| Status | Concluído — aguardando a migração 004 e a validação |

## Pedido
"Alunos, Professores e Secretaria são atalhos da mesma tela de Equipe… **Essa opção deve aparecer pra todos, exceto para alunos.**" Na pergunta seguinte, o dono escolheu: **professores só consultam** (recomendado).

## O que foi feito
**Banco (proposta; o dono executa)**
- `database/migrations/PENDING/004_permissao_equipe_ver.sql`: código `EQUIPE_VER`, dado a PROFESSOR e FUNCIONARIO. A coordenação herda, porque soma o perfil professor; o aluno não recebe. A reversão está no cabeçalho.
- `database/README.md`: linha 004 no índice.

**Backend**
- `shared/permissoes.js`: `EQUIPE_VER`.
- `pessoas/equipe.routes.js`: **lista e ficha** aceitam `USUARIO_GERENCIAR` **ou** `EQUIPE_VER`. Cadastrar, editar, situação e senha continuam só com `USUARIO_GERENCIAR`.

**Frontend**
- `lib/permissoes.js`: `EQUIPE_VER`. `pode()` passa a aceitar uma lista de códigos (qualquer um deles).
- `components/layout/menu.js`: Alunos, Professores, Secretaria e Toda a equipe aparecem com `USUARIO_GERENCIAR` **ou** `EQUIPE_VER`.
- `features/equipe/EquipePage.jsx`: para quem só consulta, **somem** o "+ Novo", o lápis, a lixeira e a seta de reativar na lista, e os botões Editar, Redefinir senha, Inativar e Bloquear na ficha. O olho (Ver) continua.

**Docs**
- `docs/decisoes.md`: ADR-22.
- `docs/modulos/m01-acesso-e-permissoes.md`: o código novo no catálogo.
- `docs/roadmap.md`: 12.9.

## Decisões tomadas
- **ADR-22:** professor e secretaria veem a equipe; alterar continua restrito. A API garante, além da tela.
- **Antes da migração 004:** o professor ainda não vê os itens. Sem o código, a permissão é negada.

## Ação necessária do dono
- [ ] **Executar a migração 004** (e a 002, se ainda não executou).
- [ ] Entrar como **Marcos** (professor): o menu mostra Alunos, Professores, Secretaria e Toda a equipe; a lista e o olho funcionam; **não** há "+ Novo", lápis nem lixeira.
- [ ] Entrar como **Patrick** (aluno): esses itens **não** aparecem.
- [ ] Entrar como **Aline** (coordenação): continua com todos os botões.
- [ ] Validar a etapa 12.9.

## Verificação realizada
- `require` OK.
- `npm run conferir -w backend` OK: 21 permissões iguais no banco, no backend e no frontend.
- `npm run build -w frontend` OK.
- Conferência de componentes e hooks importados OK.
- **Não** executado no banco nem visto no navegador.
