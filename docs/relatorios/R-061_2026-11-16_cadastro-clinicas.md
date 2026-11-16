# R-061 — Cadastro de clínicas

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 6.1 — cadastro de clínicas (RF49) |
| Branch / commit | desenvolvimento / commit `feat(etapa-6.1)` (ver git log) |
| Status | Concluído — funciona depois da migração 001 |

## Pedido
Continuação do desenvolvimento (uma hora, autorizada pelo dono). A etapa foi destravada pela proposta da migração 001.

## O que foi feito
- **Backend** (`modules/sistema/clinicas.*`):
  - `GET /api/clinicas` lista todas as clínicas, com quantos atendimentos usam cada uma;
  - `POST` cria e `PUT /:id` edita o nome e ativa/inativa. Tudo com auditoria e sem exclusão (ADR-05);
  - nome repetido → "Já existe uma clínica com este nome." (constraint `uk_clinicas_clinica`, que já existia);
  - a lista de seleção da agenda (`/api/clinicas/opcoes`) passou para o próprio módulo de clínicas (antes estava em atendimentos).
- **Tela** `Cadastros → Clínicas`: cartões com o nome, quantos atendimentos usam a clínica e a situação; "Nova clínica"; tocar abre a edição com "Ativa (aparece ao agendar)".
- **Menu:** os itens Equipe, Períodos e grupos e Clínicas agora só aparecem para quem tem `USUARIO_GERENCIAR`, `ACADEMICO_GERENCIAR` e `CLINICA_GERENCIAR`. Antes apareciam para todos como "em construção".

## Ação necessária do dono
- [ ] Executar a migração 001, sair e entrar como `aline@exemplo.edu` (coordenadora) e testar: criar a clínica "Audiologia", inativar e ver que ela some da agenda.
- [ ] Validar a etapa 6.1.

## Verificação realizada
- `require` do app OK; `npm run conferir` OK (97 trechos SQL); `npm run build` do front OK.
