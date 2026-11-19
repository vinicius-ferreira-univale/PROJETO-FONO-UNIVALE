// Valores fixos do domínio (espelho dos CHECK de database/01_schema.sql), com rótulo e tom para a tela.
// Telas nunca escrevem 'AGUARDANDO_APROVACAO' na mão: usam daqui. Mudou um CHECK no banco → muda aqui.

export const SITUACAO_DOCUMENTO = {
  RASCUNHO: { rotulo: 'Rascunho', tom: 'neutro' },
  AGUARDANDO_APROVACAO: { rotulo: 'Aguardando aprovação', tom: 'alerta' },
  APROVADO: { rotulo: 'Aprovado', tom: 'sucesso' },
  CONCLUIDO: { rotulo: 'Concluído', tom: 'primaria' },
  INATIVO: { rotulo: 'Inativada', tom: 'neutro' }, // só anamnese (12.15, migração 006)
};

/** Grau de parentesco do responsável (lista fechada, 12.15). Espelho de GRAUS_PARENTESCO em backend pacientes.routes.js. */
export const GRAUS_PARENTESCO = ['Mãe', 'Pai', 'Avó', 'Avô', 'Madrasta', 'Padrasto', 'Tia', 'Tio', 'Irmã', 'Irmão',
  'Prima', 'Primo', 'Tutor(a) legal', 'Cônjuge', 'Filha', 'Filho', 'Outro'];

export const SITUACAO_ATENDIMENTO = {
  AGENDADO: { rotulo: 'Agendado', tom: 'info' },
  REALIZADO: { rotulo: 'Realizado', tom: 'sucesso' },
  // Cores do protótipo (12.11): cancelado vermelho, faltou laranja, remarcado roxo.
  FALTOU: { rotulo: 'Faltou', tom: 'alerta' },
  CANCELADO: { rotulo: 'Cancelado', tom: 'perigo' },
  REMARCADO: { rotulo: 'Remarcado', tom: 'destaque' },
};

export const TIPO_PARTICIPACAO = {
  SUPERVISIONOU: { rotulo: 'Supervisionou', tom: 'primaria' },
  EXECUTOU: { rotulo: 'Executou', tom: 'sucesso' },
  ACOMPANHOU: { rotulo: 'Acompanhou', tom: 'neutro' },
};

export const SITUACAO_PACIENTE = {
  ATIVO: { rotulo: 'Ativo', tom: 'sucesso' },
  INATIVO: { rotulo: 'Inativo', tom: 'neutro' },
  ALTA: { rotulo: 'Alta', tom: 'primaria' },
  DESLIGADO: { rotulo: 'Desligado', tom: 'perigo' },
  ARQUIVADO: { rotulo: 'Arquivado', tom: 'neutro' },
};

export const SITUACAO_USUARIO = {
  ATIVO: { rotulo: 'Ativo', tom: 'sucesso' },
  INATIVO: { rotulo: 'Inativo', tom: 'neutro' },
  BLOQUEADO: { rotulo: 'Bloqueado', tom: 'perigo' },
};

/** Clínicas, grupos, modelos de texto, responsáveis. */
export const SITUACAO_CADASTRO = {
  ATIVO: { rotulo: 'Ativo', tom: 'sucesso' },
  INATIVO: { rotulo: 'Inativo', tom: 'neutro' },
};

export const SITUACAO_PERIODO = {
  ATIVO: { rotulo: 'Ativo', tom: 'sucesso' },
  ENCERRADO: { rotulo: 'Encerrado', tom: 'neutro' },
  CANCELADO: { rotulo: 'Cancelado', tom: 'perigo' },
};

export const SITUACAO_MATRICULA = {
  ATIVA: { rotulo: 'Ativa', tom: 'sucesso' },
  ENCERRADA: { rotulo: 'Encerrada', tom: 'neutro' },
  TRANCADA: { rotulo: 'Trancada', tom: 'alerta' },
  CANCELADA: { rotulo: 'Cancelada', tom: 'perigo' },
};

export const TIPO_PESSOA = {
  PROFESSOR: { rotulo: 'Professor(a)', tom: 'primaria' },
  ALUNO: { rotulo: 'Aluno(a)', tom: 'info' },
  FUNCIONARIO: { rotulo: 'Funcionário(a)', tom: 'neutro' },
  PACIENTE: { rotulo: 'Paciente', tom: 'sucesso' },
  RESPONSAVEL: { rotulo: 'Responsável', tom: 'neutro' },
};

/** Perfis de acesso (o perfil vem da categoria de login; COORDENADOR soma ao professor). */
export const PERFIL = {
  PROFESSOR: { rotulo: 'Professor(a)', tom: 'primaria' },
  COORDENADOR: { rotulo: 'Coordenação', tom: 'primaria' },
  TECNICO: { rotulo: 'Responsável técnico', tom: 'destaque' },
  ALUNO: { rotulo: 'Aluno(a)', tom: 'info' },
  FUNCIONARIO: { rotulo: 'Secretaria', tom: 'neutro' },
};

export const ESCOPO = {
  TODOS: { rotulo: 'Todos os pacientes', tom: 'primaria' },
  VINCULADOS: { rotulo: 'Só pacientes vinculados', tom: 'info' },
};

export const TIPO_FORMULARIO = {
  TRIAGEM_INFANTIL_MO: { rotulo: 'Anamnese/Triagem Infantil (MO)', tom: 'info' },
  TRIAGEM_ADULTO: { rotulo: 'Anamnese Adulto + Triagem', tom: 'info' },
  ANAMNESE_VOCAL: { rotulo: 'Anamnese Vocal (Clínica de Voz)', tom: 'info' },
  ANAMNESE_LINGUAGEM_INFANTIL: { rotulo: 'Anamnese Linguagem Infantil', tom: 'info' },
};

/** Lista para <Select opcoes={opcoes(SITUACAO_PACIENTE)} />. */
export function opcoes(mapa) {
  return Object.entries(mapa).map(([valor, { rotulo }]) => ({ valor, rotulo }));
}

/** Rótulo de um valor (ou o próprio valor, se desconhecido). */
export function rotulo(mapa, valor) {
  return mapa[valor]?.rotulo ?? valor ?? '—';
}

/** Tipos de documento clínico do painel de pendências. */
export const TIPO_DOCUMENTO = {
  EVOLUCAO: { rotulo: 'Evolução', tom: 'info' },
  PTD: { rotulo: 'PTD', tom: 'primaria' },
  PTG: { rotulo: 'PTG', tom: 'primaria' },
  ANAMNESE: { rotulo: 'Anamnese', tom: 'neutro' },
};
