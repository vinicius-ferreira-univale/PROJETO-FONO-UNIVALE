# R-062 — Aviso manual no quadro

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 8.7 — aviso manual para todos ou um perfil (RF43) |
| Branch / commit | desenvolvimento / commit `feat(etapa-8.7)` (ver git log) |
| Status | Concluído — funciona depois da migração 001 |

## Pedido
Continuação do desenvolvimento (uma hora, autorizada pelo dono).

## O que foi feito
- **Backend:** `POST /api/notificacoes` `{ mensagem, perfil? }`, com a permissão `AVISO_PUBLICAR`.
  - Sem perfil, o aviso vai para todos; com perfil (Professor, Coordenação, Aluno ou Secretaria), só para ele.
  - Máximo de 255 caracteres, o tamanho da coluna.
  - O aviso fica como lido para quem escreveu (não faz sentido avisar a si mesmo) e grava auditoria `INSERT`, na mesma transação.
- **Tela Avisos:** botão **Novo aviso** (só para quem pode publicar), com "Para: Todos / perfil", o texto com contador de caracteres e o lembrete "Não escreva dados de pacientes" (LGPD).
  - Ex.: a professora Aline publica "Reunião dos alunos na sexta às 17h" para Aluno(a): os alunos veem o aviso como novo, a secretária não vê.

## Ação necessária do dono
- [ ] Executar a migração 001, sair e entrar como professor e publicar um aviso para alunos. Depois, entrar como aluno e conferir.
- [ ] Validar a etapa 8.7.

## Verificação realizada
- `require` do app OK; `npm run conferir` OK; `npm run build` do front OK.
