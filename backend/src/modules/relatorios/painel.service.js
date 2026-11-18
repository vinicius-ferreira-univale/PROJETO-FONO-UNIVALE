// Painel de pendências (RF44): o que falta aprovar, concluir ou registrar, sempre dentro do escopo de quem pede.
const { filtroEscopoPaciente } = require('../../shared/escopo');
const { hoje, periodo } = require('../../shared/utils/datas');
const painelRepository = require('./painel.repository');

const SITUACOES = ['REALIZADO', 'AGENDADO', 'FALTOU', 'CANCELADO', 'REMARCADO'];
const MESES = 6;

/** Os últimos `n` meses até o atual: ['2026-06', …, '2026-11']. */
function ultimosMeses(n, referencia) {
  const [a, m] = referencia.split('-').map(Number);
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(Date.UTC(a, m - 1 - (n - 1 - i), 1));
    return d.toISOString().slice(0, 7);
  });
}

/** Separa o total (janela COUNT OVER) das linhas. */
function comTotal(linhas) {
  return {
    total: linhas[0]?.total ?? 0,
    itens: linhas.map(({ total, ...resto }) => resto),
  };
}

const painelService = {
  /** Dashboard da coordenação/secretaria (12.6): totais + atendimentos por mês e situação (últimos 6 meses). */
  async indicadores(usuario) {
    const escopo = filtroEscopoPaciente(usuario, 'RELATORIO_VER', 'pc.id_paciente');
    const meses = ultimosMeses(MESES, hoje());
    const ultimoDia = new Date(Date.UTC(Number(meses[MESES - 1].slice(0, 4)), Number(meses[MESES - 1].slice(5, 7)), 0)).toISOString().slice(0, 10);
    const { inicio, fim } = periodo(`${meses[0]}-01`, ultimoDia);
    const [totais, linhas] = await Promise.all([
      painelRepository.totais(escopo),
      painelRepository.atendimentosPorMes(inicio, fim, escopo),
    ]);
    const porMes = meses.map((mes) => Object.fromEntries([
      ['mes', mes],
      ...SITUACOES.map((s) => [s, Number(linhas.find((l) => l.mes === mes && l.situacao === s)?.total || 0)]),
    ]));
    return { totais, meses: porMes, mes_atual: porMes[MESES - 1] };
  },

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
