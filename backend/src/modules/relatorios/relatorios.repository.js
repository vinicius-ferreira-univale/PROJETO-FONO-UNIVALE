// Consultas dos relatórios (C3, C5, C5b de database/03_consultas_apoio.sql). Escopo sempre em pc.id_paciente.
const db = require('../../config/db');

// Partes de cada documento clínico para o relatório 13.5 (só autoria, situação e datas — sem conteúdo clínico).
// Cada parte expõe pc = PACIENTES (para o escopo) e d = a tabela do documento.
const PARTES_DOCUMENTOS = [
  { documento: 'EVOLUCAO', tabela: 'EVOLUCOES', id: 'id_evolucao', joins: 'JOIN ATENDIMENTOS a ON a.id_atendimento = d.id_atendimento JOIN PACIENTES pc ON pc.id_paciente = a.id_paciente', atendimento: 'd.id_atendimento', tipo: 'NULL' },
  { documento: 'PTD', tabela: 'PTDS', id: 'id_ptd', joins: 'JOIN ATENDIMENTOS a ON a.id_atendimento = d.id_atendimento JOIN PACIENTES pc ON pc.id_paciente = a.id_paciente', atendimento: 'd.id_atendimento', tipo: 'NULL' },
  { documento: 'PTG', tabela: 'PTGS', id: 'id_ptg', joins: 'JOIN PACIENTES pc ON pc.id_paciente = d.id_paciente', atendimento: 'NULL', tipo: 'NULL' },
  { documento: 'ANAMNESE', tabela: 'ANAMNESES', id: 'id_anamnese', joins: 'JOIN PACIENTES pc ON pc.id_paciente = d.id_paciente', atendimento: 'd.id_atendimento', tipo: 'd.tipo_formulario' },
];

const relatoriosRepository = {
  /** C3 ampliada: por paciente com falta no período, faltas justificadas e não justificadas e atendimentos que contam. */
  async faltasPorPaciente({ inicio, fim, escopo }) {
    return db.query(
      `SELECT pc.id_paciente, pe.nome_completo AS paciente, pc.cod_prontuario,
              SUM(a.situacao IN ('AGENDADO', 'REALIZADO', 'FALTOU')) AS atendimentos,
              SUM(a.situacao = 'FALTOU' AND a.falta_justificada = 1) AS faltas_justificadas,
              SUM(a.situacao = 'FALTOU' AND a.falta_justificada = 0) AS faltas_nao_justificadas
         FROM ATENDIMENTOS a
         JOIN PACIENTES pc ON pc.id_paciente = a.id_paciente
         JOIN PESSOAS   pe ON pe.id_pessoa   = pc.id_pessoa
        WHERE a.data_hora_agendada BETWEEN ? AND ?
          AND ${escopo.sql}
        GROUP BY pc.id_paciente, pe.nome_completo, pc.cod_prontuario
       HAVING SUM(a.situacao = 'FALTOU') > 0
        ORDER BY faltas_nao_justificadas DESC, faltas_justificadas DESC, pe.nome_completo`,
      [inicio, fim, ...escopo.params],
    );
  },

  /**
   * Pacientes (13.3): todos do escopo, com aluno responsável, último atendimento realizado, próximo agendado
   * e quantos foram realizados no período. Sem conteúdo clínico.
   */
  async pacientes({ inicio, fim, agora, escopo }) {
    return db.query(
      `SELECT pc.id_paciente, pe.nome_completo AS paciente, pc.cod_prontuario, pc.situacao, pe.data_nascimento,
              pe.data_hora_cadastro, pal.nome_completo AS aluno_responsavel, pal_al.ra AS ra_aluno_responsavel,
              pe.cpf, pc.cns, pc.local_fisico_prontuario, pe.email, pe.telefone, pe.whatsapp, pe.instagram,
              (SELECT GROUP_CONCAT(CONCAT(prs.nome_completo, IF(rp.grau_parentesco IS NULL, '', CONCAT(' (', rp.grau_parentesco, ')')))
                       ORDER BY prs.nome_completo SEPARATOR '; ')
                 FROM RESPONSAVEIS_PACIENTES rp
                 JOIN RESPONSAVEIS rs ON rs.id_responsavel = rp.id_responsavel AND rs.situacao = 'ATIVO'
                 JOIN PESSOAS prs ON prs.id_pessoa = rs.id_pessoa
                WHERE rp.id_paciente = pc.id_paciente) AS responsaveis,
              (SELECT GROUP_CONCAT(CONCAT(prs.nome_completo, ': ', COALESCE(prs.whatsapp, prs.telefone, 'sem telefone'))
                       ORDER BY prs.nome_completo SEPARATOR '; ')
                 FROM RESPONSAVEIS_PACIENTES rp
                 JOIN RESPONSAVEIS rs ON rs.id_responsavel = rp.id_responsavel AND rs.situacao = 'ATIVO'
                 JOIN PESSOAS prs ON prs.id_pessoa = rs.id_pessoa
                WHERE rp.id_paciente = pc.id_paciente) AS contatos_responsaveis,
              (SELECT COUNT(*) FROM ATENDIMENTOS a
                WHERE a.id_paciente = pc.id_paciente AND a.situacao = 'FALTOU'
                  AND a.data_hora_agendada BETWEEN ? AND ?) AS faltas_periodo,
              (SELECT COUNT(*) FROM ATENDIMENTOS a WHERE a.id_paciente = pc.id_paciente AND a.situacao = 'REALIZADO') AS realizados_total,
              (SELECT MAX(a.data_hora_agendada) FROM ATENDIMENTOS a
                WHERE a.id_paciente = pc.id_paciente AND a.situacao = 'REALIZADO') AS ultimo_atendimento,
              (SELECT MIN(a.data_hora_agendada) FROM ATENDIMENTOS a
                WHERE a.id_paciente = pc.id_paciente AND a.situacao = 'AGENDADO' AND a.data_hora_agendada >= ?) AS proximo_atendimento,
              (SELECT COUNT(*) FROM ATENDIMENTOS a
                WHERE a.id_paciente = pc.id_paciente AND a.situacao = 'REALIZADO'
                  AND a.data_hora_agendada BETWEEN ? AND ?) AS realizados_periodo
         FROM PACIENTES pc
         JOIN PESSOAS pe ON pe.id_pessoa = pc.id_pessoa
         LEFT JOIN PACIENTES_ALUNOS pa ON pa.id_paciente = pc.id_paciente AND pa.responsavel_atual = 1
         LEFT JOIN ALUNOS pal_al ON pal_al.id_aluno = pa.id_aluno
         LEFT JOIN PESSOAS pal ON pal.id_pessoa = pal_al.id_pessoa
        WHERE ${escopo.sql}
        ORDER BY pe.nome_completo`,
      [inicio, fim, agora, inicio, fim, ...escopo.params],
    );
  },

  /**
   * Alunos (13.4): grupo(s) com matrícula ativa, pacientes ATIVOS sob responsabilidade (carga) e atendimentos
   * realizados no período em que participou. Relatório da coordenação (RELATORIO_VER com escopo TODOS).
   */
  async alunos({ inicio, fim }) {
    return db.query(
      `SELECT al.id_aluno, pe.nome_completo AS aluno, al.ra, al.situacao, pe.email, pe.telefone, pe.whatsapp,
              (SELECT GROUP_CONCAT(pp.nome_completo ORDER BY pp.nome_completo SEPARATOR ', ')
                 FROM PACIENTES_ALUNOS pa
                 JOIN PACIENTES pc ON pc.id_paciente = pa.id_paciente
                 JOIN PESSOAS pp ON pp.id_pessoa = pc.id_pessoa
                WHERE pa.id_aluno = al.id_aluno AND pa.responsavel_atual = 1 AND pc.situacao = 'ATIVO') AS nomes_pacientes,
              (SELECT GROUP_CONCAT(CONCAT(g.grupo, ' (', pl.periodo, ')') ORDER BY pl.data_inicio DESC SEPARATOR ', ')
                 FROM MATRICULAS m
                 JOIN GRUPOS g ON g.id_grupo = m.id_grupo
                 JOIN PERIODOS_LETIVOS pl ON pl.id_periodo_letivo = m.id_periodo_letivo
                WHERE m.id_aluno = al.id_aluno AND m.situacao = 'ATIVA') AS grupos,
              (SELECT COUNT(*) FROM PACIENTES_ALUNOS pa
                 JOIN PACIENTES pc ON pc.id_paciente = pa.id_paciente
                WHERE pa.id_aluno = al.id_aluno AND pa.responsavel_atual = 1 AND pc.situacao = 'ATIVO') AS pacientes_atuais,
              (SELECT COUNT(DISTINCT ap.id_atendimento) FROM ATENDIMENTOS_PARTICIPANTES ap
                 JOIN ATENDIMENTOS a ON a.id_atendimento = ap.id_atendimento
                WHERE ap.id_aluno = al.id_aluno AND a.situacao = 'REALIZADO'
                  AND a.data_hora_agendada BETWEEN ? AND ?) AS atendimentos_periodo
         FROM ALUNOS al
         JOIN PESSOAS pe ON pe.id_pessoa = al.id_pessoa
        ORDER BY pe.nome_completo`,
      [inicio, fim],
    );
  },

  /** Matrículas por período letivo e grupo (13.4): ativas e encerradas/canceladas. */
  async matriculasPorGrupo() {
    return db.query(
      `SELECT pl.id_periodo_letivo, pl.periodo, pl.situacao AS situacao_periodo, g.id_grupo, g.grupo,
              SUM(m.situacao = 'ATIVA') AS ativas, SUM(m.situacao <> 'ATIVA') AS outras
         FROM MATRICULAS m
         JOIN GRUPOS g ON g.id_grupo = m.id_grupo
         JOIN PERIODOS_LETIVOS pl ON pl.id_periodo_letivo = m.id_periodo_letivo
        GROUP BY pl.id_periodo_letivo, pl.periodo, pl.situacao, pl.data_inicio, g.id_grupo, g.grupo
        ORDER BY pl.data_inicio DESC, g.grupo`,
    );
  },

  /** Documentos clínicos criados no período (13.5): os quatro tipos numa lista só, sem conteúdo clínico. */
  async documentos({ inicio, fim, escopo }) {
    const partes = PARTES_DOCUMENTOS.map((p) => `
      SELECT '${p.documento}' AS documento, d.${p.id} AS id, ${p.atendimento} AS id_atendimento, pc.id_paciente,
             pe.nome_completo AS paciente, ${p.tipo} AS tipo_formulario, d.situacao,
             pcr.nome_completo AS criado_por, d.data_hora_criacao, d.data_hora_ultima_alteracao,
             pap.nome_completo AS aprovado_por, d.data_hora_aprovacao
        FROM ${p.tabela} d
        ${p.joins}
        JOIN PESSOAS pe ON pe.id_pessoa = pc.id_pessoa
        JOIN PESSOAS pcr ON pcr.id_pessoa = d.id_pessoa_criacao
        LEFT JOIN PROFESSORES pr ON pr.id_professor = d.id_professor_aprovacao
        LEFT JOIN PESSOAS pap ON pap.id_pessoa = pr.id_pessoa
       WHERE d.data_hora_criacao BETWEEN ? AND ? AND ${escopo.sql}`);
    return db.query(
      `${partes.join(' UNION ALL ')} ORDER BY data_hora_criacao DESC`,
      PARTES_DOCUMENTOS.flatMap(() => [inicio, fim, ...escopo.params]),
    );
  },

  /** Atendimentos já passados (realizado, falta, cancelado) do período sem evolução ou com evolução em rascunho (13.5). */
  async semEvolucao({ inicio, fim, agora, escopo }) {
    return db.query(
      `SELECT a.id_atendimento, a.data_hora_agendada, a.situacao, pe.nome_completo AS paciente, pc.cod_prontuario,
              e.situacao AS situacao_evolucao, DATEDIFF(?, a.data_hora_agendada) AS dias,
              (SELECT pp.nome_completo FROM ATENDIMENTOS_PARTICIPANTES ap
                 JOIN PROFESSORES pr ON pr.id_professor = ap.id_professor
                 JOIN PESSOAS pp ON pp.id_pessoa = pr.id_pessoa
                WHERE ap.id_atendimento = a.id_atendimento AND ap.tipo_participacao = 'SUPERVISIONOU') AS professor_responsavel,
              (SELECT GROUP_CONCAT(pa2.nome_completo ORDER BY pa2.nome_completo SEPARATOR ', ') FROM ATENDIMENTOS_PARTICIPANTES ap2
                 JOIN ALUNOS al ON al.id_aluno = ap2.id_aluno
                 JOIN PESSOAS pa2 ON pa2.id_pessoa = al.id_pessoa
                WHERE ap2.id_atendimento = a.id_atendimento) AS alunos
         FROM ATENDIMENTOS a
         JOIN PACIENTES pc ON pc.id_paciente = a.id_paciente
         JOIN PESSOAS pe ON pe.id_pessoa = pc.id_pessoa
         LEFT JOIN EVOLUCOES e ON e.id_atendimento = a.id_atendimento
        WHERE a.situacao IN ('REALIZADO', 'FALTOU', 'CANCELADO')
          AND a.data_hora_agendada BETWEEN ? AND ? AND a.data_hora_agendada < ?
          AND (e.id_evolucao IS NULL OR e.situacao = 'RASCUNHO')
          AND ${escopo.sql}
        ORDER BY a.data_hora_agendada`,
      [agora, inicio, fim, agora, ...escopo.params],
    );
  },

  /**
   * Atendimentos do período para relatório (13.8): além da agenda, alunos da equipe, aluno responsável pelo paciente,
   * contatos e responsáveis do paciente. Sem o motivo da falta/cancelamento (LGPD; fica em `cancelamentos`).
   */
  async atendimentos({ inicio, fim, escopo, situacao, idClinica }) {
    const condicoes = [escopo.sql, 'a.data_hora_agendada BETWEEN ? AND ?'];
    const params = [...escopo.params, inicio, fim];
    if (situacao) { condicoes.push('a.situacao = ?'); params.push(situacao); }
    if (idClinica) {
      condicoes.push('EXISTS (SELECT 1 FROM ATENDIMENTOS_CLINICAS fc WHERE fc.id_atendimento = a.id_atendimento AND fc.id_clinica = ?)');
      params.push(idClinica);
    }
    return db.query(
      `SELECT a.id_atendimento, a.id_paciente, a.data_hora_agendada, a.data_hora_atendimento, a.situacao, a.falta_justificada,
              a.data_hora_situacao, pe.nome_completo AS paciente, pc.cod_prontuario, pe.data_nascimento,
              pe.telefone, pe.whatsapp, pal.nome_completo AS aluno_responsavel,
              (SELECT GROUP_CONCAT(c.clinica ORDER BY c.clinica SEPARATOR ', ')
                 FROM ATENDIMENTOS_CLINICAS ac JOIN CLINICAS c ON c.id_clinica = ac.id_clinica
                WHERE ac.id_atendimento = a.id_atendimento) AS clinicas,
              (SELECT pp.nome_completo FROM ATENDIMENTOS_PARTICIPANTES ap
                 JOIN PROFESSORES pr ON pr.id_professor = ap.id_professor
                 JOIN PESSOAS pp ON pp.id_pessoa = pr.id_pessoa
                WHERE ap.id_atendimento = a.id_atendimento AND ap.tipo_participacao = 'SUPERVISIONOU' LIMIT 1) AS professor_responsavel,
              (SELECT GROUP_CONCAT(px.nome_completo ORDER BY px.nome_completo SEPARATOR ', ') FROM ATENDIMENTOS_PARTICIPANTES ap
                 JOIN ALUNOS ax ON ax.id_aluno = ap.id_aluno
                 JOIN PESSOAS px ON px.id_pessoa = ax.id_pessoa
                WHERE ap.id_atendimento = a.id_atendimento AND ap.tipo_participacao = 'EXECUTOU') AS alunos_executaram,
              (SELECT GROUP_CONCAT(px.nome_completo ORDER BY px.nome_completo SEPARATOR ', ') FROM ATENDIMENTOS_PARTICIPANTES ap
                 JOIN ALUNOS ax ON ax.id_aluno = ap.id_aluno
                 JOIN PESSOAS px ON px.id_pessoa = ax.id_pessoa
                WHERE ap.id_atendimento = a.id_atendimento AND ap.tipo_participacao = 'ACOMPANHOU') AS alunos_acompanharam,
              (SELECT GROUP_CONCAT(CONCAT(prs.nome_completo, IF(rp.grau_parentesco IS NULL, '', CONCAT(' (', rp.grau_parentesco, ')')))
                       ORDER BY prs.nome_completo SEPARATOR '; ')
                 FROM RESPONSAVEIS_PACIENTES rp
                 JOIN RESPONSAVEIS rs ON rs.id_responsavel = rp.id_responsavel AND rs.situacao = 'ATIVO'
                 JOIN PESSOAS prs ON prs.id_pessoa = rs.id_pessoa
                WHERE rp.id_paciente = pc.id_paciente) AS responsaveis,
              (SELECT GROUP_CONCAT(CONCAT(prs.nome_completo, ': ', COALESCE(prs.whatsapp, prs.telefone, 'sem telefone'))
                       ORDER BY prs.nome_completo SEPARATOR '; ')
                 FROM RESPONSAVEIS_PACIENTES rp
                 JOIN RESPONSAVEIS rs ON rs.id_responsavel = rp.id_responsavel AND rs.situacao = 'ATIVO'
                 JOIN PESSOAS prs ON prs.id_pessoa = rs.id_pessoa
                WHERE rp.id_paciente = pc.id_paciente) AS contatos_responsaveis,
              (SELECT e.situacao FROM EVOLUCOES e WHERE e.id_atendimento = a.id_atendimento LIMIT 1) AS situacao_evolucao,
              ps.nome_completo AS registrado_por
         FROM ATENDIMENTOS a
         JOIN PACIENTES pc ON pc.id_paciente = a.id_paciente
         JOIN PESSOAS pe ON pe.id_pessoa = pc.id_pessoa
         LEFT JOIN PACIENTES_ALUNOS pa ON pa.id_paciente = pc.id_paciente AND pa.responsavel_atual = 1
         LEFT JOIN ALUNOS pal_al ON pal_al.id_aluno = pa.id_aluno
         LEFT JOIN PESSOAS pal ON pal.id_pessoa = pal_al.id_pessoa
         LEFT JOIN PESSOAS ps ON ps.id_pessoa = a.id_pessoa_situacao
        WHERE ${condicoes.join(' AND ')}
        ORDER BY a.data_hora_agendada, pe.nome_completo`,
      params,
    );
  },

  /** Cancelamentos e remarcações do período (13.2), com o motivo e quem registrou. */
  async cancelamentos({ inicio, fim, escopo }) {
    return db.query(
      `SELECT a.id_atendimento, a.data_hora_agendada, a.situacao, a.justificativa_situacao, a.data_hora_situacao,
              pe.nome_completo AS paciente, pc.cod_prontuario, pr.nome_completo AS registrado_por
         FROM ATENDIMENTOS a
         JOIN PACIENTES pc ON pc.id_paciente = a.id_paciente
         JOIN PESSOAS   pe ON pe.id_pessoa   = pc.id_pessoa
         LEFT JOIN PESSOAS pr ON pr.id_pessoa = a.id_pessoa_situacao
        WHERE a.situacao IN ('CANCELADO', 'REMARCADO')
          AND a.data_hora_agendada BETWEEN ? AND ?
          AND ${escopo.sql}
        ORDER BY a.data_hora_agendada DESC`,
      [inicio, fim, ...escopo.params],
    );
  },

  /** As faltas de um paciente no período, com quem registrou. */
  async faltasDoPaciente({ idPaciente, inicio, fim, escopo }) {
    return db.query(
      `SELECT a.id_atendimento, a.data_hora_agendada, a.falta_justificada, a.justificativa_situacao,
              a.data_hora_situacao, pr.nome_completo AS registrado_por
         FROM ATENDIMENTOS a
         JOIN PACIENTES pc ON pc.id_paciente = a.id_paciente
         LEFT JOIN PESSOAS pr ON pr.id_pessoa = a.id_pessoa_situacao
        WHERE a.id_paciente = ? AND a.situacao = 'FALTOU'
          AND a.data_hora_agendada BETWEEN ? AND ?
          AND ${escopo.sql}
        ORDER BY a.data_hora_agendada`,
      [idPaciente, inicio, fim, ...escopo.params],
    );
  },

  /** C5: participações de cada aluno em atendimentos REALIZADOS no período. */
  async participacaoAlunos({ inicio, fim, escopo }) {
    return db.query(
      `SELECT al.id_aluno, pe.nome_completo AS aluno, al.ra,
              SUM(ap.tipo_participacao = 'EXECUTOU')   AS executou,
              SUM(ap.tipo_participacao = 'ACOMPANHOU') AS acompanhou,
              COUNT(*)                                 AS total_atendimentos,
              COUNT(DISTINCT a.id_paciente)            AS pacientes
         FROM ATENDIMENTOS_PARTICIPANTES ap
         JOIN ALUNOS  al ON al.id_aluno  = ap.id_aluno
         JOIN PESSOAS pe ON pe.id_pessoa = al.id_pessoa
         JOIN ATENDIMENTOS a ON a.id_atendimento = ap.id_atendimento
         JOIN PACIENTES pc   ON pc.id_paciente   = a.id_paciente
        WHERE a.situacao = 'REALIZADO'
          AND a.data_hora_agendada BETWEEN ? AND ?
          AND ${escopo.sql}
        GROUP BY al.id_aluno, pe.nome_completo, al.ra
        ORDER BY pe.nome_completo`,
      [inicio, fim, ...escopo.params],
    );
  },

  /**
   * C5b: substituições deduzidas (RN20) — o aluno responsável pelo paciente na data não aparece como EXECUTOU.
   * `executaram` lista quem executou no lugar (vazio = ninguém registrado como executor).
   */
  async substituicoes({ inicio, fim, escopo }) {
    return db.query(
      `SELECT a.id_atendimento, a.data_hora_agendada, pe.nome_completo AS paciente,
              pr.nome_completo AS aluno_responsavel_na_data,
              (SELECT GROUP_CONCAT(px.nome_completo ORDER BY px.nome_completo SEPARATOR ', ')
                 FROM ATENDIMENTOS_PARTICIPANTES ax
                 JOIN ALUNOS  alx ON alx.id_aluno  = ax.id_aluno
                 JOIN PESSOAS px  ON px.id_pessoa  = alx.id_pessoa
                WHERE ax.id_atendimento = a.id_atendimento AND ax.tipo_participacao = 'EXECUTOU') AS executaram
         FROM ATENDIMENTOS a
         JOIN PACIENTES pc ON pc.id_paciente = a.id_paciente
         JOIN PESSOAS   pe ON pe.id_pessoa   = pc.id_pessoa
         JOIN PACIENTES_ALUNOS pa ON pa.id_paciente = a.id_paciente
                                 AND DATE(a.data_hora_agendada) >= pa.data_inicio
                                 AND (pa.data_fim IS NULL OR DATE(a.data_hora_agendada) <= pa.data_fim)
         JOIN ALUNOS  ar ON ar.id_aluno  = pa.id_aluno
         JOIN PESSOAS pr ON pr.id_pessoa = ar.id_pessoa
        WHERE a.situacao = 'REALIZADO'
          AND a.data_hora_agendada BETWEEN ? AND ?
          AND ${escopo.sql}
          AND NOT EXISTS (SELECT 1 FROM ATENDIMENTOS_PARTICIPANTES ap
                           WHERE ap.id_atendimento = a.id_atendimento
                             AND ap.id_aluno = pa.id_aluno
                             AND ap.tipo_participacao = 'EXECUTOU')
        ORDER BY a.data_hora_agendada`,
      [inicio, fim, ...escopo.params],
    );
  },
};

module.exports = relatoriosRepository;
