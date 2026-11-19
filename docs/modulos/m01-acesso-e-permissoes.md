# M01 — Acesso e permissões

> Código:
> - backend: `backend/src/modules/auth/`, `backend/src/middlewares/{autenticar,exigirPermissao}.js`, `backend/src/shared/permissoes.js`;
> - frontend: `frontend/src/features/auth/`, `frontend/src/features/permissoes/`.
>
> Etapas **4.1–4.3, 4.8, 8.12** do [roadmap](../roadmap.md). Fonte: respostas Q1–Q4, carga de permissões definida com a clínica em 12/11/2026, ADR-02 e ADR-09. Índice geral: [../SPEC.md](../SPEC.md).

## Para que serve
Professores, alunos e funcionários entram com e-mail e senha; cada um só faz o que o seu perfil permite, e o aluno só vê os pacientes com quem teve contato.

## Requisitos

| ID | Requisito | Prior. |
|---|---|---|
| RF01 | Login com e-mail e senha para professores, alunos e funcionários. Pacientes e responsáveis não têm login. | A |
| RF02 | Carregar as permissões efetivas da pessoa no login (perfil + COORDENADOR, se for o caso). | A |
| RF03 | Bloquear e inativar usuários; usuário bloqueado perde todas as permissões. | A |
| RF04 | Tela para a coordenadora configurar as permissões de cada perfil (incluir/retirar ação e escopo). | M |
| RF05 | Troca de senha pelo próprio usuário e redefinição pelo administrador. | M |

## Regras de negócio

| ID | Regra | Onde |
|---|---|---|
| RN03 | Só professores, alunos e funcionários têm login. Pacientes e responsáveis não têm colunas de senha. | Banco: estrutura |
| RN04 | O e-mail de login é único dentro de cada categoria. Entre categorias diferentes o banco não impede; a API deve recusar ao cadastrar. | Banco + **API** ([P11](../pendencias.md)) |
| RN05 | Usuário com situação diferente de ATIVO não tem permissões. | Banco: `VW_PERMISSOES_PESSOA` |
| RN06 | A coordenadora tem as permissões de professor mais as do perfil COORDENADOR. | Banco: `VW_PERMISSOES_PESSOA` |
| RN07 | O aluno só vê pacientes com quem teve interação: é ou já foi responsável, ou participou (executou ou acompanhou) de algum atendimento. Com acesso, vê todo o histórico do paciente. | Banco: `VW_ACESSO_ALUNO_PACIENTE` + **API** (filtrar sempre) |
| RN46 | Uma ação nova no sistema exige código **e** uma linha em `PERMISSOES`; sem linha em `PERFIS_PERMISSOES`, a ação é negada. | **API** |

## Modelo de permissões

```
PERFIS (PROFESSOR, COORDENADOR, ALUNO, FUNCIONARIO)
   └── PERFIS_PERMISSOES (perfil, código, escopo TODOS | VINCULADOS)
           └── PERMISSOES (catálogo de ações com código fixo)
```

- **O perfil vem da tabela de login**: professor, aluno ou funcionário. **COORDENADOR** se soma ao perfil de professor quando `PROFESSORES.coordenador = 1`.
- **Escopo**: `TODOS` = qualquer paciente; `VINCULADOS` = só pacientes de `VW_ACESSO_ALUNO_PACIENTE`.
- **Sem linha = negado.** Se o mesmo código vier com os dois escopos, vale `TODOS` (consulta C1; confirmar em [P15](../pendencias.md)).

## Como a API aplica
1. **No login:** valida a senha em `VW_LOGINS`, carrega as permissões (C1) e as coloca no token, junto com `id_pessoa`, perfil e `id_aluno`/`id_professor`/`id_funcionario` (`id_categoria`). Grava `LOGIN` na auditoria.
2. **Em cada rota:** middleware `exigirPermissao('DOCUMENTO_APROVAR')`.
3. **Escopo VINCULADOS:** toda consulta que envolve paciente recebe o filtro `id_paciente IN (SELECT id_paciente FROM VW_ACESSO_ALUNO_PACIENTE WHERE id_aluno = ?)` — vale também para atendimentos, documentos e mídias, sempre pelo paciente (helper `filtroEscopoPaciente`).
4. **Regras estruturais** não dependem da tabela: mesmo que alguém configure "aluno aprova documento", o banco recusa (aprovador precisa ser professor).
5. **Alteração de permissões** exige `PERMISSAO_GERENCIAR` e grava em `LOGS_AUDITORIA`. A API recusa retirar `PERMISSAO_GERENCIAR` se quem está mexendo perderia o acesso ou se ninguém ativo ficaria com ela (ADR-15). Escopo `VINCULADOS` só em permissão com `usa_escopo = 1`.
6. **Cache:** ao mudar `PERFIS_PERMISSOES`, sessões abertas só veem a mudança no próximo login (ou ao renovar o token). Usuário BLOQUEADO perde o acesso no próximo pedido (checar situação ao renovar).

## API (implementada na 4.1)

| Rota | Faz | Resposta |
|---|---|---|
| `POST /api/auth/entrar` `{ email, senha }` | Login. Grava LOGIN/LOGIN_FALHA na auditoria e `ultimo_acesso`. 5 erros em 15 min por IP+e-mail → 429. | `{ token, usuario }` + cookie httpOnly `app_fono_renovacao` (7 dias, só `/api/auth`) |
| `POST /api/auth/renovar` | Novo par de tokens se a conta continua ATIVA. | igual ao `entrar` |
| `POST /api/auth/sair` | Apaga o cookie de renovação. | `{ message }` |
| `GET /api/auth/eu` | Usuário da sessão. | `usuario` |
| `GET /api/permissoes` (8.12, `PERMISSAO_GERENCIAR`) | Grade de permissões por perfil. | `{ perfis, permissoes, concessoes }` |
| `PUT /api/permissoes/:idPerfil/:idPermissao` `{ escopo: 'TODOS' \| 'VINCULADOS' \| null }` | Concede, muda o escopo ou retira (`null`). Auditoria INSERT/UPDATE/DELETE. | linha nova ou `null` |
| `POST /api/auth/senha` `{ senha_atual, senha_nova }` | Troca a própria senha (mín. 8, com letra e número; 5 erros da senha atual → 429). Auditada. | `{ message }` |

`usuario` = `{ id_pessoa, nome, email, perfil, perfis (inclui COORDENADOR), id_categoria, permissoes: { CODIGO: 'TODOS'|'VINCULADOS' } }`.
Token de acesso: 15 min, enviado em `Authorization: Bearer`. Cada pedido confere no banco se a conta segue ATIVA e recarrega as permissões.
Mensagens: credencial errada e e-mail inexistente dão a mesma resposta ("E-mail ou senha incorretos.").

## Catálogo de permissões

| Código | Módulo | Ação | Escopo? |
|---|---|---|---|
| `PACIENTE_VER` | Pacientes | Ver paciente e seu histórico | sim |
| `PACIENTE_CADASTRAR` | Pacientes | Cadastrar e editar paciente | não |
| `RESPONSAVEL_CADASTRAR` | Pacientes | Cadastrar e editar responsável | não |
| `ALUNO_RESPONSAVEL_TROCAR` | Pacientes | Definir ou trocar o aluno responsável | não |
| `ATENDIMENTO_AGENDAR` | Atendimentos | Agendar, remarcar e cancelar | não |
| `FALTA_REGISTRAR` | Atendimentos | Registrar falta | não |
| `EQUIPE_GERENCIAR` | Atendimentos | Montar a equipe do atendimento | sim |
| `DOCUMENTO_LER` | Documentos | Ler evolução, PTD, PTG e anamnese | sim |
| `DOCUMENTO_EDITAR` | Documentos | Preencher e alterar documentos | sim |
| `DOCUMENTO_APROVAR` | Documentos | Aprovar documentos | sim |
| `MIDIA_ENVIAR` | Documentos | Enviar mídias para o Drive | sim |
| `MODELO_TEXTO_GERENCIAR` | Sistema | Criar e editar modelos de texto | não |
| `CONFIGURACAO_GERENCIAR` | Sistema | Alterar configurações | não |
| `PERMISSAO_GERENCIAR` | Sistema | Alterar as permissões | não |
| `EQUIPE_VER` | Cadastros | Consultar professores, alunos e funcionários, sem alterar (migração 004, ADR-22): professores e secretaria; aluno não | não |
| `RELATORIO_VER` | Relatórios | Ver relatórios e painel | não |

## Carga inicial (definida com a clínica em 12/11/2026; está no fim de `01_schema.sql`)

| Permissão | Secretária | Professor | + Coordenador | Aluno |
|---|---|---|---|---|
| PACIENTE_VER | TODOS | TODOS | | VINCULADOS |
| PACIENTE_CADASTRAR | ✅ | — ¹ | | — |
| RESPONSAVEL_CADASTRAR | ✅ | — ¹ | | — |
| ATENDIMENTO_AGENDAR | ✅ | — ¹ | | — |
| FALTA_REGISTRAR | ✅ | — ¹ | | — |
| EQUIPE_GERENCIAR | — ¹ | TODOS | | — ¹ |
| ALUNO_RESPONSAVEL_TROCAR | — ¹ | ✅ | | — |
| DOCUMENTO_LER | TODOS | TODOS | | VINCULADOS |
| DOCUMENTO_EDITAR | — | TODOS | | VINCULADOS |
| DOCUMENTO_APROVAR | — | TODOS | | — |
| MIDIA_ENVIAR | — | TODOS | | VINCULADOS |
| MODELO_TEXTO_GERENCIAR | — | ✅ | | ✅ |
| CONFIGURACAO_GERENCIAR | — | ✅ | | — |
| RELATORIO_VER | — | ✅ | | — |
| PERMISSAO_GERENCIAR | — | — | ✅ ² | — |

¹ A confirmar com a clínica ([P1–P3](../pendencias.md)); não carregado (negado). Liberar = migração com `INSERT INTO PERFIS_PERMISSOES`.
² Decisão provisória ([P4](../pendencias.md)): alguém precisa administrar as permissões.

## Matriz atual (carga inicial + migrações 001, 002, 004, 005 e 008 — 19/11/2026)
É o que vale num banco montado com `database/instalacao/01_banco_completo.sql`. Ajustes feitos depois na tela **Permissões** (`/sistema/permissoes`) não aparecem aqui.

| Permissão | Secretária | Professor | + Coordenador | Aluno |
|---|---|---|---|---|
| PACIENTE_VER | TODOS | TODOS | | VINCULADOS |
| PACIENTE_CADASTRAR | ✅ | ✅ (005) | | — |
| RESPONSAVEL_CADASTRAR | ✅ | ✅ (005) | | — |
| PACIENTE_SITUACAO_ALTERAR | — | ✅ (001) | | — |
| ATENDIMENTO_AGENDAR | ✅ | ✅ (008) | | — |
| FALTA_REGISTRAR | ✅ | ✅ (008) | | — |
| EQUIPE_GERENCIAR | — | TODOS | | — |
| ALUNO_RESPONSAVEL_TROCAR | — | ✅ | | — |
| DOCUMENTO_LER | TODOS (só lê) | TODOS | | VINCULADOS |
| DOCUMENTO_EDITAR | — | TODOS | | VINCULADOS |
| DOCUMENTO_APROVAR | — | TODOS | | — |
| MIDIA_ENVIAR | — | TODOS | | VINCULADOS |
| MODELO_TEXTO_GERENCIAR | — | ✅ | | ✅ |
| CONFIGURACAO_GERENCIAR | — | ✅ | | — |
| RELATORIO_VER | — | ✅ | | — |
| USUARIO_GERENCIAR | ✅ (002) | ✅ (005) | ✅ (001) | — |
| EQUIPE_VER | ✅ (004) | ✅ (004) | | — |
| ACADEMICO_GERENCIAR | ✅ (005) | ✅ (005) | ✅ (001) | — |
| CLINICA_GERENCIAR (clínicas e exames) | ✅ (002) | ✅ (005) | ✅ (001) | — |
| AVISO_PUBLICAR | — | ✅ (001) | | ✅ (002) |
| PERMISSAO_GERENCIAR | — | — | ✅ | — |

O coordenador soma as permissões de PROFESSOR com as da coluna "+ Coordenador".

## Telas
- Login (sem cadastro público); troca de senha; menu montado pelas permissões da sessão.
- Gestão de usuários (bloquear/inativar/redefinir senha) — junto com os cadastros de [M02](m02-cadastros.md).
- Permissões por perfil (RF04, etapa 8.12 — `/sistema/permissoes`): uma aba por perfil, permissões agrupadas por módulo, botões Não / Todos os pacientes / Só os vinculados; cada toque salva. Só para `PERMISSAO_GERENCIAR`.

A tela **esconde** o que o usuário não pode fazer, mas a garantia é sempre da API (RNF06). Um mesmo endpoint pode servir perfis diferentes com filtros diferentes (ex.: `GET /pacientes`: secretária e professor veem todos; aluno vê os vinculados).

## Critérios de aceite
- [ ] Professor, aluno e funcionário entram com e-mail e senha; paciente não tem tela de login.
- [ ] Usuário BLOQUEADO não entra; se já estiver logado, perde o acesso no próximo pedido.
- [ ] A coordenadora tem `PERMISSAO_GERENCIAR`; um professor comum não tem.
- [ ] Um aluno vê os pacientes de quem foi responsável ou com quem participou de atendimento, e não vê os demais.
- [ ] Incluir em `PERFIS_PERMISSOES` a linha `PROFESSOR/ATENDIMENTO_AGENDAR` libera o agendamento para professores sem mudar código.
- [ ] Toda rota protegida checa a permissão na API (teste sem a tela).

## Perguntas em aberto
- [ ] [P1–P4](../pendencias.md) — quem agenda/cadastra, quem monta a equipe, se a secretária troca o aluno responsável, quem administra permissões.
- [ ] [P11](../pendencias.md) — e-mail de login único entre categorias.
- [ ] [P15](../pendencias.md) — TODOS prevalece sobre VINCULADOS.

## Perfil TECNICO (13.14, migração 009, ADR-32)
- Perfil **extra por pessoa** (`PESSOAS_PERFIS`), somado ao perfil da categoria (como a coordenação soma ao professor).
- Tem só `SISTEMA_TECNICO`: configurar a integração com o Google Drive (credenciais e envio real).
- **Reservado:** não é concedido pela tela Permissões. Para dar ou tirar, usar SQL em `PESSOAS_PERFIS` (ver a migração 009).

