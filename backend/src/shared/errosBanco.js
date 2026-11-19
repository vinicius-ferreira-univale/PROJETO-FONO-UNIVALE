// Tradução dos erros do MySQL para mensagens em português, pelo nome da constraint.
// Toda UNIQUE (uk_) e CHECK (chk_) de database/01_schema.sql precisa ter mensagem aqui:
// confira com `npm run conferir:erros -w backend`. FKs têm mensagem montada pelas tabelas envolvidas.

const UNICIDADE = {
  uk_pessoas_cpf_tipo_pessoa: 'Já existe uma pessoa desta categoria com este CPF.',
  uk_professores_pessoa: 'Esta pessoa já está cadastrada como professor.',
  uk_professores_email_login: 'Já existe um professor com este e-mail de login.',
  uk_alunos_pessoa: 'Esta pessoa já está cadastrada como aluno.',
  uk_alunos_ra: 'Já existe um aluno com este RA.',
  uk_alunos_email_login: 'Já existe um aluno com este e-mail de login.',
  uk_funcionarios_pessoa: 'Esta pessoa já está cadastrada como funcionário.',
  uk_funcionarios_email_login: 'Já existe um funcionário com este e-mail de login.',
  uk_pacientes_pessoa: 'Esta pessoa já está cadastrada como paciente.',
  uk_pacientes_cod_prontuario: 'Já existe um paciente com este número de prontuário.',
  uk_pacientes_cns: 'Já existe um paciente com este Cartão Nacional de Saúde.',
  uk_responsaveis_pessoa: 'Esta pessoa já está cadastrada como responsável.',
  uk_responsaveis_pacientes_responsavel_paciente: 'Este responsável já está ligado a este paciente.',
  uk_pessoas_perfis_pessoa_perfil: 'Esta pessoa já tem este perfil.',
  uk_periodos_letivos_periodo: 'Já existe um período letivo com este nome.',
  uk_grupos_grupo: 'Já existe um grupo com este nome.',
  uk_matriculas_um_grupo_ativo: 'O aluno já tem uma matrícula ativa neste período. Encerre a atual para trocar de grupo.',
  uk_clinicas_clinica: 'Já existe uma clínica com este nome.',
  uk_exames_exame: 'Já existe um exame com este nome.',
  uk_clinicas_exames_clinica_exame: 'Este exame já está vinculado a esta clínica.',
  uk_pacientes_alunos_um_atual: 'Este paciente já tem um aluno responsável atual.',
  uk_atendimentos_clinicas_atendimento_clinica: 'Esta clínica já está no atendimento.',
  uk_atendimentos_participantes_um_responsavel: 'O atendimento já tem um professor responsável (SUPERVISIONOU).',
  uk_atendimentos_participantes_aluno: 'Este aluno já está na equipe do atendimento.',
  uk_atendimentos_participantes_professor: 'Este professor já está na equipe do atendimento.',
  uk_evolucoes_atendimento: 'Este atendimento já tem evolução.',
  uk_modelos_texto_nome_botao: 'Já existe um modelo de texto com este nome de botão.',
  uk_ptgs_paciente: 'Este paciente já tem PTG.',
  uk_ptds_atendimento: 'Este atendimento já tem PTD.',
  uk_configuracoes_chave: 'Já existe uma configuração com esta chave.',
  uk_atendimentos_pastas_drive_atendimento: 'Este atendimento já tem pasta no Drive.',
  uk_atendimentos_pastas_drive_folder: 'Esta pasta do Drive já está ligada a outro atendimento.',
  uk_atendimentos_pastas_drive_sequencia: 'Outra pasta do paciente foi criada ao mesmo tempo. Tente de novo.',
  uk_notificacoes_leituras_notificacao_pessoa: 'Esta notificação já foi marcada como lida.',
  uk_perfis_codigo: 'Já existe um perfil com este código.',
  uk_permissoes_codigo: 'Já existe uma permissão com este código.',
  uk_perfis_permissoes_perfil_permissao: 'Este perfil já tem esta permissão.',
};

const REGRAS = {
  chk_exames_situacao: 'Situação do exame inválida (use ATIVO ou INATIVO).',
  chk_pessoas_cpf: 'CPF deve ter 11 dígitos.',
  chk_pessoas_tipo_pessoa: 'Categoria de pessoa inválida.',
  chk_professores_situacao: 'Situação do professor inválida.',
  chk_alunos_situacao: 'Situação do aluno inválida.',
  chk_funcionarios_situacao: 'Situação do funcionário inválida.',
  chk_pacientes_situacao: 'Situação do paciente inválida.',
  chk_responsaveis_situacao: 'Situação do responsável inválida.',
  chk_periodos_letivos_datas: 'A data final do período não pode ser anterior à inicial.',
  chk_periodos_letivos_situacao: 'Situação do período letivo inválida.',
  chk_grupos_situacao: 'Situação do grupo inválida.',
  chk_matriculas_datas: 'A data final da matrícula não pode ser anterior à inicial.',
  chk_matriculas_situacao: 'Situação da matrícula inválida.',
  chk_clinicas_situacao: 'Situação da clínica inválida.',
  chk_pacientes_alunos_datas: 'A data de fim do vínculo não pode ser anterior à de início.',
  chk_pacientes_alunos_atual_sem_fim: 'O vínculo atual com o aluno não pode ter data de fim.',
  chk_pacientes_alunos_anterior_com_fim: 'Vínculo encerrado precisa de data de fim.',
  chk_atendimentos_situacao: 'Situação do atendimento inválida.',
  chk_atendimentos_falta: 'Informe se a falta foi justificada (somente quando o paciente faltou).',
  chk_atendimentos_participantes_aluno_ou_professor: 'Cada participante deve ser um aluno ou um professor.',
  chk_atendimentos_participantes_tipo: 'Tipo de participação inválido.',
  chk_atendimentos_participantes_supervisao: 'Somente professor pode ser o responsável (SUPERVISIONOU).',
  chk_evolucoes_situacao: 'Situação da evolução inválida.',
  chk_evolucoes_aprovacao: 'Evolução aprovada precisa de professor e data de aprovação (e só ela pode tê-los).',
  chk_modelos_texto_situacao: 'Situação do modelo de texto inválida.',
  chk_ptgs_situacao: 'Situação do PTG inválida.',
  chk_ptgs_aprovacao: 'PTG aprovado precisa de professor e data de aprovação (e só ele pode tê-los).',
  chk_ptds_situacao: 'Situação do PTD inválida.',
  chk_ptds_aprovacao: 'PTD aprovado ou concluído precisa de professor e data de aprovação.',
  chk_ptds_fases: 'O planejamento é aprovado sem resultado; para concluir, o resultado precisa estar preenchido.',
  chk_anamneses_tipo_formulario: 'Tipo de anamnese inválido.',
  chk_anamneses_resposta: 'As respostas da anamnese não estão num formato válido.',
  chk_anamneses_situacao: 'Situação da anamnese inválida.',
  chk_anamneses_aprovacao: 'Anamnese aprovada precisa de professor e data de aprovação (e só ela pode tê-los).',
  chk_anamneses_inativacao: 'Anamnese inativada precisa de motivo, de quem inativou e da data.',
  chk_perfis_permissoes_escopo: 'Escopo inválido (use TODOS ou VINCULADOS).',
};

// Como cada tabela aparece nas mensagens de FK.
const TABELAS = {
  PESSOAS: ['a pessoa', 'pessoas'],
  PROFESSORES: ['o professor', 'professores'],
  ALUNOS: ['o aluno', 'alunos'],
  FUNCIONARIOS: ['o funcionário', 'funcionários'],
  PACIENTES: ['o paciente', 'pacientes'],
  RESPONSAVEIS: ['o responsável', 'responsáveis'],
  RESPONSAVEIS_PACIENTES: ['o vínculo com responsável', 'vínculos com responsáveis'],
  PERIODOS_LETIVOS: ['o período letivo', 'períodos letivos'],
  GRUPOS: ['o grupo', 'grupos'],
  MATRICULAS: ['a matrícula', 'matrículas'],
  CLINICAS: ['a clínica', 'clínicas'],
  EXAMES: ['o exame', 'exames'],
  CLINICAS_EXAMES: ['o vínculo clínica × exame', 'vínculos de exames com clínicas'],
  PACIENTES_ALUNOS: ['o vínculo com aluno', 'vínculos com alunos responsáveis'],
  PACIENTES_SITUACOES_HISTORICOS: ['o histórico de situação', 'históricos de situação'],
  ATENDIMENTOS: ['o atendimento', 'atendimentos'],
  ATENDIMENTOS_CLINICAS: ['a clínica do atendimento', 'clínicas de atendimentos'],
  ATENDIMENTOS_PARTICIPANTES: ['o participante', 'equipes de atendimentos'],
  EVOLUCOES: ['a evolução', 'evoluções'],
  EVOLUCOES_HISTORICOS: ['o histórico da evolução', 'históricos de evolução'],
  MODELOS_TEXTO: ['o modelo de texto', 'modelos de texto'],
  PTGS: ['o PTG', 'PTGs'],
  PTDS: ['o PTD', 'PTDs'],
  ANAMNESES: ['a anamnese', 'anamneses'],
  CONFIGURACOES: ['a configuração', 'configurações'],
  ATENDIMENTOS_PASTAS_DRIVE: ['a pasta do Drive', 'pastas do Drive'],
  NOTIFICACOES: ['a notificação', 'notificações'],
  NOTIFICACOES_LEITURAS: ['a leitura de notificação', 'leituras de notificações'],
  LOGS_AUDITORIA: ['o registro de auditoria', 'registros de auditoria'],
  PERFIS: ['o perfil', 'perfis'],
  PERMISSOES: ['a permissão', 'permissões'],
  PERFIS_PERMISSOES: ['a permissão do perfil', 'permissões de perfis'],
  PESSOAS_PERFIS: ['o perfil extra da pessoa', 'perfis extras de pessoas'],
};

const singular = (t) => (TABELAS[t] ? TABELAS[t][0] : `o registro de ${t}`);
const plural = (t) => (TABELAS[t] ? TABELAS[t][1] : t);

const resposta = (status, message, code, details) => ({ status, message, code, details });

/**
 * Converte um erro do mysql2 em { status, message, code, details } ou devolve null se não for erro do banco.
 */
function traduzirErroBanco(err) {
  if (!err || (!err.code && !err.errno)) return null;
  const msg = err.sqlMessage || err.message || '';

  switch (err.errno) {
    case 1062: { // Duplicate entry 'x' for key 'TABELA.uk_nome'
      const nome = (msg.match(/for key '(?:[^.']+\.)?([^']+)'/) || [])[1];
      return resposta(409, UNICIDADE[nome] || 'Já existe um registro com estes dados.', 'DUPLICADO', nome ? { constraint: nome } : undefined);
    }
    case 3819: { // Check constraint 'chk_nome' is violated.
      const nome = (msg.match(/constraint '([^']+)'/i) || [])[1];
      return resposta(400, REGRAS[nome] || 'Os dados não atendem às regras do cadastro.', 'REGRA_VIOLADA', nome ? { constraint: nome } : undefined);
    }
    case 1452: { // filho aponta para pai inexistente
      const ref = (msg.match(/REFERENCES `([^`]+)`/) || [])[1];
      const nome = singular(ref);
      const informado = nome.startsWith('a ') ? 'informada' : 'informado';
      return resposta(400, `Não foi possível salvar: ${nome} ${informado} não existe.`, 'REFERENCIA_INVALIDA');
    }
    case 1451: { // pai em uso por filhos (ON DELETE RESTRICT)
      const filho = (msg.match(/fails \(`[^`]+`\.`([^`]+)`/) || [])[1];
      return resposta(409, `Não é possível excluir: este registro está em uso (${plural(filho)}).`, 'EM_USO');
    }
    case 1048: { // Column 'x' cannot be null
      const coluna = (msg.match(/Column '([^']+)'/) || [])[1];
      return resposta(400, 'Preencha os campos obrigatórios.', 'CAMPO_OBRIGATORIO', coluna ? [{ campo: coluna, mensagem: 'Campo obrigatório.' }] : undefined);
    }
    case 1406: { // Data too long for column 'x'
      const coluna = (msg.match(/column '([^']+)'/) || [])[1];
      return resposta(400, 'Um dos campos passou do tamanho máximo.', 'TAMANHO_EXCEDIDO', coluna ? [{ campo: coluna, mensagem: 'Texto longo demais.' }] : undefined);
    }
    case 1292: // data/hora inválida
    case 1366: // valor incorreto para o tipo
    case 3140: // JSON inválido
      return resposta(400, 'Algum valor informado está em formato inválido.', 'VALOR_INVALIDO');
    case 1054: // Unknown column — coluna nova antes de o dono executar a migração
    case 1146: { // Table 'x.TABELA' doesn't exist — código novo antes de o dono executar a migração
      const tabela = (msg.match(/Table '(?:[^.']+\.)?([^']+)'/) || [])[1];
      return resposta(503, 'Esta função ainda não está disponível: falta executar uma atualização do banco de dados. Avise o responsável técnico.',
        'MIGRACAO_PENDENTE', tabela ? { tabela } : undefined);
    }
    default:
      break;
  }

  // Banco fora do ar ou credenciais erradas.
  if (['ECONNREFUSED', 'ETIMEDOUT', 'PROTOCOL_CONNECTION_LOST', 'ER_ACCESS_DENIED_ERROR', 'ER_BAD_DB_ERROR', 'ENOTFOUND'].includes(err.code)) {
    return resposta(503, 'Banco de dados indisponível no momento. Tente de novo em instantes.', 'BANCO_INDISPONIVEL');
  }
  return null;
}

module.exports = { traduzirErroBanco, UNICIDADE, REGRAS, TABELAS };
