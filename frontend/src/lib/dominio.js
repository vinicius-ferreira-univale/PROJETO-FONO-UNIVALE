// Valores fixos do domínio (espelho dos CHECK de database/01_schema.sql), com rótulo e tom para a tela.
// Telas nunca escrevem 'AGUARDANDO_APROVACAO' na mão: usam daqui.

export const SITUACAO_DOCUMENTO = {
  RASCUNHO: { rotulo: 'Rascunho', tom: 'neutro' },
  AGUARDANDO_APROVACAO: { rotulo: 'Aguardando aprovação', tom: 'alerta' },
  APROVADO: { rotulo: 'Aprovado', tom: 'sucesso' },
  CONCLUIDO: { rotulo: 'Concluído', tom: 'primaria' },
};
