# R-082 — Tela de Responsáveis

| Campo | Valor |
|---|---|
| Data | 2026-11-17 |
| Fase / etapa | 12.4 |
| Branch / commit | desenvolvimento / commit `feat(etapa-12.4)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
A análise do protótipo mostrou que faltava a tela de Responsáveis. Até aqui, eles só eram vistos pela ficha do paciente.

## O que foi feito
**Backend**
- `backend/src/modules/pacientes/responsaveis.repository.js`: a lista passa a trazer **quantos pacientes** cada responsável tem e ordena os ativos primeiro. As rotas já existiam (lista, ficha, cadastro, edição, situação).

**Frontend**
- `frontend/src/features/pacientes/ResponsaveisPage.jsx` (novo), em **Gestão clínica → Responsáveis** (permissão `RESPONSAVEL_CADASTRAR`):
  - busca por nome, CPF ou telefone, com paginação;
  - tabela no computador e cartões no celular, com Ver / Editar / Inativar;
  - **"Ver"**: dados e **pacientes vinculados**, com link para a ficha de cada um. Abrir grava `VIEW` na auditoria (11.2a);
  - "Novo" e "Editar" em janela. O vínculo com o paciente continua na ficha do paciente.
- `frontend/src/features/pacientes/api.js`: hooks `useListaResponsaveis`, `useResponsavel` e `useSalvarResponsavel`.
- `menu.js` e `rotas.jsx`: novo item e nova rota `/cadastros/responsaveis`.

**Banco:** nada.

## Decisões tomadas
- **CPF fica fora da lista** (LGPD: mostrar o mínimo). Ele aparece no "Ver".
- **A lixeira inativa** (ADR-19). Os vínculos com pacientes continuam.

## Ação necessária do dono
- [ ] Abrir **Responsáveis**:
  - buscar "Juliana";
  - no olho, conferir os dados e a paciente Helena (com link para a ficha);
  - editar o WhatsApp;
  - inativar e reativar.
- [ ] Validar a etapa 12.4.

## Verificação realizada
- `require` OK.
- `npm run conferir:sql` OK.
- `npm run build -w frontend` OK.
- Conferência de componentes e hooks importados OK.
- **Não** visto no navegador.
