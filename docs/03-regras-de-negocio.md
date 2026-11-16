# 03 — Regras de negócio

A coluna **Onde** diz quem garante a regra:
- **Banco**: constraint ou estrutura; a API não precisa repetir a regra, mas deve traduzir o erro numa mensagem clara.
- **API**: o banco não consegue garantir; a API precisa implementar e testar.
- **Tela**: só apresentação.

## Pessoas e acesso

| ID | Regra | Onde |
|---|---|---|
| RN01 | Cada pessoa pertence a **uma única** categoria: professor, aluno, funcionário, paciente ou responsável (especialização disjunta). Uma aluna que também é paciente tem **dois cadastros**. | Banco: FK composta `(id_pessoa, tipo_pessoa)` + `chk_*_tipo` |
| RN02 | O CPF é único **por categoria**, não no sistema todo (consequência da RN01). | Banco: `uk_pessoas_cpf_tipo` |
| RN03 | Só professores, alunos e funcionários têm login. Pacientes e responsáveis não têm colunas de senha. | Banco: estrutura |
| RN04 | O e-mail de login é único dentro de cada categoria. Entre categorias diferentes (ex.: professor e aluno com o mesmo e-mail) o banco não impede; a API deve recusar ao cadastrar. | Banco + **API** |
| RN05 | Usuário com situação diferente de ATIVO não tem permissões. | Banco: `vw_permissoes_pessoa` |
| RN06 | A coordenadora tem as permissões de professor mais as do perfil COORDENADOR. | Banco: `vw_permissoes_pessoa` |
| RN07 | O aluno só vê pacientes com quem teve interação: é ou já foi responsável, ou participou (executou ou acompanhou) de algum atendimento. Com acesso, vê todo o histórico do paciente. | Banco: `vw_acesso_aluno_paciente` + **API** (filtrar sempre) |

## Pacientes, responsáveis e alunos

| ID | Regra | Onde |
|---|---|---|
| RN08 | Um paciente pode ter de 0 a N responsáveis; não existe responsável "principal". | Banco |
| RN09 | Cada paciente tem **no máximo um aluno responsável atual**. Para trocar, encerra-se o vínculo atual (data_fim, `responsavel_atual = 0`) e cria-se outro, na mesma transação. | Banco: `uk_pacientes_alunos_um_atual` + **API** (transação) |
| RN10 | Vínculo atual não tem data de fim; data de fim não pode ser anterior ao início. | Banco: `chk_pac_alu_*` |
| RN11 | Mudanças de situação do paciente (alta, desligamento, arquivamento) são registradas no histórico com motivo e quem fez. | **API** grava em `pacientes_situacoes_historico` |
| RN12 | O desligamento por faltas é **sempre manual**. O sistema só mostra a contagem. | **API** (não automatizar) |

## Organização acadêmica

| ID | Regra | Onde |
|---|---|---|
| RN13 | Um aluno tem **um único grupo ATIVO por período**. Troca de grupo: encerra a matrícula atual (ENCERRADA + data final) e cria outra. O aluno pode voltar a um grupo em que já esteve. | Banco: `uk_matricula_um_grupo_ativo` |
| RN14 | Grupos são só organizacionais: não dão permissão e não se ligam a atendimentos. | Estrutura |

## Atendimentos

| ID | Regra | Onde |
|---|---|---|
| RN15 | Um atendimento pode envolver várias clínicas. | Banco: `atendimentos_clinicas` |
| RN16 | A equipe é livre: N alunos e N professores. Cada participante é **um** aluno **ou** um professor. | Banco: `chk_atend_part_xor` |
| RN17 | Tipos de participação: EXECUTOU, ACOMPANHOU, SUPERVISIONOU. SUPERVISIONOU é só para professor. | Banco: `chk_atend_part_tipo`, `chk_atend_part_supervisao` |
| RN18 | Cada atendimento tem **no máximo um** professor responsável (SUPERVISIONOU). | Banco: `uk_atend_part_um_responsavel` |
| RN19 | Para finalizar o atendimento (REALIZADO), deve haver **pelo menos um** professor responsável. | **API** |
| RN20 | A substituição do aluno responsável não é marcada: é deduzida quando o responsável na data não aparece como EXECUTOU (consulta C5b). | Consulta |
| RN21 | Um participante aparece uma vez por atendimento. | Banco: `uk_atend_part_aluno`, `uk_atend_part_professor` |
| RN22 | `falta_justificada` só existe quando a situação é FALTOU, e é obrigatório nesse caso. | Banco: `chk_atendimentos_falta` |
| RN23 | Toda falta é registrada por um usuário (quem e quando ficam no atendimento). | **API** preenche `id_pessoa_situacao` e `data_hora_situacao` |
| RN24 | Limite interno de **3 faltas não justificadas por semestre**, com exceções decididas pela clínica. Ao agendar, mostrar a contagem do período com destaque quando chegar a 2. | **Tela** + consulta C3 |
| RN25 | Atendimentos e documentos clínicos não são apagados. | Banco: ON DELETE RESTRICT |

## Documentos clínicos (evolução, PTD, PTG, anamnese)

| ID | Regra | Onde |
|---|---|---|
| RN26 | **Aluno** preenche e altera; ao salvar como final, o documento vai para **AGUARDANDO_APROVACAO**. Se o aluno alterar um documento já aprovado, ele volta para AGUARDANDO_APROVACAO. | **API** |
| RN27 | **Professor** preenche, altera e aprova. | **API** (permissão `DOCUMENTO_APROVAR`) |
| RN28 | Só um professor pode constar como aprovador, e não há aprovação sem aprovador e data. | Banco: FK para `professores` + `chk_*_aprovacao` |
| RN29 | Cada documento registra quem criou, quem alterou por último e quando. | **API** preenche `id_pessoa_ultima_alteracao` e `data_hora_ultima_alteracao` |
| RN30 | Status: RASCUNHO → AGUARDANDO_APROVACAO → APROVADO (PTD tem também CONCLUIDO). | Banco: `chk_*_situacao` |

### Evolução
| ID | Regra | Onde |
|---|---|---|
| RN31 | Uma evolução por atendimento. | Banco: `uk_evolucoes_atendimento` |
| RN32 | A evolução é **obrigatória** para todo atendimento, inclusive CANCELADO e FALTOU (nesses casos, registra só que não houve atendimento, usando o modelo de texto). | **API** + painel de pendências (C6c) |
| RN33 | A cada alteração, o texto anterior vai para `evolucoes_historico`, com quem alterou e quando. | **API** (na mesma transação) |
| RN34 | **Copiar evolução** copia o texto puro, sem formatação. | **Tela** |

### PTD
| ID | Regra | Onde |
|---|---|---|
| RN35 | Um PTD por atendimento. | Banco: `uk_ptds_atendimento` |
| RN36 | Duas aprovações: **planejamento** (APROVADO, ainda sem resultado) e **resultado** (CONCLUIDO). | Banco: `chk_ptds_fases` |
| RN37 | O PTD não bloqueia o atendimento: se não estiver aprovado, o atendimento acontece e o PTD aparece como pendente. | **API** (não bloquear) + C6b |

### PTG e anamnese
| ID | Regra | Onde |
|---|---|---|
| RN38 | Um PTG por paciente. | Banco: `uk_ptgs_paciente` |
| RN39 | Anamnese: uma ou mais por paciente, de 4 tipos fixos, com respostas em JSON válido e a versão do formulário usado. | Banco: `chk_anamneses_tipo`, `chk_anamneses_json` |
| RN40 | O informante da anamnese é só texto no formulário (não precisa estar cadastrado). | Estrutura (JSON) |

## Mídias, notificações e configuração

| ID | Regra | Onde |
|---|---|---|
| RN41 | Uma pasta do Drive por atendimento, criada no primeiro envio e reaproveitada nos seguintes. | Banco: `uk_pastas_drive_atendimento` |
| RN42 | A sequência da pasta é incremental **por paciente** (linha do tempo) e não se repete. | Banco: `uk_pastas_drive_sequencia` + **API** (MAX+1 em transação, consulta C7) |
| RN43 | A pasta pertence ao mesmo paciente do atendimento. | Banco: FK composta `(id_atendimento, id_paciente)` |
| RN44 | Pastas renomeadas ou apagadas manualmente no Drive não são responsabilidade do sistema. | Acordo com a clínica |
| RN45 | Notificação com `perfil_destino` vazio vai para todos; preenchido, só para aquele perfil. "Nova" = sem registro de leitura daquela pessoa. | Banco + consulta C8 |
| RN46 | Uma ação nova no sistema exige código **e** uma linha em `permissoes`; sem linha em `perfis_permissoes`, a ação é negada. | **API** |
