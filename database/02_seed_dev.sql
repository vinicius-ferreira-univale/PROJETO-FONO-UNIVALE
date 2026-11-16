-- =====================================================================
-- Dados de EXEMPLO para desenvolvimento — todos FICTÍCIOS.
-- Rodar depois de 01_schema.sql, só em ambiente de desenvolvimento.
-- As senhas são marcadores ('TROCAR_...'): gere hashes reais (bcrypt/argon2)
-- pela própria aplicação antes de testar o login.
--
-- O 01_schema.sql já carrega perfis, permissões e a matriz de acesso.
-- =====================================================================

USE clinica_fonoaudiologia;

-- ---------------------------------------------------------------------
-- Pessoas (cada pessoa tem um único tipo; o subtipo bate com tipo_pessoa)
-- ---------------------------------------------------------------------
INSERT INTO PESSOAS (id_pessoa, tipo_pessoa, nome_completo, cpf, data_nascimento, email, whatsapp) VALUES
  ( 1, 'PROFESSOR',   'Aline Ferreira Costa',       NULL, NULL,         'aline@exemplo.edu',  NULL),
  ( 2, 'PROFESSOR',   'Marcos Vieira Lima',         NULL, NULL,         'marcos@exemplo.edu', NULL),
  ( 3, 'ALUNO',       'Patrick Souza Almeida',      NULL, NULL,         NULL,                 NULL),
  ( 4, 'ALUNO',       'Vinícius Rocha Dias',        NULL, NULL,         NULL,                 NULL),
  ( 5, 'ALUNO',       'Miguel Antunes Pereira',     NULL, NULL,         NULL,                 NULL),
  ( 6, 'FUNCIONARIO', 'Joana Martins Silva',        NULL, NULL,         NULL,                 NULL),
  ( 7, 'PACIENTE',    'João Carlos Ribeiro',        NULL, '1958-03-14', NULL,                 '33999990001'),
  ( 8, 'PACIENTE',    'Laura Mendes Oliveira',      NULL, '2020-07-02', NULL,                 NULL),
  ( 9, 'PACIENTE',    'Rafael Gomes Teixeira',      NULL, '2018-11-20', NULL,                 NULL),
  (10, 'RESPONSAVEL', 'Ana Paula Mendes Oliveira',  NULL, NULL,         NULL,                 '33999990002'),
  (11, 'RESPONSAVEL', 'Carlos Gomes Teixeira',      NULL, NULL,         NULL,                 '33999990003');

INSERT INTO PROFESSORES (id_professor, id_pessoa, registro_crfa, coordenador, email_login, senha_hash) VALUES
  (1, 1, 'CRFa 6-00001', 1, 'aline@exemplo.edu',  'TROCAR_HASH'),
  (2, 2, 'CRFa 6-00002', 0, 'marcos@exemplo.edu', 'TROCAR_HASH');

INSERT INTO ALUNOS (id_aluno, id_pessoa, ra, email_login, senha_hash) VALUES
  (1, 3, 'RA0001', 'patrick@aluno.exemplo.edu', 'TROCAR_HASH'),
  (2, 4, 'RA0002', 'vinicius@aluno.exemplo.edu','TROCAR_HASH'),
  (3, 5, 'RA0003', 'miguel@aluno.exemplo.edu',  'TROCAR_HASH');

INSERT INTO FUNCIONARIOS (id_funcionario, id_pessoa, cargo, email_login, senha_hash) VALUES
  (1, 6, 'SECRETÁRIA', 'joana@exemplo.edu', 'TROCAR_HASH');

INSERT INTO PACIENTES (id_paciente, id_pessoa, cod_prontuario, local_fisico_prontuario) VALUES
  (1, 7, 'PR-0001', 'Arquivo A, gaveta 1'),
  (2, 8, 'PR-0002', 'Arquivo A, gaveta 1'),
  (3, 9, 'PR-0003', 'Arquivo A, gaveta 2');

INSERT INTO RESPONSAVEIS (id_responsavel, id_pessoa) VALUES (1, 10), (2, 11);
INSERT INTO RESPONSAVEIS_PACIENTES (id_responsavel, id_paciente, grau_parentesco) VALUES
  (1, 2, 'Mãe'),
  (2, 3, 'Pai');
-- João (paciente 1) é adulto e não tem responsável: permitido.

-- ---------------------------------------------------------------------
-- Organização acadêmica
-- ---------------------------------------------------------------------
INSERT INTO PERIODOS_LETIVOS (id_periodo_letivo, periodo, data_inicio, data_fim) VALUES
  (1, '2026/2', '2026-08-01', '2026-12-20');

INSERT INTO GRUPOS (id_grupo, grupo) VALUES (1, 'GP 1'), (2, 'GP 2');

-- Miguel trocou do GP 1 para o GP 2 em 01/10 (1 grupo ATIVO por período).
INSERT INTO MATRICULAS (id_grupo, id_aluno, id_periodo_letivo, data_inicio, data_fim, situacao) VALUES
  (1, 1, 1, '2026-08-01', NULL,         'ATIVA'),
  (1, 2, 1, '2026-08-01', NULL,         'ATIVA'),
  (1, 3, 1, '2026-08-01', '2026-10-01', 'ENCERRADA'),
  (2, 3, 1, '2026-10-01', NULL,         'ATIVA');

-- ---------------------------------------------------------------------
-- Clínicas ("exames")
-- ---------------------------------------------------------------------
INSERT INTO CLINICAS (id_clinica, clinica) VALUES
  (1, 'Voz'),
  (2, 'Linguagem Infantil'),
  (3, 'Motricidade Orofacial');

-- ---------------------------------------------------------------------
-- Aluno responsável por paciente (com histórico)
-- Laura: Patrick foi responsável até 30/09; desde 01/10 é o Vinícius.
-- ---------------------------------------------------------------------
INSERT INTO PACIENTES_ALUNOS (id_paciente, id_aluno, data_inicio, data_fim, responsavel_atual, motivo_alteracao, id_pessoa_registro) VALUES
  (1, 1, '2026-08-01', NULL,         1, NULL,                        1),
  (2, 1, '2026-08-01', '2026-09-30', 0, 'Redistribuição de pacientes', 1),
  (2, 2, '2026-10-01', NULL,         1, NULL,                        1),
  (3, 3, '2026-08-01', NULL,         1, NULL,                        1);

-- ---------------------------------------------------------------------
-- Atendimentos (agendados pela secretária)
-- ---------------------------------------------------------------------
INSERT INTO ATENDIMENTOS (id_atendimento, id_paciente, data_hora_agendada, data_hora_atendimento, situacao,
                          falta_justificada, justificativa_situacao, id_pessoa_situacao, data_hora_situacao) VALUES
  (1, 1, '2026-11-05 14:00', '2026-11-05 14:05', 'REALIZADO', NULL, NULL, NULL, NULL),
  (2, 1, '2026-11-12 14:00', '2026-11-12 14:10', 'REALIZADO', NULL, NULL, NULL, NULL),
  (3, 2, '2026-11-12 15:00', NULL,               'FALTOU',    0,    'Não compareceu e não avisou', 6, '2026-11-12 15:40'),
  (4, 2, '2026-11-19 15:00', NULL,               'AGENDADO',  NULL, NULL, NULL, NULL),
  (5, 3, '2026-11-12 16:00', '2026-11-12 16:00', 'REALIZADO', NULL, NULL, NULL, NULL);

INSERT INTO ATENDIMENTOS_CLINICAS (id_atendimento, id_clinica) VALUES
  (1, 1), (2, 1), (2, 3), (3, 2), (4, 2), (5, 2);

-- Equipe de cada atendimento (1 professor responsável = SUPERVISIONOU).
-- Em 12/11 o Patrick faltou: Vinícius executou o atendimento do João.
INSERT INTO ATENDIMENTOS_PARTICIPANTES (id_atendimento, id_aluno, id_professor, tipo_participacao, autor_evolucao) VALUES
  (1, 1,    NULL, 'EXECUTOU',      1),
  (1, 2,    NULL, 'ACOMPANHOU',    0),
  (1, NULL, 1,    'SUPERVISIONOU', 0),
  (2, 2,    NULL, 'EXECUTOU',      1),
  (2, 3,    NULL, 'ACOMPANHOU',    0),
  (2, NULL, 2,    'SUPERVISIONOU', 0),
  (5, 3,    NULL, 'EXECUTOU',      1),
  (5, NULL, 1,    'SUPERVISIONOU', 0);

-- ---------------------------------------------------------------------
-- Modelos de texto (botões na tela de evolução)
-- ---------------------------------------------------------------------
INSERT INTO MODELOS_TEXTO (nome_botao, texto, ordem, id_pessoa_criacao) VALUES
  ('CANCELADO', 'Atendimento cancelado. Não houve evolução nesta data.', 1, 1),
  ('FALTOU',    'Paciente não compareceu ao atendimento. Não houve evolução nesta data.', 2, 1),
  ('ABERTURA',  'Paciente compareceu ao atendimento, colaborativo durante a sessão.', 3, 3);

-- ---------------------------------------------------------------------
-- Documentos clínicos (regra de aprovação)
-- ---------------------------------------------------------------------
-- Evoluções: 1 aprovada, 1 aguardando, 1 do atendimento com falta
INSERT INTO EVOLUCOES (id_evolucao, id_atendimento, texto, situacao, id_pessoa_criacao,
                       id_pessoa_ultima_alteracao, data_hora_ultima_alteracao,
                       id_professor_aprovacao, data_hora_aprovacao) VALUES
  (1, 1, 'Realizados exercícios de aquecimento vocal e orientação de higiene vocal. Paciente referiu melhora da rouquidão matinal.',
      'APROVADO', 3, 1, '2026-11-05 18:00', 1, '2026-11-05 18:00'),
  (2, 2, 'Aplicada fotobiomodulação e exercícios de trato vocal semiocluído. Bom desempenho nas tarefas propostas.',
      'AGUARDANDO_APROVACAO', 4, 4, '2026-11-12 17:30', NULL, NULL),
  (3, 3, 'Paciente não compareceu ao atendimento. Não houve evolução nesta data.',
      'AGUARDANDO_APROVACAO', 4, NULL, NULL, NULL, NULL);
-- Exemplo de versão anterior guardada
INSERT INTO EVOLUCOES_HISTORICOS (id_evolucao, texto_anterior, id_pessoa_alteracao, data_hora_alteracao) VALUES
  (1, 'Realizados exercícios de aquecimento vocal.', 1, '2026-11-05 18:00');

-- PTD: um concluído (2 aprovações), um aprovado aguardando o resultado
INSERT INTO PTDS (id_atendimento, diagnostico_fonoaudiologico, alteracao, objetivo_especifico, estrategia,
                  resultado, referencia, situacao, id_pessoa_criacao,
                  id_professor_aprovacao, data_hora_aprovacao) VALUES
  (1, 'Disfonia comportamental',
      '1. Rouquidão matinal\n2. Uso excessivo da voz',
      '1. Reduzir a rouquidão\n2. Adequar a higiene vocal',
      '1 e 2. Aquecimento vocal e orientação de higiene vocal',
      'Paciente realizou os exercícios com boa adesão.', NULL,
      'CONCLUIDO', 3, 1, '2026-11-05 18:10'),
  (2, 'Disfonia comportamental',
      '1. Rouquidão matinal',
      '1. Reduzir a rouquidão',
      '1. Fotobiomodulação e exercícios de trato vocal semiocluído',
      NULL, NULL,
      'APROVADO', 4, 2, '2026-11-11 20:00');

-- PTG: 1 por paciente
INSERT INTO PTGS (id_paciente, data_avaliacao, hipotese_diagnostica, alteracao, objetivo_especifico, estrategia,
                  situacao, id_pessoa_criacao, id_professor_aprovacao, data_hora_aprovacao) VALUES
  (1, '2026-08-10', 'Disfonia comportamental',
      '1. Rouquidão\n2. Fadiga vocal', '1. Melhorar a qualidade vocal\n2. Reduzir a fadiga',
      '1 e 2. Terapia vocal direta e indireta', 'APROVADO', 3, 1, '2026-08-15 10:00');

-- Anamnese (resposta em JSON, estrutura definida no front-end)
INSERT INTO ANAMNESES (id_paciente, id_atendimento, tipo_formulario, versao_formulario, data_avaliacao,
                       queixa_principal, encaminhado_por, resposta, situacao, id_pessoa_criacao,
                       id_professor_aprovacao, data_hora_aprovacao) VALUES
  (1, NULL, 'ANAMNESE_VOCAL', '1.0', '2026-08-10', 'Rouquidão há 6 meses', 'Otorrinolaringologista',
   '{"habitos_vocais": {"grita": true, "pigarreia": true}, "hidratacao_copos_dia": 4, "expectativa": "Voltar a cantar no coral"}',
   'APROVADO', 3, 1, '2026-08-12 09:00');

-- ---------------------------------------------------------------------
-- Drive: pasta raiz configurada + pastas criadas (sequência por paciente)
-- ---------------------------------------------------------------------
INSERT INTO CONFIGURACOES (chave, valor, descricao, id_pessoa_alteracao) VALUES
  ('drive_pasta_raiz_id', 'ID_DA_PASTA_RAIZ_NO_DRIVE', 'Pasta do Google Drive onde o sistema cria as pastas dos atendimentos', 1);

INSERT INTO ATENDIMENTOS_PASTAS_DRIVE (id_atendimento, id_paciente, sequencia, drive_folder_id, drive_folder_url, nome_pasta, id_pessoa_criacao) VALUES
  (1, 1, 1, 'FAKE_FOLDER_1', 'https://drive.google.com/drive/folders/FAKE_FOLDER_1', '001_20261105_joaocarlosribeiro', 3),
  (2, 1, 2, 'FAKE_FOLDER_2', 'https://drive.google.com/drive/folders/FAKE_FOLDER_2', '002_20261112_joaocarlosribeiro', 4);

-- ---------------------------------------------------------------------
-- Notificações (quadro geral e por perfil) e leitura
-- ---------------------------------------------------------------------
INSERT INTO NOTIFICACOES (tipo_evento, mensagem, tabela_ref, id_ref, id_perfil_destino, id_pessoa_autor) VALUES
  ('PTD_CRIADO',   'Novo PTD para o atendimento de 12/11', 'PTDS', 2, NULL, 4),
  ('AVISO_MANUAL', 'Reunião dos alunos na sexta às 17h',   NULL, NULL,
                   (SELECT id_perfil FROM PERFIS WHERE codigo = 'ALUNO'), 1);
INSERT INTO NOTIFICACOES_LEITURAS (id_notificacao, id_pessoa) VALUES (1, 1);
