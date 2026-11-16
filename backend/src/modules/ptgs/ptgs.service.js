// PTG — Planejamento Terapêutico Geral (docs/modulos/m08-ptg.md): um por paciente, com aprovação do professor.
const { withTransaction } = require('../../config/db');
const { notFound } = require('../../shared/errors');
const { exigirAcessoPaciente } = require('../../shared/escopo');
const { escolher, mergeDefined } = require('../../shared/utils/objetos');
const documentos = require('../documentos/documentos.service');
const pacientesRepository = require('../pacientes/pacientes.repository');
const ptgsRepository = require('./ptgs.repository');

async function pacienteComAcesso(usuario, idPaciente, codigo, conexao) {
  await exigirAcessoPaciente(usuario, codigo, idPaciente, conexao);
  const paciente = await pacientesRepository.buscarPorId(idPaciente, conexao);
  if (!paciente) throw notFound('Paciente não encontrado.');
  return paciente;
}

const ptgsService = {
  async obter(usuario, idPaciente, ctx) {
    await pacienteComAcesso(usuario, idPaciente, 'DOCUMENTO_LER');
    const ptg = await ptgsRepository.buscarPorPaciente(idPaciente);
    if (ptg) await documentos.registrarLeitura(ctx, 'PTGS', ptg.id_ptg);
    return ptg;
  },

  async salvar(usuario, idPaciente, dados, ctx) {
    return withTransaction(async (cx) => {
      const paciente = await pacienteComAcesso(usuario, idPaciente, 'DOCUMENTO_EDITAR', cx);
      const atual = await ptgsRepository.travarPorPaciente(idPaciente, cx);
      const conteudo = mergeDefined(atual ? escolher(atual, ptgsRepository.CAMPOS) : {}, escolher(dados, ptgsRepository.CAMPOS));
      const mudanca = documentos.transicao({ usuario, atual, acao: dados.acao });
      const controle = {
        situacao: mudanca.situacao, id_professor_aprovacao: mudanca.id_professor_aprovacao, data_hora_aprovacao: mudanca.data_hora_aprovacao,
      };
      let idPtg;
      if (!atual) {
        idPtg = await ptgsRepository.inserir({ id_paciente: idPaciente, ...conteudo, ...controle, ...documentos.autoria(usuario, true) }, cx);
      } else {
        idPtg = atual.id_ptg;
        await ptgsRepository.atualizar(idPtg, { ...conteudo, ...controle, ...documentos.autoria(usuario, false) }, cx);
      }
      const depois = await ptgsRepository.buscarPorPaciente(idPaciente, cx);
      await documentos.registrar({
        ctx, tabela: 'PTGS', id: idPtg, antes: atual, depois, evento: mudanca.evento, paciente: paciente.nome_completo,
      }, cx);
      return depois;
    });
  },
};

module.exports = ptgsService;
