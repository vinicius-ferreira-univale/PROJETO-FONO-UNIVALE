-- =====================================================================
-- APP FONO — DADOS DE APRESENTAÇÃO (todos FICTÍCIOS — nenhum paciente real, LGPD)
-- Gerado em 18/11/2026 por database/gerar_instalacao.py — NÃO editar à mão.
--
-- Rodar UMA vez, logo depois do 01_banco_completo.sql, num banco vazio.
-- As datas dos atendimentos de demonstração são relativas ao dia da execução:
-- rode na véspera ou no dia da apresentação, para a agenda ficar "atual".
--
-- Logins (senha de todos: 123456):
--   aline@exemplo.edu, marcos@exemplo.edu, beatriz@exemplo.edu ......... professores
--   joana@exemplo.edu ................................................. secretaria
--   patrick@aluno.exemplo.edu, vinicius@aluno.exemplo.edu, miguel@aluno.exemplo.edu,
--   larissa@aluno.exemplo.edu, gabriel@aluno.exemplo.edu, isabela@aluno.exemplo.edu ... alunos
--
-- NUNCA rodar em produção.
-- =====================================================================


-- #####################################################################
-- 02_seed_dev.sql — equipe, clínicas, pacientes e documentos de exemplo
-- #####################################################################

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


-- #####################################################################
-- 04_senhas_dev.sql — senha 123456 para os logins do seed
-- #####################################################################

-- =====================================================================
-- Senhas de DESENVOLVIMENTO para os usuários fictícios do 02_seed_dev.sql.
-- Gerado por: npm run senha -w backend -- seed "<senha>"
-- Rodar depois do 02_seed_dev.sql. NUNCA usar em produção.
-- =====================================================================

USE clinica_fonoaudiologia;

UPDATE PROFESSORES SET senha_hash = '$2b$10$sq9e9/rhJDjqQl42KdWGy.1T1Ei/9M9RbsIzQir0j7ojPYpAJ26Ae' WHERE email_login = 'aline@exemplo.edu';
UPDATE PROFESSORES SET senha_hash = '$2b$10$sq9e9/rhJDjqQl42KdWGy.1T1Ei/9M9RbsIzQir0j7ojPYpAJ26Ae' WHERE email_login = 'marcos@exemplo.edu';
UPDATE ALUNOS SET senha_hash = '$2b$10$sq9e9/rhJDjqQl42KdWGy.1T1Ei/9M9RbsIzQir0j7ojPYpAJ26Ae' WHERE email_login = 'patrick@aluno.exemplo.edu';
UPDATE ALUNOS SET senha_hash = '$2b$10$sq9e9/rhJDjqQl42KdWGy.1T1Ei/9M9RbsIzQir0j7ojPYpAJ26Ae' WHERE email_login = 'vinicius@aluno.exemplo.edu';
UPDATE ALUNOS SET senha_hash = '$2b$10$sq9e9/rhJDjqQl42KdWGy.1T1Ei/9M9RbsIzQir0j7ojPYpAJ26Ae' WHERE email_login = 'miguel@aluno.exemplo.edu';
UPDATE FUNCIONARIOS SET senha_hash = '$2b$10$sq9e9/rhJDjqQl42KdWGy.1T1Ei/9M9RbsIzQir0j7ojPYpAJ26Ae' WHERE email_login = 'joana@exemplo.edu';


-- #####################################################################
-- Exames de exemplo (bloco opcional da migração 003)
-- #####################################################################

USE clinica_fonoaudiologia;

-- Exames de exemplo ligados às clínicas do seed (1 Voz · 2 Linguagem Infantil · 3 Motricidade Orofacial).
INSERT INTO EXAMES (exame, descricao) VALUES
  ('Análise Acústica da Voz',            'Parâmetros acústicos da voz (frequência, jitter, shimmer).'),
  ('Avaliação Perceptivo-Auditiva',      'Escala GRBASI.'),
  ('Avaliação de Linguagem',             'Linguagem expressiva e receptiva.'),
  ('Avaliação de Fala',                  'Fonologia e articulação.'),
  ('Avaliação Miofuncional Orofacial',   'Protocolo MBGR/AMIOFE.');

INSERT INTO CLINICAS_EXAMES (id_clinica, id_exame)
SELECT c.id_clinica, e.id_exame FROM CLINICAS c JOIN EXAMES e
 WHERE (c.clinica = 'Voz'                   AND e.exame IN ('Análise Acústica da Voz', 'Avaliação Perceptivo-Auditiva'))
    OR (c.clinica = 'Linguagem Infantil'    AND e.exame IN ('Avaliação de Linguagem', 'Avaliação de Fala'))
    OR (c.clinica = 'Motricidade Orofacial' AND e.exame IN ('Avaliação Miofuncional Orofacial', 'Avaliação de Fala'));


-- #####################################################################
-- 05_seed_demo.sql — semana movimentada: pacientes, agenda, faltas, evoluções
-- #####################################################################

-- =====================================================================
-- Dados de DEMONSTRAÇÃO — todos FICTÍCIOS (nenhum paciente real — LGPD).
-- Para apresentar o sistema com a "cara" do dia a dia da clínica.
--
-- Rodar DEPOIS de 01_schema.sql, 02_seed_dev.sql e 04_senhas_dev.sql (usa os
-- professores, alunos e clínicas do seed). Só em desenvolvimento/apresentação,
-- NUNCA em produção.
--
-- As datas são RELATIVAS ao dia em que o arquivo for executado:
--   • as 2 últimas semanas têm atendimentos realizados, faltas, 1 cancelado e
--     1 remarcado, com evoluções em todos os status;
--   • hoje e os próximos dias úteis têm atendimentos agendados.
-- Execute na véspera ou no dia da apresentação, para a agenda ficar "atual".
--
-- Novos logins (senha 123456, igual ao 04_senhas_dev.sql):
--   beatriz@exemplo.edu (professora) · larissa@aluno.exemplo.edu,
--   gabriel@aluno.exemplo.edu, isabela@aluno.exemplo.edu (alunos)
--
-- Ids de 101 em diante (não colidem com o seed). Para remover a demonstração,
-- veja o bloco comentado no fim do arquivo.
-- =====================================================================

USE clinica_fonoaudiologia;

-- ---------------------------------------------------------------------
-- Dias úteis relativos a hoje: @p1 = último dia útil antes de hoje, @p2 o anterior…
-- @f1 = hoje (ou o próximo dia útil), @f2 o seguinte…
-- ---------------------------------------------------------------------
DROP TEMPORARY TABLE IF EXISTS DEMO_DIAS;
CREATE TEMPORARY TABLE DEMO_DIAS (tipo CHAR(1) NOT NULL, ordem INT NOT NULL, dia DATE NOT NULL);

INSERT INTO DEMO_DIAS (tipo, ordem, dia)
SELECT 'P', ROW_NUMBER() OVER (ORDER BY x.dia DESC), x.dia
  FROM (SELECT CURDATE() - INTERVAL n.k DAY AS dia
          FROM (SELECT 1 AS k UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5
                UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9 UNION ALL SELECT 10
                UNION ALL SELECT 11 UNION ALL SELECT 12 UNION ALL SELECT 13 UNION ALL SELECT 14 UNION ALL SELECT 15
                UNION ALL SELECT 16 UNION ALL SELECT 17 UNION ALL SELECT 18 UNION ALL SELECT 19 UNION ALL SELECT 20) n) x
 WHERE WEEKDAY(x.dia) < 5;

INSERT INTO DEMO_DIAS (tipo, ordem, dia)
SELECT 'F', ROW_NUMBER() OVER (ORDER BY x.dia), x.dia
  FROM (SELECT CURDATE() + INTERVAL n.k DAY AS dia
          FROM (SELECT 0 AS k UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
                UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9
                UNION ALL SELECT 10 UNION ALL SELECT 11 UNION ALL SELECT 12 UNION ALL SELECT 13) n) x
 WHERE WEEKDAY(x.dia) < 5;

SELECT dia INTO @p1  FROM DEMO_DIAS WHERE tipo = 'P' AND ordem = 1;
SELECT dia INTO @p2  FROM DEMO_DIAS WHERE tipo = 'P' AND ordem = 2;
SELECT dia INTO @p3  FROM DEMO_DIAS WHERE tipo = 'P' AND ordem = 3;
SELECT dia INTO @p4  FROM DEMO_DIAS WHERE tipo = 'P' AND ordem = 4;
SELECT dia INTO @p5  FROM DEMO_DIAS WHERE tipo = 'P' AND ordem = 5;
SELECT dia INTO @p6  FROM DEMO_DIAS WHERE tipo = 'P' AND ordem = 6;
SELECT dia INTO @p7  FROM DEMO_DIAS WHERE tipo = 'P' AND ordem = 7;
SELECT dia INTO @p8  FROM DEMO_DIAS WHERE tipo = 'P' AND ordem = 8;
SELECT dia INTO @p9  FROM DEMO_DIAS WHERE tipo = 'P' AND ordem = 9;
SELECT dia INTO @p10 FROM DEMO_DIAS WHERE tipo = 'P' AND ordem = 10;
SELECT dia INTO @f1  FROM DEMO_DIAS WHERE tipo = 'F' AND ordem = 1;
SELECT dia INTO @f2  FROM DEMO_DIAS WHERE tipo = 'F' AND ordem = 2;
SELECT dia INTO @f3  FROM DEMO_DIAS WHERE tipo = 'F' AND ordem = 3;
SELECT dia INTO @f4  FROM DEMO_DIAS WHERE tipo = 'F' AND ordem = 4;
SELECT dia INTO @f6  FROM DEMO_DIAS WHERE tipo = 'F' AND ordem = 6;

SET @senha = '$2b$10$sq9e9/rhJDjqQl42KdWGy.1T1Ei/9M9RbsIzQir0j7ojPYpAJ26Ae'; -- 123456 (só desenvolvimento)

START TRANSACTION;

-- ---------------------------------------------------------------------
-- Pessoas
-- ---------------------------------------------------------------------
INSERT INTO PESSOAS (id_pessoa, tipo_pessoa, nome_completo, cpf, data_nascimento, email, whatsapp) VALUES
  (101, 'PROFESSOR',   'Beatriz Nogueira Prado',     NULL, NULL,         'beatriz@exemplo.edu', NULL),
  (102, 'ALUNO',       'Larissa Campos Freitas',     NULL, NULL,         NULL, NULL),
  (103, 'ALUNO',       'Gabriel Moura Santos',       NULL, NULL,         NULL, NULL),
  (104, 'ALUNO',       'Isabela Duarte Ramos',       NULL, NULL,         NULL, NULL),
  (111, 'PACIENTE',    'Helena Cardoso Lima',        NULL, '2019-04-12', NULL, NULL),
  (112, 'PACIENTE',    'Davi Lucas Andrade',         NULL, '2017-09-30', NULL, NULL),
  (113, 'PACIENTE',    'Maria Aparecida dos Santos', NULL, '1961-02-08', NULL, '33999990111'),
  (114, 'PACIENTE',    'Pedro Henrique Barbosa',     NULL, '2016-05-21', NULL, NULL),
  (115, 'PACIENTE',    'Sofia Azevedo Rocha',        NULL, '2021-01-15', NULL, NULL),
  (116, 'PACIENTE',    'Antônio Ferreira Neto',      NULL, '1949-10-03', NULL, '33999990116'),
  (117, 'PACIENTE',    'Carla Regina Moraes',        NULL, '1985-06-17', NULL, '33999990117'),
  (118, 'PACIENTE',    'Enzo Gabriel Pires',         NULL, '2018-12-01', NULL, NULL),
  (121, 'RESPONSAVEL', 'Juliana Cardoso Lima',       NULL, NULL,         NULL, '33999990121'),
  (122, 'RESPONSAVEL', 'Ricardo Andrade',            NULL, NULL,         NULL, '33999990122'),
  (123, 'RESPONSAVEL', 'Fernanda Barbosa',           NULL, NULL,         NULL, '33999990123'),
  (124, 'RESPONSAVEL', 'Camila Azevedo Rocha',       NULL, NULL,         NULL, '33999990124'),
  (125, 'RESPONSAVEL', 'Tatiane Pires',              NULL, NULL,         NULL, '33999990125');

INSERT INTO PROFESSORES (id_professor, id_pessoa, registro_crfa, coordenador, email_login, senha_hash) VALUES
  (101, 101, 'CRFa 6-00101', 0, 'beatriz@exemplo.edu', @senha);

INSERT INTO ALUNOS (id_aluno, id_pessoa, ra, email_login, senha_hash) VALUES
  (101, 102, 'RA0101', 'larissa@aluno.exemplo.edu', @senha),
  (102, 103, 'RA0102', 'gabriel@aluno.exemplo.edu', @senha),
  (103, 104, 'RA0103', 'isabela@aluno.exemplo.edu', @senha);

INSERT INTO PACIENTES (id_paciente, id_pessoa, cod_prontuario, local_fisico_prontuario) VALUES
  (101, 111, 'PR-0101', 'Arquivo B, gaveta 1'),
  (102, 112, 'PR-0102', 'Arquivo B, gaveta 1'),
  (103, 113, 'PR-0103', 'Arquivo B, gaveta 1'),
  (104, 114, 'PR-0104', 'Arquivo B, gaveta 2'),
  (105, 115, 'PR-0105', 'Arquivo B, gaveta 2'),
  (106, 116, 'PR-0106', 'Arquivo B, gaveta 2'),
  (107, 117, 'PR-0107', 'Arquivo B, gaveta 3'),
  (108, 118, 'PR-0108', 'Arquivo B, gaveta 3');

INSERT INTO RESPONSAVEIS (id_responsavel, id_pessoa) VALUES
  (101, 121), (102, 122), (103, 123), (104, 124), (105, 125);

-- Crianças com responsável; adultos (Maria, Antônio, Carla) sem.
INSERT INTO RESPONSAVEIS_PACIENTES (id_responsavel, id_paciente, grau_parentesco) VALUES
  (101, 101, 'Mãe'),
  (102, 102, 'Pai'),
  (103, 104, 'Mãe'),
  (104, 105, 'Mãe'),
  (105, 108, 'Mãe');

-- ---------------------------------------------------------------------
-- Acadêmico: novos alunos matriculados no período do seed (2026/2)
-- ---------------------------------------------------------------------
INSERT INTO MATRICULAS (id_grupo, id_aluno, id_periodo_letivo, data_inicio, data_fim, situacao) VALUES
  (1, 101, 1, '2026-08-01', NULL, 'ATIVA'),
  (2, 102, 1, '2026-08-01', NULL, 'ATIVA'),
  (2, 103, 1, '2026-08-01', NULL, 'ATIVA');

-- ---------------------------------------------------------------------
-- Aluno responsável (Antônio trocou de aluno em 01/10, com histórico)
-- ---------------------------------------------------------------------
INSERT INTO PACIENTES_ALUNOS (id_paciente, id_aluno, data_inicio, data_fim, responsavel_atual, motivo_alteracao, id_pessoa_registro) VALUES
  (101, 101, '2026-08-01', NULL,         1, NULL, 1),
  (102, 102, '2026-08-01', NULL,         1, NULL, 1),
  (103, 103, '2026-08-01', NULL,         1, NULL, 1),
  (104, 1,   '2026-08-01', NULL,         1, NULL, 1),
  (105, 101, '2026-08-01', NULL,         1, NULL, 1),
  (106, 102, '2026-08-01', '2026-09-30', 0, 'Aluno mudou de grupo', 1),
  (106, 3,   '2026-10-01', NULL,         1, NULL, 1),
  (107, 2,   '2026-08-01', NULL,         1, NULL, 1),
  (108, 102, '2026-08-01', NULL,         1, NULL, 1);

-- ---------------------------------------------------------------------
-- Atendimentos (clínicas do seed: 1 Voz · 2 Linguagem Infantil · 3 Motricidade Orofacial)
-- Joana (pessoa 6) registra faltas, cancelamento e remarcação.
-- ---------------------------------------------------------------------
INSERT INTO ATENDIMENTOS (id_atendimento, id_paciente, data_hora_agendada, data_hora_atendimento, situacao,
                          falta_justificada, justificativa_situacao, id_pessoa_situacao, data_hora_situacao) VALUES
  -- Passado: realizados, faltas, cancelado, remarcado
  (101, 101, TIMESTAMP(@p7,  '09:00'), TIMESTAMP(@p7,  '09:05'), 'REALIZADO', NULL, NULL, NULL, NULL),
  (102, 101, TIMESTAMP(@p2,  '09:00'), TIMESTAMP(@p2,  '09:05'), 'REALIZADO', NULL, NULL, NULL, NULL),
  (103, 102, TIMESTAMP(@p8,  '10:00'), TIMESTAMP(@p8,  '10:05'), 'REALIZADO', NULL, NULL, NULL, NULL),
  (104, 102, TIMESTAMP(@p3,  '10:00'), NULL,                     'FALTOU',    1,    'Atestado médico (virose) entregue à secretaria', 6, TIMESTAMP(@p3, '10:40')),
  (105, 103, TIMESTAMP(@p6,  '14:00'), TIMESTAMP(@p6,  '14:05'), 'REALIZADO', NULL, NULL, NULL, NULL),
  (106, 103, TIMESTAMP(@p1,  '14:00'), TIMESTAMP(@p1,  '14:05'), 'REALIZADO', NULL, NULL, NULL, NULL),
  (107, 104, TIMESTAMP(@p9,  '15:00'), TIMESTAMP(@p9,  '15:05'), 'REALIZADO', NULL, NULL, NULL, NULL),
  (108, 104, TIMESTAMP(@p4,  '15:00'), NULL,                     'FALTOU',    0,    'Não compareceu e não avisou', 6, TIMESTAMP(@p4, '15:40')),
  (109, 105, TIMESTAMP(@p7,  '16:00'), NULL,                     'FALTOU',    0,    'Responsável não avisou', 6, TIMESTAMP(@p7, '16:40')),
  (110, 105, TIMESTAMP(@p2,  '16:00'), NULL,                     'FALTOU',    0,    'Não compareceu; telefone sem resposta', 6, TIMESTAMP(@p2, '16:40')),
  (111, 106, TIMESTAMP(@p8,  '08:00'), TIMESTAMP(@p8,  '08:05'), 'REALIZADO', NULL, NULL, NULL, NULL),
  (112, 106, TIMESTAMP(@p3,  '08:00'), NULL,                     'CANCELADO', NULL, 'Paciente com consulta médica no mesmo horário; avisou com antecedência', 6, TIMESTAMP(@p4, '11:00')),
  (113, 107, TIMESTAMP(@p6,  '11:00'), TIMESTAMP(@p6,  '11:05'), 'REALIZADO', NULL, NULL, NULL, NULL),
  (114, 107, TIMESTAMP(@p1,  '11:00'), TIMESTAMP(@p1,  '11:05'), 'REALIZADO', NULL, NULL, NULL, NULL),
  (115, 108, TIMESTAMP(@p5,  '13:00'), TIMESTAMP(@p5,  '13:05'), 'REALIZADO', NULL, NULL, NULL, NULL),
  (116, 108, TIMESTAMP(@p10, '13:00'), NULL,                     'REMARCADO', NULL, 'Responsável pediu para trocar o dia', 6, TIMESTAMP(@p10, '09:00')),
  -- Hoje e próximos dias úteis: agendados
  (117, 101, TIMESTAMP(@f1, '09:00'), NULL, 'AGENDADO', NULL, NULL, NULL, NULL),
  (118, 103, TIMESTAMP(@f1, '14:00'), NULL, 'AGENDADO', NULL, NULL, NULL, NULL),
  (119, 104, TIMESTAMP(@f1, '15:00'), NULL, 'AGENDADO', NULL, NULL, NULL, NULL),
  (120, 102, TIMESTAMP(@f2, '10:00'), NULL, 'AGENDADO', NULL, NULL, NULL, NULL),
  (121, 105, TIMESTAMP(@f2, '16:00'), NULL, 'AGENDADO', NULL, NULL, NULL, NULL),
  (122, 1,   TIMESTAMP(@f2, '14:00'), NULL, 'AGENDADO', NULL, NULL, NULL, NULL),
  (123, 107, TIMESTAMP(@f3, '11:00'), NULL, 'AGENDADO', NULL, NULL, NULL, NULL),
  (124, 106, TIMESTAMP(@f3, '08:00'), NULL, 'AGENDADO', NULL, NULL, NULL, NULL),
  (125, 108, TIMESTAMP(@f4, '13:00'), NULL, 'AGENDADO', NULL, NULL, NULL, NULL),
  (126, 2,   TIMESTAMP(@f4, '16:00'), NULL, 'AGENDADO', NULL, NULL, NULL, NULL),
  (127, 101, TIMESTAMP(@f6, '09:00'), NULL, 'AGENDADO', NULL, NULL, NULL, NULL),
  (128, 103, TIMESTAMP(@f6, '14:00'), NULL, 'AGENDADO', NULL, NULL, NULL, NULL);

INSERT INTO ATENDIMENTOS_CLINICAS (id_atendimento, id_clinica) VALUES
  (101, 2), (102, 2), (102, 3), (103, 3), (104, 3), (105, 1), (106, 1), (107, 2), (108, 2),
  (109, 2), (110, 2), (111, 3), (112, 3), (113, 1), (114, 1), (115, 3), (116, 3),
  (117, 2), (118, 1), (119, 2), (120, 3), (121, 2), (122, 1), (123, 1), (124, 3), (125, 3),
  (126, 2), (127, 2), (128, 1);

-- Equipe: 1 professor responsável (SUPERVISIONOU) por atendimento realizado.
-- 117 (hoje) já tem equipe montada; 120 tem aluno mas ainda sem professor (a tela avisa).
INSERT INTO ATENDIMENTOS_PARTICIPANTES (id_atendimento, id_aluno, id_professor, tipo_participacao, autor_evolucao, observacao) VALUES
  (101, 101,  NULL, 'EXECUTOU',      1, NULL),
  (101, NULL, 1,    'SUPERVISIONOU', 0, NULL),
  (102, 101,  NULL, 'EXECUTOU',      1, NULL),
  (102, NULL, 1,    'SUPERVISIONOU', 0, NULL),
  (103, 102,  NULL, 'EXECUTOU',      1, NULL),
  (103, 103,  NULL, 'ACOMPANHOU',    0, NULL),
  (103, NULL, 101,  'SUPERVISIONOU', 0, NULL),
  (105, 103,  NULL, 'EXECUTOU',      1, NULL),
  (105, NULL, 2,    'SUPERVISIONOU', 0, NULL),
  (106, 103,  NULL, 'EXECUTOU',      1, NULL),
  (106, 101,  NULL, 'ACOMPANHOU',    0, NULL),
  (106, NULL, 2,    'SUPERVISIONOU', 0, NULL),
  (107, 1,    NULL, 'EXECUTOU',      1, NULL),
  (107, NULL, 1,    'SUPERVISIONOU', 0, NULL),
  (111, 3,    NULL, 'EXECUTOU',      1, NULL),
  (111, NULL, 101,  'SUPERVISIONOU', 0, NULL),
  (113, 2,    NULL, 'EXECUTOU',      1, NULL),
  (113, 1,    NULL, 'ACOMPANHOU',    0, NULL),
  (113, NULL, 2,    'SUPERVISIONOU', 0, NULL),
  (114, 2,    NULL, 'EXECUTOU',      1, NULL),
  (114, NULL, 2,    'SUPERVISIONOU', 0, NULL),
  (115, 102,  NULL, 'EXECUTOU',      1, NULL),
  (115, 103,  NULL, 'EXECUTOU',      0, 'Substituiu o colega na segunda metade da sessão'),
  (115, NULL, 101,  'SUPERVISIONOU', 0, NULL),
  (117, 101,  NULL, 'EXECUTOU',      0, NULL),
  (117, NULL, 1,    'SUPERVISIONOU', 0, NULL),
  (120, 102,  NULL, 'EXECUTOU',      0, NULL);

-- ---------------------------------------------------------------------
-- Modelos de texto extras (botões da evolução)
-- ---------------------------------------------------------------------
INSERT INTO MODELOS_TEXTO (nome_botao, texto, ordem, id_pessoa_criacao) VALUES
  ('ORIENTAÇÃO À FAMÍLIA', 'Realizada orientação ao responsável sobre estimulação de linguagem em casa (nomear objetos, ampliar frases, leitura compartilhada).', 4, 1),
  ('HIGIENE VOCAL',        'Reforçadas as orientações de higiene vocal: hidratação, evitar pigarro e grito, repouso vocal após uso intenso.', 5, 2),
  ('ENCERRAMENTO',         'Ao final da sessão, foram combinadas as atividades para casa; paciente/responsável demonstrou compreensão.', 6, 1);

-- ---------------------------------------------------------------------
-- Evoluções: aprovadas, aguardando aprovação, rascunho e faltando (pendências)
-- Sem evolução de propósito: 108 e 110 (faltas) → aparecem nas pendências. 116 (remarcado): P6 em aberto.
-- ---------------------------------------------------------------------
INSERT INTO EVOLUCOES (id_evolucao, id_atendimento, texto, situacao, id_pessoa_criacao, data_hora_criacao,
                       id_pessoa_ultima_alteracao, data_hora_ultima_alteracao, id_professor_aprovacao, data_hora_aprovacao) VALUES
  (101, 101, 'Paciente compareceu ao atendimento, colaborativa durante a sessão. Trabalhada nomeação de figuras (animais e alimentos) e ampliação de enunciados de duas para três palavras. Respondeu bem a pistas fonêmicas. Orientada a família sobre leitura compartilhada.',
       'APROVADO', 102, TIMESTAMP(@p7, '17:00'), 1, TIMESTAMP(@p7, '19:00'), 1, TIMESTAMP(@p7, '19:00')),
  (102, 102, 'Paciente compareceu ao atendimento. Atividades de compreensão de ordens simples e complexas com apoio visual; acertou 7 de 10 ordens complexas. Iniciado jogo de turnos para estimular a narrativa.',
       'AGUARDANDO_APROVACAO', 102, TIMESTAMP(@p2, '17:30'), 102, TIMESTAMP(@p2, '17:50'), NULL, NULL),
  (103, 103, 'Realizados exercícios isotônicos de lábios e língua e treino de vedamento labial. Iniciado treino de deglutição com alimento pastoso. Paciente apresentou boa adesão; responsável orientado sobre a respiração nasal em casa.',
       'APROVADO', 103, TIMESTAMP(@p8, '17:00'), 101, TIMESTAMP(@p8, '19:00'), 101, TIMESTAMP(@p8, '19:00')),
  (104, 104, 'Paciente não compareceu ao atendimento (falta justificada com atestado médico). Não houve evolução nesta data.',
       'APROVADO', 103, TIMESTAMP(@p3, '11:00'), NULL, NULL, 101, TIMESTAMP(@p3, '19:00')),
  (105, 105, 'Realizados exercícios de aquecimento vocal com trato vocal semiocluído (canudo em água) e orientação de higiene vocal. Paciente referiu melhora da rouquidão matinal e redução do pigarro.',
       'APROVADO', 104, TIMESTAMP(@p6, '17:00'), 2, TIMESTAMP(@p6, '18:30'), 2, TIMESTAMP(@p6, '19:00')),
  (106, 106, 'Paciente compareceu ao atendimento. Exercícios de ressonância e coordenação pneumofonoarticulatória',
       'RASCUNHO', 104, TIMESTAMP(@p1, '16:00'), 104, TIMESTAMP(@p1, '16:10'), NULL, NULL),
  (107, 107, 'Atividades de consciência fonológica (rima e segmentação silábica) e leitura de palavras dissílabas. Melhora na identificação de rimas; ainda apresenta trocas surdo/sonoras na escrita.',
       'APROVADO', 3, TIMESTAMP(@p9, '17:00'), 1, TIMESTAMP(@p9, '19:00'), 1, TIMESTAMP(@p9, '19:00')),
  (109, 109, 'Paciente não compareceu ao atendimento. Não houve evolução nesta data.',
       'APROVADO', 102, TIMESTAMP(@p7, '17:30'), NULL, NULL, 1, TIMESTAMP(@p7, '19:10')),
  (111, 111, 'Paciente compareceu ao atendimento. Realizados exercícios de mobilidade de língua e bochechas e treino de mastigação bilateral alternada. Relatou menos cansaço ao mastigar.',
       'APROVADO', 5, TIMESTAMP(@p8, '10:00'), 101, TIMESTAMP(@p8, '18:00'), 101, TIMESTAMP(@p8, '18:00')),
  (112, 112, 'Atendimento cancelado. Não houve evolução nesta data.',
       'APROVADO', 5, TIMESTAMP(@p3, '09:00'), NULL, NULL, 101, TIMESTAMP(@p3, '18:00')),
  (113, 113, 'Avaliação perceptivo-auditiva: voz rouco-soprosa grau leve. Iniciada terapia com exercícios de fonação em tubo e orientações sobre o uso da voz em sala de aula (paciente é professora).',
       'APROVADO', 4, TIMESTAMP(@p6, '13:00'), 2, TIMESTAMP(@p6, '18:00'), 2, TIMESTAMP(@p6, '18:00')),
  (114, 114, 'Paciente compareceu ao atendimento. Exercícios de fonação em tubo e vibração de língua; boa execução. Relatou uso de microfone em sala, conforme orientado.',
       'AGUARDANDO_APROVACAO', 4, TIMESTAMP(@p1, '13:00'), 4, TIMESTAMP(@p1, '13:20'), NULL, NULL),
  (115, 115, 'Paciente compareceu ao atendimento, agitado no início. Treino de deglutição com sólidos e exercícios de vedamento labial com apoio de espelho. Concluiu as atividades propostas.',
       'AGUARDANDO_APROVACAO', 103, TIMESTAMP(@p5, '15:00'), 103, TIMESTAMP(@p5, '15:20'), NULL, NULL);

-- Versão anterior guardada (a evolução 105 foi corrigida pela professora antes de aprovar)
INSERT INTO EVOLUCOES_HISTORICOS (id_evolucao, texto_anterior, id_pessoa_alteracao, data_hora_alteracao) VALUES
  (105, 'Realizados exercícios de aquecimento vocal e orientação de higiene vocal.', 2, TIMESTAMP(@p6, '18:30'));

-- ---------------------------------------------------------------------
-- PTD: concluído, aprovado aguardando resultado, aguardando aprovação, rascunho (atendimento futuro)
-- ---------------------------------------------------------------------
INSERT INTO PTDS (id_ptd, id_atendimento, diagnostico_fonoaudiologico, alteracao, objetivo_especifico, estrategia,
                  resultado, referencia, situacao, id_pessoa_criacao, data_hora_criacao, id_professor_aprovacao, data_hora_aprovacao) VALUES
  (101, 103, 'Respiração oral e deglutição atípica',
       '1. Vedamento labial insuficiente\n2. Interposição lingual na deglutição',
       '1. Adequar o vedamento labial\n2. Adequar o padrão de deglutição',
       '1. Exercícios isotônicos de lábios\n2. Treino de deglutição com pastoso',
       'Paciente realizou os exercícios com boa adesão; vedamento labial mantido por 2 minutos com apoio visual.', NULL,
       'CONCLUIDO', 103, TIMESTAMP(@p9, '18:00'), 101, TIMESTAMP(@p9, '19:00')),
  (102, 113, 'Disfonia comportamental',
       '1. Rouquidão ao fim do dia\n2. Uso intenso da voz em sala de aula',
       '1. Reduzir a rouquidão\n2. Adequar o uso profissional da voz',
       '1. Fonação em tubo\n2. Orientação sobre amplificação e pausas',
       NULL, NULL,
       'APROVADO', 4, TIMESTAMP(@p7, '18:00'), 2, TIMESTAMP(@p7, '20:00')),
  (103, 114, 'Disfonia comportamental',
       '1. Rouquidão ao fim do dia',
       '1. Reduzir a rouquidão',
       '1. Fonação em tubo e vibração de língua',
       NULL, NULL,
       'AGUARDANDO_APROVACAO', 4, TIMESTAMP(@p2, '18:00'), NULL, NULL),
  (104, 117, 'Atraso de linguagem expressiva',
       '1. Enunciados curtos (até 3 palavras)',
       '1. Ampliar para frases de 4 palavras',
       '1. Jogo simbólico com modelagem de frases',
       NULL, NULL,
       'RASCUNHO', 102, TIMESTAMP(@p1, '18:00'), NULL, NULL);

-- ---------------------------------------------------------------------
-- PTG (1 por paciente)
-- ---------------------------------------------------------------------
INSERT INTO PTGS (id_ptg, id_paciente, data_avaliacao, hipotese_diagnostica, alteracao, objetivo_especifico, estrategia,
                  situacao, id_pessoa_criacao, id_professor_aprovacao, data_hora_aprovacao) VALUES
  (101, 101, '2026-08-14', 'Atraso de linguagem expressiva',
       '1. Vocabulário reduzido\n2. Enunciados curtos', '1. Ampliar o vocabulário\n2. Ampliar a extensão dos enunciados',
       '1 e 2. Terapia lúdica com modelagem e expansão; orientação familiar', 'APROVADO', 102, 1, '2026-08-20 10:00'),
  (102, 102, '2026-08-15', 'Respiração oral e deglutição atípica',
       '1. Vedamento labial insuficiente\n2. Deglutição com interposição lingual', '1. Adequar tônus e mobilidade orofacial\n2. Adequar a deglutição',
       '1 e 2. Mioterapia orofacial e treino funcional', 'APROVADO', 103, 101, '2026-08-21 10:00'),
  (103, 103, '2026-08-18', 'Disfonia comportamental (nódulos vocais, laudo do otorrino)',
       '1. Rouquidão\n2. Pigarro frequente', '1. Melhorar a qualidade vocal\n2. Eliminar o pigarro',
       '1 e 2. Terapia vocal direta e higiene vocal', 'AGUARDANDO_APROVACAO', 104, NULL, NULL),
  (104, 107, '2026-08-19', 'Disfonia por uso profissional da voz',
       '1. Fadiga vocal ao fim do dia', '1. Reduzir a fadiga vocal',
       '1. Exercícios de trato vocal semiocluído e orientação de uso profissional', 'RASCUNHO', 4, NULL, NULL);

-- ---------------------------------------------------------------------
-- Drive: pastas SIMULADAS (prefixo simulado- = trava desligada; a tela mostra "simulada")
-- ---------------------------------------------------------------------
INSERT INTO ATENDIMENTOS_PASTAS_DRIVE (id_atendimento, id_paciente, sequencia, drive_folder_id, drive_folder_url, nome_pasta, id_pessoa_criacao) VALUES
  (105, 103, 1, 'simulado-demo-0105', 'https://drive.google.com/drive/folders/simulado-demo-0105',
       CONCAT('001_', DATE_FORMAT(@p6, '%Y%m%d'), '_maria-aparecida-dos-santos'), 104),
  (113, 107, 1, 'simulado-demo-0113', 'https://drive.google.com/drive/folders/simulado-demo-0113',
       CONCAT('001_', DATE_FORMAT(@p6, '%Y%m%d'), '_carla-regina-moraes'), 4);

-- ---------------------------------------------------------------------
-- Quadro de avisos
-- ---------------------------------------------------------------------
INSERT INTO NOTIFICACOES (id_notificacao, tipo_evento, mensagem, tabela_ref, id_ref, id_perfil_destino, id_pessoa_autor, data_hora) VALUES
  (101, 'DOCUMENTO_APROVADO',             'Evolução de Maria Aparecida dos Santos: aprovada.',            'EVOLUCOES', 105,  NULL, 2,   TIMESTAMP(@p6, '19:00')),
  (102, 'PTD_CRIADO',                     'Novo PTD de Carla Regina Moraes.',                             'PTDS',      103,  NULL, 4,   TIMESTAMP(@p2, '18:00')),
  (103, 'DOCUMENTO_AGUARDANDO_APROVACAO', 'Evolução de Helena Cardoso Lima: aguardando aprovação.',       'EVOLUCOES', 102,  NULL, 102, TIMESTAMP(@p2, '17:50')),
  (104, 'DOCUMENTO_AGUARDANDO_APROVACAO', 'Evolução de Enzo Gabriel Pires: aguardando aprovação.',        'EVOLUCOES', 115,  NULL, 103, TIMESTAMP(@p5, '15:20')),
  (105, 'DOCUMENTO_AGUARDANDO_APROVACAO', 'Evolução de Carla Regina Moraes: aguardando aprovação.',       'EVOLUCOES', 114,  NULL, 4,   TIMESTAMP(@p1, '13:20')),
  (106, 'DOCUMENTO_AGUARDANDO_APROVACAO', 'PTD de Carla Regina Moraes: aguardando aprovação.',            'PTDS',      103,  NULL, 4,   TIMESTAMP(@p1, '13:25')),
  (107, 'PACIENTE_ATRIBUIDO',             'Paciente Antônio Ferreira Neto (pront. PR-0106) agora com Miguel Antunes Pereira.', 'PACIENTES', 106, NULL, 1, '2026-10-01 08:00'),
  (108, 'AVISO_MANUAL',                   'Lembrete: registrem a evolução em até 48 horas após o atendimento.', NULL, NULL, NULL, 1, TIMESTAMP(@p3, '08:00')),
  (109, 'AVISO_MANUAL',                   'Supervisão coletiva na sexta-feira às 17h, sala 12.',          NULL,        NULL,
       (SELECT id_perfil FROM PERFIS WHERE codigo = 'ALUNO'), 101, TIMESTAMP(@p1, '12:00'));

COMMIT;

DROP TEMPORARY TABLE IF EXISTS DEMO_DIAS;

-- Conferência rápida
SELECT situacao, COUNT(*) AS atendimentos FROM ATENDIMENTOS WHERE id_atendimento BETWEEN 101 AND 199 GROUP BY situacao;

-- =====================================================================
-- REMOVER A DEMONSTRAÇÃO (antes da carga real). Tire os comentários e rode.
-- • Apaga os pacientes e responsáveis da demonstração (ids 101–199), os atendimentos deles
--   (inclusive os criados durante a apresentação), documentos, pastas e avisos.
-- • A professora e os alunos da demonstração são INATIVADOS, não apagados: se entraram no
--   sistema, a auditoria (LOGS_AUDITORIA) aponta para eles e não deve ser apagada.
-- =====================================================================
-- START TRANSACTION;
-- DROP TEMPORARY TABLE IF EXISTS DEMO_ATENDIMENTOS;
-- CREATE TEMPORARY TABLE DEMO_ATENDIMENTOS AS
--   SELECT a.id_atendimento FROM ATENDIMENTOS a
--    WHERE a.id_atendimento BETWEEN 101 AND 199 OR a.id_paciente BETWEEN 101 AND 199;
-- DELETE FROM NOTIFICACOES WHERE id_notificacao BETWEEN 101 AND 199
--    OR (tabela_ref = 'PACIENTES' AND id_ref BETWEEN 101 AND 199);
-- DELETE FROM ATENDIMENTOS_PASTAS_DRIVE WHERE id_atendimento IN (SELECT id_atendimento FROM DEMO_ATENDIMENTOS);
-- DELETE FROM EVOLUCOES_HISTORICOS WHERE id_evolucao IN
--   (SELECT e.id_evolucao FROM EVOLUCOES e JOIN DEMO_ATENDIMENTOS d ON d.id_atendimento = e.id_atendimento);
-- DELETE FROM EVOLUCOES WHERE id_atendimento IN (SELECT id_atendimento FROM DEMO_ATENDIMENTOS);
-- DELETE FROM PTDS WHERE id_atendimento IN (SELECT id_atendimento FROM DEMO_ATENDIMENTOS);
-- DELETE FROM ANAMNESES WHERE id_paciente BETWEEN 101 AND 199
--    OR id_atendimento IN (SELECT id_atendimento FROM DEMO_ATENDIMENTOS);
-- DELETE FROM ATENDIMENTOS_PARTICIPANTES WHERE id_atendimento IN (SELECT id_atendimento FROM DEMO_ATENDIMENTOS);
-- DELETE FROM ATENDIMENTOS_CLINICAS WHERE id_atendimento IN (SELECT id_atendimento FROM DEMO_ATENDIMENTOS);
-- DELETE FROM ATENDIMENTOS WHERE id_atendimento IN (SELECT id_atendimento FROM DEMO_ATENDIMENTOS);
-- DELETE FROM PTGS WHERE id_paciente BETWEEN 101 AND 199;
-- DELETE FROM PACIENTES_SITUACOES_HISTORICOS WHERE id_paciente BETWEEN 101 AND 199;
-- DELETE FROM PACIENTES_ALUNOS WHERE id_paciente BETWEEN 101 AND 199;
-- DELETE FROM RESPONSAVEIS_PACIENTES WHERE id_paciente BETWEEN 101 AND 199 OR id_responsavel BETWEEN 101 AND 199;
-- DELETE FROM RESPONSAVEIS WHERE id_responsavel BETWEEN 101 AND 199;
-- DELETE FROM PACIENTES WHERE id_paciente BETWEEN 101 AND 199;
-- DELETE FROM PESSOAS WHERE id_pessoa BETWEEN 111 AND 199 AND tipo_pessoa IN ('PACIENTE', 'RESPONSAVEL');
-- DELETE FROM MATRICULAS WHERE id_aluno BETWEEN 101 AND 199;
-- DELETE FROM MODELOS_TEXTO WHERE nome_botao IN ('ORIENTAÇÃO À FAMÍLIA', 'HIGIENE VOCAL', 'ENCERRAMENTO');
-- UPDATE PROFESSORES SET situacao = 'INATIVO' WHERE id_professor BETWEEN 101 AND 199;
-- UPDATE ALUNOS SET situacao = 'INATIVO' WHERE id_aluno BETWEEN 101 AND 199;
-- DROP TEMPORARY TABLE IF EXISTS DEMO_ATENDIMENTOS;
-- COMMIT;
