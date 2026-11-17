# R-070 — Tela de permissões por perfil

| Campo | Valor |
|---|---|
| Data | 2026-11-17 |
| Fase / etapa | 8.12 — M01 RF04 |
| Branch / commit | desenvolvimento / commit `feat(etapa-8.12)` (ver git log) |
| Status | Concluído — aguardando validação (P4 define quem administra) |

## Pedido
"Autorizado, vamos prosseguir": seguir, enquanto a clínica responde as perguntas, com a ordem proposta. A primeira etapa é a 8.12. Ela estava marcada 🔒 P4, mas a P4 só decide **quem** recebe `PERMISSAO_GERENCIAR`. Hoje essa permissão está com a coordenação, de forma provisória.

## O que foi feito
**Backend** (`backend/src/modules/sistema/`)
- `perfisPermissoes.repository.js`: perfis, catálogo, grade atual (com quem alterou e quando), incluir, mudar o escopo, retirar e as contagens pela visão `VW_PERMISSOES_PESSOA`.
- `perfisPermissoes.service.js`: `grade()` e `definir(perfil, permissão, escopo)` numa transação. O escopo pode ser "todos", "só os vinculados" ou nenhum (retira a permissão). A função:
  - recusa "só os vinculados" em permissão que não depende de paciente;
  - recusa retirar `PERMISSAO_GERENCIAR` se quem está mexendo perderia o acesso, ou se ninguém ativo ficaria com ela (ADR-15);
  - grava auditoria INSERT/UPDATE/DELETE com perfil, permissão e escopo.
- `perfisPermissoes.controller.js` e `perfisPermissoes.routes.js`: `GET /api/permissoes` e `PUT /api/permissoes/:idPerfil/:idPermissao`, as duas com `PERMISSAO_GERENCIAR`.
- `backend/src/app.js`: rota `/api/permissoes` registrada.

**Frontend**
- `frontend/src/features/sistema/PermissoesPage.jsx` (novo):
  - uma aba por perfil (Professor, Coordenação, Aluno, Secretaria);
  - permissões agrupadas por módulo;
  - em cada permissão, os botões **Não / Todos os pacientes / Só os vinculados**, ou **Não / Sim** quando a permissão não depende de paciente. Cada toque já salva, com aviso;
  - na aba Coordenação, o que já vem do perfil Professor aparece marcado como "Já tem pelo perfil Professor";
  - mostra quem alterou cada permissão por último e quando.
- `frontend/src/features/sistema/api.js`: hooks `usePermissoesPerfis` e `useDefinirPermissao`.
- `frontend/src/rotas.jsx`: `/sistema/permissoes` deixa de ser "em construção". Saíram o atalho `emConstrucao`, que ficou sem uso, e o import dele. O arquivo `EmConstrucaoPage.jsx` continua lá para uso futuro.

**Banco:** nada. As tabelas `PERFIS`, `PERMISSOES` e `PERFIS_PERMISSOES` já existiam.

**Docs**
- `docs/modulos/m01-acesso-e-permissoes.md`: rotas, regra contra ficar sem administrador e descrição da tela.
- `docs/decisoes.md`: ADR-15.
- `docs/roadmap.md`: 8.12 ☑️.

## Decisões tomadas
- **ADR-15:** a tela nunca deixa o sistema sem quem administre as permissões. Sem essa trava, um clique errado só seria desfeito com SQL.
- **Cada toque salva na hora**, sem botão "Salvar". São mudanças pequenas e independentes, e cada uma fica registrada na auditoria.
- **A mudança vale no próximo login** (regra 6 do M01). A tela avisa.
- **Criar perfis ou permissões novas continua fora da tela.** Uma ação nova exige código e migração (RN46).

## Ação necessária do dono
- [ ] Entrar como coordenadora e abrir **Sistema → Permissões**.
- [ ] Testar uma permissão: dar "Registrar falta" ao perfil Professor, entrar como professor (novo login) e ver o botão **Faltou** no atendimento. Depois, retirar a permissão.
- [ ] Tentar retirar "Alterar as permissões dos perfis" da Coordenação: deve ser recusado.
- [ ] Conferir a tela no celular (360px).
- [ ] Levar à clínica a **P4** (pergunta 4 da mensagem do grupo).
- [ ] Validar a etapa 8.12.

## Verificação realizada
- `require` do app OK.
- `npm run conferir -w backend` OK: 140 trechos SQL, constraints e 20 permissões iguais no banco, no backend e no frontend.
- `npm run build -w frontend` OK.
- **Não** testado no navegador nem contra o banco.
