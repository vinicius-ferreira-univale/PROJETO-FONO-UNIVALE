-- =============================================================================
-- Migração:      009_perfil_tecnico_configuracoes_cifradas
-- Título:        Perfil TECNICO (por pessoa) e configurações longas/cifradas (credenciais do Google)
-- Etapa / ref.:  13.14 / R-117
-- Proposta em:   2026-11-19
-- Status:        Executada
-- Execução:      local: 2026-11-19 (dono; o passo 5 foi refeito à parte com o e-mail de login do dono) | produção: PENDENTE
-- Motivo:        Decisão do dono (19/11, ADR-32): o responsável técnico configura o Google Drive (credenciais e trava
--                de envio real) DENTRO do sistema, sem editar o .env. Credenciais ficam no banco CIFRADAS (AES-256,
--                chave CONFIG_CHAVE só no .env). Só quem tem o perfil TECNICO vê e altera.
--                  1. CONFIGURACOES.valor vira TEXT (a chave privada da conta de serviço tem ~1.700 caracteres, e
--                     cifrada fica maior que os 1.000 de hoje).
--                  2. PESSOAS_PERFIS: perfis extras dados a uma pessoa específica (hoje perfil = categoria da
--                     pessoa; COORDENADOR é marca do professor). Não há tela para conceder: só por SQL, de propósito.
--                  3. Perfil TECNICO + permissão SISTEMA_TECNICO (reservada: a tela Permissões não concede a outros).
--                  4. VW_PERMISSOES_PESSOA passa a somar os perfis de PESSOAS_PERFIS.
--                  5. Dá o perfil TECNICO ao dono — TROQUE o e-mail de login na linha SET @email_tecnico antes de rodar.
-- Reversão:      DELETE pp FROM PERFIS_PERMISSOES pp JOIN PERFIS pf ON pf.id_perfil = pp.id_perfil WHERE pf.codigo = 'TECNICO';
--                DROP TABLE PESSOAS_PERFIS;  (antes: recriar a VW_PERMISSOES_PESSOA como no 01_schema.sql)
--                DELETE FROM PERMISSOES WHERE codigo = 'SISTEMA_TECNICO'; DELETE FROM PERFIS WHERE codigo = 'TECNICO';
--                (valor TEXT pode ficar; voltar a VARCHAR(1000) só se nenhuma configuração passar disso)
-- =============================================================================

USE clinica_fonoaudiologia;

-- 1. Valor das configurações sem o limite de 1.000 caracteres
ALTER TABLE CONFIGURACOES MODIFY valor TEXT NOT NULL;

-- 2. Perfis extras por pessoa
CREATE TABLE PESSOAS_PERFIS (
  id_pessoa_perfil     INT       AUTO_INCREMENT PRIMARY KEY,
  id_pessoa            INT       NOT NULL,
  id_perfil            INT       NOT NULL,
  id_pessoa_concessao  INT       NULL,       -- quem concedeu (NULL = carga por SQL)
  data_hora_concessao  DATETIME  NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT uk_pessoas_perfis_pessoa_perfil UNIQUE (id_pessoa, id_perfil),
  INDEX idx_pessoas_perfis_perfil (id_perfil)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

ALTER TABLE PESSOAS_PERFIS
  ADD CONSTRAINT fk_pessoas_perfis_pessoas FOREIGN KEY (id_pessoa) REFERENCES PESSOAS (id_pessoa)
    ON DELETE CASCADE ON UPDATE RESTRICT,
  ADD CONSTRAINT fk_pessoas_perfis_perfis FOREIGN KEY (id_perfil) REFERENCES PERFIS (id_perfil)
    ON DELETE CASCADE ON UPDATE RESTRICT,
  ADD CONSTRAINT fk_pessoas_perfis_pessoas_concessao FOREIGN KEY (id_pessoa_concessao) REFERENCES PESSOAS (id_pessoa)
    ON DELETE SET NULL ON UPDATE RESTRICT;

-- 3. Perfil e permissão do técnico
INSERT INTO PERFIS (codigo, descricao)
SELECT 'TECNICO', 'Responsável técnico pelo sistema (integrações; soma ao perfil da pessoa)'
 WHERE NOT EXISTS (SELECT 1 FROM PERFIS WHERE codigo = 'TECNICO');

INSERT INTO PERMISSOES (codigo, modulo, descricao, usa_escopo) VALUES
  ('SISTEMA_TECNICO', 'SISTEMA', 'Configurar integrações (Google Drive: credenciais e envio real) — reservada ao técnico', 0);

INSERT INTO PERFIS_PERMISSOES (id_perfil, id_permissao, escopo)
SELECT pf.id_perfil, pm.id_permissao, 'TODOS'
  FROM PERFIS pf JOIN PERMISSOES pm ON pm.codigo = 'SISTEMA_TECNICO'
 WHERE pf.codigo = 'TECNICO'
   AND NOT EXISTS (SELECT 1 FROM PERFIS_PERMISSOES x WHERE x.id_perfil = pf.id_perfil AND x.id_permissao = pm.id_permissao);

-- 4. Permissões efetivas: perfil da categoria + COORDENADOR + perfis extras da pessoa
CREATE OR REPLACE VIEW VW_PERMISSOES_PESSOA AS
  SELECT l.id_pessoa, l.perfil, pm.codigo AS codigo_permissao, pp.escopo
    FROM VW_LOGINS l
    JOIN PERFIS pf             ON pf.codigo       = l.perfil
    JOIN PERFIS_PERMISSOES pp  ON pp.id_perfil    = pf.id_perfil
    JOIN PERMISSOES pm         ON pm.id_permissao = pp.id_permissao
   WHERE l.situacao = 'ATIVO'
  UNION
  SELECT p.id_pessoa, 'COORDENADOR', pm.codigo, pp.escopo
    FROM PROFESSORES p
    JOIN PERFIS pf             ON pf.codigo       = 'COORDENADOR'
    JOIN PERFIS_PERMISSOES pp  ON pp.id_perfil    = pf.id_perfil
    JOIN PERMISSOES pm         ON pm.id_permissao = pp.id_permissao
   WHERE p.coordenador = 1 AND p.situacao = 'ATIVO'
  UNION
  SELECT l.id_pessoa, pf.codigo, pm.codigo, pp.escopo
    FROM PESSOAS_PERFIS ps
    JOIN VW_LOGINS l           ON l.id_pessoa     = ps.id_pessoa AND l.situacao = 'ATIVO'
    JOIN PERFIS pf             ON pf.id_perfil    = ps.id_perfil
    JOIN PERFIS_PERMISSOES pp  ON pp.id_perfil    = pf.id_perfil
    JOIN PERMISSOES pm         ON pm.id_permissao = pp.id_permissao;

-- 5. O dono como técnico. TROQUE o e-mail abaixo pelo SEU e-mail de login no sistema antes de rodar.
SET @email_tecnico = 'SEU_EMAIL_DE_LOGIN@univale.br';

INSERT INTO PESSOAS_PERFIS (id_pessoa, id_perfil)
SELECT DISTINCT l.id_pessoa, pf.id_perfil
  FROM VW_LOGINS l
  JOIN PERFIS pf ON pf.codigo = 'TECNICO'
 WHERE l.email_login = @email_tecnico
   AND NOT EXISTS (SELECT 1 FROM PESSOAS_PERFIS x WHERE x.id_pessoa = l.id_pessoa AND x.id_perfil = pf.id_perfil);

-- Conferência: deve listar você com SISTEMA_TECNICO.
-- SELECT * FROM VW_PERMISSOES_PESSOA WHERE codigo_permissao = 'SISTEMA_TECNICO';
