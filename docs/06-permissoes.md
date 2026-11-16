# 06 — Permissões

## Modelo

```
PERFIS (PROFESSOR, COORDENADOR, ALUNO, FUNCIONARIO)
   └── PERFIS_PERMISSOES (perfil, código, escopo TODOS | VINCULADOS)
           └── PERMISSOES (catálogo de ações com código fixo)
```

- **O perfil vem da tabela de login**: professor, aluno ou funcionário. **COORDENADOR** se soma ao perfil de professor quando `professores.coordenador = 1`.
- **Escopo**: `TODOS` = qualquer paciente; `VINCULADOS` = só pacientes de `vw_acesso_aluno_paciente` (alunos que são ou foram responsáveis, ou participaram de algum atendimento).
- **Sem linha = negado.**
- `vw_permissoes_pessoa` devolve as permissões efetivas de cada pessoa **ativa**. Se o mesmo código vier com os dois escopos, vale `TODOS` (consulta C1).

## Como a API aplica

1. **No login:** valida a senha em `vw_logins`, carrega as permissões (C1) e as coloca na sessão ou no token, junto com `id_pessoa`, perfil e `id_aluno`/`id_professor`/`id_funcionario`.
2. **Em cada rota:** um guard verifica o código da permissão (ex.: `@RequerPermissao('DOCUMENTO_APROVAR')`).
3. **Escopo VINCULADOS:** toda consulta que envolve paciente recebe o filtro `id_paciente IN (SELECT id_paciente FROM vw_acesso_aluno_paciente WHERE id_aluno = ?)`. Isso vale também para atendimentos, documentos e mídias, sempre pelo paciente.
4. **Regras estruturais** não dependem da tabela: mesmo que alguém configure "aluno aprova documento", o banco recusa, porque o aprovador precisa ser professor.
5. **Alteração de permissões** exige `PERMISSAO_GERENCIAR` e grava em `logs_auditoria`.
6. **Cache:** ao mudar `perfis_permissoes`, as sessões abertas só veem a mudança no próximo login. Se for preciso efeito imediato, invalide o cache de permissões.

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
| `RELATORIO_VER` | Relatórios | Ver relatórios e painel | não |

## Carga inicial (definida com a clínica em 12/11/2026)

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

¹ Ainda a confirmar com a clínica; não carregado (negado). Para liberar: `INSERT INTO perfis_permissoes (perfil, codigo_permissao, escopo) VALUES (...)`.
² Decisão provisória do projeto: alguém precisa administrar as permissões.

## Rotas e telas

A tela deve **esconder** o que o usuário não pode fazer, mas a garantia é sempre da API (RNF06). Um mesmo endpoint pode servir perfis diferentes com filtros diferentes, por exemplo `GET /pacientes`: secretária e professor veem todos; aluno vê os vinculados.
