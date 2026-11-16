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
