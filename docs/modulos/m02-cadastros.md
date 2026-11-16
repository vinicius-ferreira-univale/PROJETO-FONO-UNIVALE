# M02 — Cadastros de pessoas

> Código:
> - backend: `backend/src/modules/pessoas/` (professores, alunos, funcionários) e `backend/src/modules/pacientes/` (pacientes, responsáveis);
> - frontend: `frontend/src/features/equipe/`, `frontend/src/features/pacientes/`.
>
> Etapas **4.4–4.7** do [roadmap](../roadmap.md). Fonte: respostas Q1–Q3, ADR-01 e ADR-02. Índice geral: [../SPEC.md](../SPEC.md).

## Para que serve
Cadastrar quem usa o sistema (professores, alunos, secretária) e quem é atendido (pacientes e seus responsáveis), com busca rápida.

## Como funciona
1. Toda pessoa tem uma linha em `PESSOAS` (dados comuns + `tipo_pessoa`) e **uma** linha no subtipo (`PROFESSORES`, `ALUNOS`, `FUNCIONARIOS`, `PACIENTES` ou `RESPONSAVEIS`).
2. A API grava as duas linhas **na mesma transação** e confere que o subtipo bate com `tipo_pessoa` (o banco não garante — [B-02](../backlog.md), [P14](../pendencias.md)).
3. Responsáveis se ligam a um ou mais pacientes com grau de parentesco (`RESPONSAVEIS_PACIENTES`).

## Requisitos

| ID | Requisito | Prior. |
|---|---|---|
| RF06 | Cadastrar professores, alunos e funcionários (com login). | A |
| RF07 | Cadastrar pacientes (prontuário, local físico do prontuário, CNS opcional). | A |
| RF08 | Cadastrar responsáveis e ligá-los a um ou mais pacientes, com grau de parentesco. Paciente pode não ter responsável. | A |
| RF09 | Busca de pessoas por nome, CPF, RA ou prontuário; em homônimos, mostrar o identificador (RA, prontuário). | A |

## Regras de negócio

| ID | Regra | Onde |
|---|---|---|
| RN01 | Cada pessoa pertence a **uma única** categoria (especialização disjunta). Uma aluna que também é paciente tem **dois cadastros**. | Banco: `chk_pessoas_tipo_pessoa` + **API** (subtipo bate com `tipo_pessoa`, na mesma transação) |
| RN02 | O CPF é único **por categoria**, não no sistema todo (consequência da RN01). | Banco: `uk_pessoas_cpf_tipo_pessoa` |
| RN04 | E-mail de login não pode repetir entre categorias (o banco só garante dentro de cada uma). | **API** ([P11](../pendencias.md)) |
| RN08 | Um paciente pode ter de 0 a N responsáveis; não existe responsável "principal". | Banco |

## Exemplos da clínica
> A Sra. Ana é responsável por dois filhos pacientes e, depois, também passa a ser atendida → ela tem um cadastro de responsável e outro de paciente (Q2).
> Uma aluna de Fonoaudiologia que vira paciente da clínica → dois cadastros, mesmo CPF (Q1 = b).

## Dados
| O quê | Onde fica | Observação |
|---|---|---|
| Nome, CPF, nascimento, contato | `PESSOAS` | `email` é contato, não login |
| Login | `PROFESSORES/ALUNOS/FUNCIONARIOS.email_login`, `senha_hash` | view `VW_LOGINS` une os três |
| Prontuário | `PACIENTES.cod_prontuario`, `local_fisico_prontuario`, `cns` | |
| Vínculo responsável | `RESPONSAVEIS_PACIENTES.grau_parentesco` | |

## Permissões
`PACIENTE_CADASTRAR`, `RESPONSAVEL_CADASTRAR` (secretária). Cadastro de professores/alunos/funcionários: definir permissão (hoje não há código no catálogo — ver [B-01](../backlog.md)).

## API (pacientes e responsáveis — etapa 4.6)

| Rota | Permissão | Faz |
|---|---|---|
| `GET /api/pacientes?busca=&situacao=&pagina=&porPagina=` | `PACIENTE_VER` (com escopo) | Lista paginada; busca por nome, prontuário, CPF ou CNS; traz o aluno responsável atual (diferencia homônimos pelo prontuário) |
| `GET /api/pacientes/:id` | `PACIENTE_VER` (com escopo) | Ficha + responsáveis; grava VIEW na auditoria; fora do escopo → 404 |
| `POST /api/pacientes` · `PUT /api/pacientes/:id` | `PACIENTE_CADASTRAR` | Cria/edita (PESSOAS + PACIENTES na mesma transação; PUT parcial) |
| `POST /api/pacientes/:id/responsaveis` | `RESPONSAVEL_CADASTRAR` | Liga um responsável existente (`id_responsavel`) **ou** cadastra e liga um novo (`novo: {…}`) |
| `PUT` · `DELETE /api/pacientes/:id/responsaveis/:idVinculo` | `RESPONSAVEL_CADASTRAR` | Edita parentesco/observação · desfaz o vínculo (não apaga ninguém) |
| `GET /api/responsaveis?busca=` · `GET /:id` · `POST` · `PUT /:id` | `RESPONSAVEL_CADASTRAR` | Cadastro de responsáveis (busca por nome, CPF, telefone) |

Campos vazios (`""`) apagam o valor; campo ausente no PUT mantém o atual. CPF, telefone e CNS são gravados só com números.

## Critérios de aceite
- [ ] Cadastrar uma paciente com o mesmo CPF de uma aluna funciona (são duas pessoas).
- [ ] Cadastrar dois pacientes com o mesmo CPF é recusado com mensagem clara.
- [ ] Paciente adulto pode ficar sem responsável; criança pode ter mãe, pai e avó.
- [ ] Na busca, homônimos aparecem com RA ou prontuário.

## Perguntas em aberto
- [ ] [P11](../pendencias.md), [P14](../pendencias.md).
