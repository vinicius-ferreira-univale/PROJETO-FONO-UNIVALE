// Mesma lista de backend/src/shared/permissoes.js (espelho da tabela PERMISSOES).
// A tela esconde o que o usuário não pode fazer; quem garante é a API (RNF06).
export const PERMISSOES = Object.freeze({
  PACIENTE_VER: 'PACIENTE_VER',
  PACIENTE_CADASTRAR: 'PACIENTE_CADASTRAR',
  RESPONSAVEL_CADASTRAR: 'RESPONSAVEL_CADASTRAR',
  ALUNO_RESPONSAVEL_TROCAR: 'ALUNO_RESPONSAVEL_TROCAR',
  ATENDIMENTO_AGENDAR: 'ATENDIMENTO_AGENDAR',
  FALTA_REGISTRAR: 'FALTA_REGISTRAR',
  EQUIPE_GERENCIAR: 'EQUIPE_GERENCIAR',
  DOCUMENTO_LER: 'DOCUMENTO_LER',
  DOCUMENTO_EDITAR: 'DOCUMENTO_EDITAR',
  DOCUMENTO_APROVAR: 'DOCUMENTO_APROVAR',
  MIDIA_ENVIAR: 'MIDIA_ENVIAR',
  MODELO_TEXTO_GERENCIAR: 'MODELO_TEXTO_GERENCIAR',
  CONFIGURACAO_GERENCIAR: 'CONFIGURACAO_GERENCIAR',
  PERMISSAO_GERENCIAR: 'PERMISSAO_GERENCIAR',
  RELATORIO_VER: 'RELATORIO_VER',
  // Migração 001 (etapa 1.3): até o dono executar, ninguém tem estes códigos (ação negada).
  USUARIO_GERENCIAR: 'USUARIO_GERENCIAR',
  ACADEMICO_GERENCIAR: 'ACADEMICO_GERENCIAR',
  PACIENTE_SITUACAO_ALTERAR: 'PACIENTE_SITUACAO_ALTERAR',
  CLINICA_GERENCIAR: 'CLINICA_GERENCIAR',
  AVISO_PUBLICAR: 'AVISO_PUBLICAR',
  // Migração 009 (ADR-32): reservada ao perfil TECNICO.
  SISTEMA_TECNICO: 'SISTEMA_TECNICO',
  // Migração 004 (12.9): consultar a equipe sem alterar (professores e secretaria).
  EQUIPE_VER: 'EQUIPE_VER',
});

/** true se o usuário tem a permissão (qualquer escopo). Sem código = basta estar logado. Lista = qualquer uma delas. */
export function pode(usuario, codigo) {
  if (!usuario) return false;
  if (!codigo) return true;
  if (Array.isArray(codigo)) return codigo.some((c) => pode(usuario, c));
  return Boolean(usuario.permissoes?.[codigo]);
}
