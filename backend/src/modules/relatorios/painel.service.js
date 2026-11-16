// Painel de pendências (RF44): o que falta aprovar, concluir ou registrar, sempre dentro do escopo de quem pede.
const { filtroEscopoPaciente } = require('../../shared/escopo');
const painelRepository = require('./painel.repository');

/** Separa o total (janela COUNT OVER) das linhas. */
function comTotal(linhas) {
  return {
    total: linhas[0]?.total ?? 0,
    itens: linhas.map(({ total, ...resto }) => resto),
  };
}

const painelService = {
  async pendencias(usuario) {
    const escopo = filtroEscopoPaciente(usuario, 'DOCUMENTO_LER', 'pc.id_paciente');
    const [aguardando, rascunhos, ptd, semEvolucao] = await Promise.all([
      painelRepository.documentosNaSituacao('AGUARDANDO_APROVACAO', escopo),
      painelRepository.documentosNaSituacao('RASCUNHO', escopo),
      painelRepository.ptdPendente(escopo),
      painelRepository.semEvolucao(escopo),
    ]);
    return {
      aguardando_aprovacao: comTotal(aguardando),
      rascunhos: comTotal(rascunhos),
      ptd_pendente: comTotal(ptd),
      sem_evolucao: comTotal(semEvolucao),
      limite: painelRepository.LIMITE,
    };
  },
};

module.exports = painelService;
