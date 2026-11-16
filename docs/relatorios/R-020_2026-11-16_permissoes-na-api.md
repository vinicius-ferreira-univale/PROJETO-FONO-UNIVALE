# R-020 — Permissões e escopo na API

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 4.2 — exigirPermissao, catálogo, escopo VINCULADOS |
| Branch / commit | desenvolvimento / commit `feat(etapa-4.2)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). Etapa 4.2. As permissões já são carregadas na sessão (4.1); aqui ficam as ferramentas que as rotas usam.

## O que foi feito
- `backend/src/shared/permissoes.js` — catálogo das 15 permissões (espelho da tabela `PERMISSOES`); `frontend/src/lib/permissoes.js` — a mesma lista + `pode(usuario, codigo)`.
- `backend/src/middlewares/exigirPermissao.js`:
  - `exigirPermissao(codigo)` → 403 sem a permissão;
  - `protegido(codigo)` = login + permissão; `protegido()` = só login;
  - código inexistente faz a API **não subir** (erro de digitação aparece na hora).
- `backend/src/shared/escopo.js`:
  - `filtroEscopoPaciente(usuario, codigo, coluna)` → trecho de WHERE: TODOS = sem filtro; VINCULADOS (aluno) = só pacientes de `VW_ACESSO_ALUNO_PACIENTE`; outro perfil com VINCULADOS = ninguém;
  - `exigirAcessoPaciente(...)` → paciente fora do escopo responde **404**, para não revelar que existe.
- `backend/scripts/conferir-permissoes.js` + `npm run conferir:permissoes -w backend`.
- `HARNESS.md` — convenção das rotas atualizada.

## Ação necessária do dono
- [ ] Validar a etapa 4.2 (revisão de código; os efeitos aparecem nas telas das etapas 4.4 em diante).

## Verificação realizada
- `conferir:permissoes` → "OK: 15 permissões iguais no banco, no backend e no frontend."
- Rotas de teste com usuários falsos:
  - professor → filtro `1 = 1`;
  - aluno → filtro pela view com o `id_aluno`;
  - secretária sem `PACIENTE_VER` → 403; sem login → 401;
  - rota só com login → 200;
  - código inexistente → erro ao montar a rota.
- `exigirAcessoPaciente` não foi executado contra o banco.
