# 10 — Pendências com a clínica

Nada aqui muda a estrutura principal do banco. Cada item diz o que muda quando for decidido.

| # | Pergunta | Impacto quando decidir |
|---|---|---|
| P1 | Professores também agendam, cadastram pacientes e responsáveis e registram faltas, ou só a secretária? | Linhas em `perfis_permissoes` |
| P2 | Quem monta a equipe do atendimento: a secretária ao agendar, o professor, ou o aluno se adicionando? | Linhas em `perfis_permissoes` (`EQUIPE_GERENCIAR`) |
| P3 | A secretária pode trocar o aluno responsável? | Linha em `perfis_permissoes` |
| P4 | Quem administra as permissões: só a coordenadora (provisório) ou todos os professores? | Linha em `perfis_permissoes` |
| P5 | Nome da pasta no Drive: aceitar o formato recomendado `001_20261112_nome` (3 dígitos, data aaaammdd)? E criar uma subpasta por paciente? | Só código; a subpasta por paciente exige uma coluna `drive_folder_id` em `pacientes` |
| P6 | Atendimento **REMARCADO** também exige evolução? | Regra da API (RN32) |
| P7 | O atestado de falta justificada deve ser guardado como arquivo? (Sugestão: na pasta do Drive do atendimento.) | Só código |
| P8 | Autenticação no Google: a UNIVALE permite Drive compartilhado com conta de serviço, ou será OAuth com uma conta da clínica? | Só configuração |
| P9 | Lista final de eventos que geram notificação automática. | Só código |
| P10 | Avaliar compressão de vídeo e áudio antes do envio (citado na reunião). | Só código (cliente) |

## Já resolvidas (histórico)
Q1–Q18, regras de aprovação e de acesso dos alunos, formulários oficiais (PTD, PTG, evolução e 4 anamneses): ver [09-decisoes.md](09-decisoes.md) e `referencias/reuniao/respostas_q1-q18.txt`.
