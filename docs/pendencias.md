# Pendências com a clínica

> Perguntas que só a clínica (professora coordenadora) ou o dono podem responder. **Fonte única**: os módulos apenas apontam para cá.
> Ao receber a resposta: marcar `[x]`, anotar a data e a resposta, registrar a decisão em [decisoes.md](decisoes.md) e ajustar o módulo.
> A coluna **Bloqueia** diz a partir de qual etapa do [roadmap](roadmap.md) a resposta é necessária.
> Índice geral: [SPEC.md](SPEC.md).

## Abertas

| # | Pergunta | Impacto quando decidir | Bloqueia | Módulo |
|---|---|---|---|---|
| P1 | Professores também agendam, cadastram pacientes e responsáveis e registram faltas, ou só a secretária? | Linhas em `PERFIS_PERMISSOES` (migração) | 4.6 / 6.2 | [M01](modulos/m01-acesso-e-permissoes.md) |
| P2 | Quem monta a equipe do atendimento: a secretária ao agendar, o professor, ou o aluno se adicionando? | Linhas em `PERFIS_PERMISSOES` (`EQUIPE_GERENCIAR`) | 6.3 | [M05](modulos/m05-agenda-e-atendimentos.md) |
| P3 | A secretária pode trocar o aluno responsável? | Linha em `PERFIS_PERMISSOES` | 5.4 | [M04](modulos/m04-pacientes.md) |
| P4 | Quem administra as permissões: só a coordenadora (provisório) ou todos os professores? | Linha em `PERFIS_PERMISSOES` | 8.12 | [M01](modulos/m01-acesso-e-permissoes.md) |
| P5 | Nome da pasta no Drive: aceitar `001_20261112_nome` (3 dígitos, data aaaammdd)? Criar uma subpasta por paciente? | Só código; subpasta por paciente exige coluna `drive_folder_id` em `PACIENTES` | 8.2 | [M10](modulos/m10-midias-drive.md) |
| P6 | Atendimento **REMARCADO** também exige evolução? | Regra da API (RN32) e consulta C6c | 7.3 | [M05](modulos/m05-agenda-e-atendimentos.md), [M06](modulos/m06-evolucao.md) |
| P7 | O atestado de falta justificada deve ser guardado como arquivo? (Sugestão: na pasta do Drive do atendimento.) | Só código | 8.4 | [M10](modulos/m10-midias-drive.md) |
| P8 | Autenticação no Google: a UNIVALE permite Drive compartilhado com conta de serviço, ou será OAuth com uma conta da clínica? | Só configuração | 8.2 | [M10](modulos/m10-midias-drive.md) |
| P9 | Lista final de eventos que geram notificação automática. | Só código | 8.5 | [M11](modulos/m11-notificacoes.md) |
| P10 | Fazer compressão de vídeo e áudio antes do envio (citado na reunião)? | Só código (cliente) | 10.3 | [M10](modulos/m10-midias-drive.md) |
| P11 | E-mail de login deve ser único **entre** categorias (professor e aluno com o mesmo e-mail)? Hoje o banco só garante dentro de cada categoria. | API recusa (RN04) ou migração com tabela/índice único | 4.4 | [M01](modulos/m01-acesso-e-permissoes.md) |
| P12 | Exclusão física de registros clínicos e política de retenção LGPD (por quanto tempo guardar, quem pode pedir exclusão). | Regra + possivelmente migração | 11.2 | [Auditoria](modulos/transversal-auditoria-lgpd.md) |
| P13 | PTD depois de CONCLUIDO: o professor pode alterar? A alteração do aluno volta para AGUARDANDO_APROVACAO de qual fase? | Regra da API | 7.5 | [M07](modulos/m07-ptd.md) |
| P14 | Toda linha de `PESSOAS` deve ter o subtipo do seu `tipo_pessoa`. Aceitamos garantir só pela API (transação), sem trigger? | API (proposta) ou trigger | 4.4 | [M02](modulos/m02-cadastros.md) |
| P15 | Permissão com os dois escopos para o mesmo perfil: confirmar que **TODOS prevalece** sobre VINCULADOS (já é o que a C1 faz). | Só confirmação | 4.2 | [M01](modulos/m01-acesso-e-permissoes.md) |
| P17 | Triagem Infantil — nomeação das 29 figuras: o papel só lista as palavras. O sistema marca **acerto / troca / omissão** por figura (como a documentação previa) + campo para anotar a produção da criança. Está bom? Precisa de "distorção" ou de marcar nomeação × imitação por figura? | Nova versão do esquema (1.1) | — | [M09](modulos/m09-anamneses.md) |
| P18 | Folha de evolução impressa: o sistema imprime **só as evoluções aprovadas** (rascunho e "aguardando" ficam fora, com aviso na tela). Está certo, ou a folha deve sair com tudo, marcando o que não foi aprovado? | Só código | 9.2 | [M06](modulos/m06-evolucao.md) |
| P19 | Permissões novas (migração 001): **coordenação** cadastra equipe, acadêmico e clínicas; **professores** mudam a situação do paciente e publicam aviso. A secretária deve também cadastrar alunos/professores ou clínicas? Algum aluno publica aviso? | Linha em `PERFIS_PERMISSOES` | 1.3 | [M01](modulos/m01-acesso-e-permissoes.md) |
| P16 | Índices e desempenho: revisar após consultas reais e volume representativo. | Migração de índices | 11.1 | — |

P16 é técnica (dono), não da clínica.

## Já resolvidas (histórico)
Q1–Q18, regras de aprovação e de acesso dos alunos, formulários oficiais (PTD, PTG, evolução e 4 anamneses) e carga de permissões de 12/11/2026:
ver [decisoes.md](decisoes.md) e [legado/reuniao/respostas_q1-q18.txt](legado/reuniao/respostas_q1-q18.txt).
