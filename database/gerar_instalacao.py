"""Gera os scripts de instalação do zero em database/instalacao/ (só arquivos; não executa nada no banco).

  01_banco_completo.sql      = 01_schema.sql + migrações de migrations/APPROVED/ (na ordem do número)
  02_dados_apresentacao.sql  = 02_seed_dev.sql + 04_senhas_dev.sql + exames de exemplo + 05_seed_demo.sql

Uso:  python database/gerar_instalacao.py
Rodar de novo sempre que uma migração for para APPROVED/ ou um seed mudar.
"""
import io
import os
import re
from datetime import date

RAIZ = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.join(RAIZ, 'instalacao')


def ler(*caminho):
    return io.open(os.path.join(RAIZ, *caminho), encoding='utf-8').read().rstrip() + '\n'


def bloco(titulo, texto):
    return f"\n\n-- #####################################################################\n-- {titulo}\n-- #####################################################################\n\n{texto}"


def gerar_banco():
    pasta = os.path.join(RAIZ, 'migrations', 'APPROVED')
    migracoes = sorted(f for f in os.listdir(pasta) if re.match(r'^\d{3}_.*\.sql$', f))
    lista = '\n'.join(f'--   {m}' for m in migracoes)
    cabecalho = f"""-- =====================================================================
-- APP FONO — BANCO COMPLETO (instalação do zero)
-- Gerado em {date.today():%d/%m/%Y} por database/gerar_instalacao.py — NÃO editar à mão.
--
-- Conteúdo, nesta ordem:
--   01_schema.sql (tabelas, relacionamentos, views, perfis e permissões)
{lista}
--
-- Executar SOMENTE em servidor sem o banco clinica_fonoaudiologia (ou depois de apagá-lo:
--   DROP DATABASE clinica_fonoaudiologia;  — apaga TODOS os dados).
-- Requer MySQL 8.0.19+. No MySQL Workbench: abrir o arquivo e executar tudo (raio sem cursor).
-- Depois, para a apresentação: 02_dados_apresentacao.sql.
-- =====================================================================
"""
    partes = [cabecalho, bloco('01_schema.sql', ler('01_schema.sql'))]
    for m in migracoes:
        partes.append(bloco(f'Migração {m}', ler('migrations', 'APPROVED', m)))
    partes.append("\n-- Fim. Conferência rápida:\n-- SELECT COUNT(*) AS tabelas FROM information_schema.TABLES WHERE TABLE_SCHEMA = 'clinica_fonoaudiologia';\n")
    return ''.join(partes), migracoes


EXAMES = """USE clinica_fonoaudiologia;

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
"""


def gerar_dados():
    cabecalho = f"""-- =====================================================================
-- APP FONO — DADOS DE APRESENTAÇÃO (todos FICTÍCIOS — nenhum paciente real, LGPD)
-- Gerado em {date.today():%d/%m/%Y} por database/gerar_instalacao.py — NÃO editar à mão.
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
"""
    return ''.join([
        cabecalho,
        bloco('02_seed_dev.sql — equipe, clínicas, pacientes e documentos de exemplo', ler('02_seed_dev.sql')),
        bloco('04_senhas_dev.sql — senha 123456 para os logins do seed', ler('04_senhas_dev.sql')),
        bloco('Exames de exemplo (bloco opcional da migração 003)', EXAMES),
        bloco('05_seed_demo.sql — semana movimentada: pacientes, agenda, faltas, evoluções', ler('05_seed_demo.sql')),
    ])


if __name__ == '__main__':
    os.makedirs(SAIDA, exist_ok=True)
    banco, migracoes = gerar_banco()
    io.open(os.path.join(SAIDA, '01_banco_completo.sql'), 'w', encoding='utf-8', newline='\n').write(banco)
    io.open(os.path.join(SAIDA, '02_dados_apresentacao.sql'), 'w', encoding='utf-8', newline='\n').write(gerar_dados())
    print(f'OK: instalacao/01_banco_completo.sql (schema + {len(migracoes)} migrações) e instalacao/02_dados_apresentacao.sql')
