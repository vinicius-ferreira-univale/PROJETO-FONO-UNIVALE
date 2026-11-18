// Acadêmico (docs/modulos/m03-academico.md): períodos letivos, grupos e matrículas.
// Grupo é só organização (RN14): não dá permissão nem se liga a atendimento.
const { withTransaction } = require('../../config/db');
const { badRequest, notFound } = require('../../shared/errors');
const { mergeDefined } = require('../../shared/utils/objetos');
const { hoje } = require('../../shared/utils/datas');
const auditoria = require('../auditoria/auditoria.service');
const alunosRepository = require('../pessoas/alunos.repository');
const periodosLetivosRepository = require('./periodosLetivos.repository');
const gruposRepository = require('./grupos.repository');
const matriculasRepository = require('./matriculas.repository');

/** Cria/atualiza com auditoria: o mesmo molde para período e grupo. */
function cadastro(repositorio, tabela, nomeNaoEncontrado, validar = () => {}) {
  return {
    async criar(dados, ctx) {
      validar(dados);
      return withTransaction(async (cx) => {
        const id = await repositorio.inserir(dados, cx);
        const criado = await repositorio.buscarPorId(id, cx);
        await auditoria.registrar(ctx, { acao: auditoria.ACOES.INSERT, tabela, idRegistro: id, depois: criado }, cx);
        return criado;
      });
    },
    async atualizar(id, dados, ctx) {
      return withTransaction(async (cx) => {
        const antes = await repositorio.buscarPorId(id, cx);
        if (!antes) throw notFound(nomeNaoEncontrado);
        const novo = mergeDefined(antes, dados);
        validar(novo);
        await repositorio.atualizar(id, novo, cx);
        const depois = await repositorio.buscarPorId(id, cx);
        await auditoria.registrar(ctx, { acao: auditoria.ACOES.UPDATE, tabela, idRegistro: id, antes, depois }, cx);
        return depois;
      });
    },
  };
}

function validarDatas({ data_inicio: inicio, data_fim: fim }) {
  if (inicio && fim && fim < inicio) {
    throw badRequest('A data final não pode ser antes da inicial.', [{ campo: 'data_fim', mensagem: 'Data final antes da inicial.' }]);
  }
}

async function exigirPeriodoAtivo(idPeriodo, cx) {
  const periodo = await periodosLetivosRepository.buscarPorId(idPeriodo, cx);
  if (!periodo) throw notFound('Período letivo não encontrado.');
  if (periodo.situacao !== 'ATIVO') throw badRequest('Este período letivo não está ativo.');
  return periodo;
}

async function exigirGrupoAtivo(idGrupo, cx) {
  const grupo = await gruposRepository.buscarPorId(idGrupo, cx);
  if (!grupo) throw notFound('Grupo não encontrado.');
  if (grupo.situacao !== 'ATIVO') throw badRequest('Este grupo está inativo.');
  return grupo;
}

const academicoService = {
  periodos: {
    listar: () => periodosLetivosRepository.listar(),
    ...cadastro(periodosLetivosRepository, 'PERIODOS_LETIVOS', 'Período letivo não encontrado.', validarDatas),
  },

  grupos: {
    // Cada grupo com os alunos de matrícula ativa (e os períodos em que aparecem).
    listar: async () => {
      const [grupos, membros] = await Promise.all([gruposRepository.listar(), gruposRepository.membrosAtivos()]);
      return grupos.map((g) => {
        const alunos = membros.filter((m) => m.id_grupo === g.id_grupo).map(({ id_grupo, ...resto }) => resto);
        return { ...g, alunos, periodos: [...new Set(alunos.map((a) => a.periodo))] };
      });
    },
    ...cadastro(gruposRepository, 'GRUPOS', 'Grupo não encontrado.'),
  },

  matriculas: {
    listar: (idPeriodo) => matriculasRepository.listarDoPeriodo(idPeriodo),

    /**
     * Matricula o aluno num grupo do período (RN13: um grupo ATIVO por período).
     * Se ele já está em outro grupo, é a troca: encerra a atual hoje e cria a nova, na mesma transação (RF11).
     */
    async matricular({ id_periodo_letivo: idPeriodo, id_aluno: idAluno, id_grupo: idGrupo }, ctx) {
      return withTransaction(async (cx) => {
        await exigirPeriodoAtivo(idPeriodo, cx);
        await exigirGrupoAtivo(idGrupo, cx);
        const aluno = await alunosRepository.buscarPorId(idAluno, cx);
        if (!aluno) throw notFound('Aluno não encontrado.');
        if (aluno.situacao !== 'ATIVO') throw badRequest('Este aluno não está ativo.');

        const atual = await matriculasRepository.travarAtiva(idAluno, idPeriodo, cx);
        if (atual?.id_grupo === idGrupo) throw badRequest('O aluno já está neste grupo.');
        const dataHoje = hoje();
        if (atual) await matriculasRepository.finalizar(atual.id_matricula, { situacao: 'ENCERRADA', data_fim: dataHoje }, cx);

        const id = await matriculasRepository.inserir(
          { id_grupo: idGrupo, id_aluno: idAluno, id_periodo_letivo: idPeriodo, data_inicio: dataHoje }, cx,
        );
        const nova = await matriculasRepository.buscarPorId(id, cx);
        await auditoria.registrar(ctx, {
          acao: auditoria.ACOES.INSERT, tabela: 'MATRICULAS', idRegistro: id,
          antes: atual ? { id_matricula_encerrada: atual.id_matricula, id_grupo: atual.id_grupo } : null, depois: nova,
        }, cx);
        return { matricula: nova, trocou: Boolean(atual) };
      });
    },

    /** Trancar, cancelar ou encerrar a matrícula ATIVA (data final = hoje). */
    async finalizar(idMatricula, situacao, ctx) {
      return withTransaction(async (cx) => {
        const antes = await matriculasRepository.buscarPorId(idMatricula, cx);
        if (!antes) throw notFound('Matrícula não encontrada.');
        if (antes.situacao !== 'ATIVA') throw badRequest('Só uma matrícula ativa pode ser alterada.');
        await matriculasRepository.finalizar(idMatricula, { situacao, data_fim: hoje() }, cx);
        const depois = await matriculasRepository.buscarPorId(idMatricula, cx);
        await auditoria.registrar(ctx, { acao: auditoria.ACOES.UPDATE, tabela: 'MATRICULAS', idRegistro: idMatricula, antes, depois }, cx);
        return depois;
      });
    },
  },
};

module.exports = academicoService;
