// Permissões por perfil (RF04, etapa 8.12). Quem administra: PERMISSAO_GERENCIAR (provisório: coordenação — P4).
// A mudança vale para cada pessoa no próximo login ou na renovação do token (M01, regra 6).
const { withTransaction } = require('../../config/db');
const { badRequest, conflict, notFound } = require('../../shared/errors');
const auditoria = require('../auditoria/auditoria.service');
const perfisPermissoesRepository = require('./perfisPermissoes.repository');

const ADMINISTRAR = 'PERMISSAO_GERENCIAR';
// Reservada (ADR-32): só o perfil TECNICO tem, e só por migração/SQL. Ninguém concede nem retira pela tela.
const RESERVADA = 'SISTEMA_TECNICO';

const perfisPermissoesService = {
  /** Perfis, catálogo de permissões e a grade atual. */
  async grade() {
    const [perfis, permissoes, concessoes] = await Promise.all([
      perfisPermissoesRepository.listarPerfis(),
      perfisPermissoesRepository.listarPermissoes(),
      perfisPermissoesRepository.listarConcessoes(),
    ]);
    return { perfis, permissoes: permissoes.map((p) => ({ ...p, usa_escopo: Boolean(p.usa_escopo) })), concessoes };
  },

  /**
   * Define o par perfil × permissão: escopo TODOS/VINCULADOS concede (ou muda), null retira.
   * Nunca deixa o sistema sem quem administre as permissões, nem tira a permissão de quem está mexendo.
   */
  async definir(idPerfil, idPermissao, escopoInformado, ctx) {
    return withTransaction(async (cx) => {
      const perfil = await perfisPermissoesRepository.buscarPerfil(idPerfil, cx);
      if (!perfil) throw notFound('Perfil não encontrado.');
      const permissao = await perfisPermissoesRepository.buscarPermissao(idPermissao, cx);
      if (!permissao) throw notFound('Permissão não encontrada.');
      if (permissao.codigo === RESERVADA || perfil.codigo === 'TECNICO') {
        throw badRequest('Esta permissão é reservada ao responsável técnico e não pode ser alterada por esta tela.');
      }
      if (escopoInformado === 'VINCULADOS' && !permissao.usa_escopo) {
        throw badRequest('Esta permissão não depende de paciente: use "todos".', [{ campo: 'escopo', mensagem: 'Escopo inválido para esta permissão.' }]);
      }

      const antes = await perfisPermissoesRepository.buscarConcessao(idPerfil, idPermissao, cx);
      if (!antes && !escopoInformado) return null; // já estava sem
      if (antes && antes.escopo === escopoInformado) return antes; // nada muda

      let depois = null;
      if (!escopoInformado) {
        await perfisPermissoesRepository.remover(antes.id_perfil_permissao, cx);
      } else if (antes) {
        await perfisPermissoesRepository.atualizarEscopo(antes.id_perfil_permissao, { escopo: escopoInformado, idPessoa: ctx.idPessoa }, cx);
        depois = { ...antes, escopo: escopoInformado };
      } else {
        const id = await perfisPermissoesRepository.inserir({ idPerfil, idPermissao, escopo: escopoInformado, idPessoa: ctx.idPessoa }, cx);
        depois = { id_perfil_permissao: id, id_perfil: idPerfil, id_permissao: idPermissao, escopo: escopoInformado };
      }

      // Conferência depois da mudança (ainda dentro da transação: se recusar, nada é gravado).
      if (permissao.codigo === ADMINISTRAR && !escopoInformado) {
        if (!(await perfisPermissoesRepository.pessoaTem(ctx.idPessoa, ADMINISTRAR, cx))) {
          throw conflict('Você perderia o acesso a esta tela. Peça a outra pessoa que administra as permissões para fazer esta mudança.');
        }
        if ((await perfisPermissoesRepository.contarPessoasCom(ADMINISTRAR, cx)) === 0) {
          throw conflict('Ninguém mais poderia administrar as permissões. Mantenha pelo menos um perfil com esta permissão.');
        }
      }

      await auditoria.registrar(ctx, {
        acao: !antes ? auditoria.ACOES.INSERT : (depois ? auditoria.ACOES.UPDATE : auditoria.ACOES.DELETE),
        tabela: 'PERFIS_PERMISSOES',
        idRegistro: (depois || antes).id_perfil_permissao,
        antes: antes ? { perfil: perfil.codigo, permissao: permissao.codigo, escopo: antes.escopo } : undefined,
        depois: depois ? { perfil: perfil.codigo, permissao: permissao.codigo, escopo: depois.escopo } : undefined,
      }, cx);
      return depois;
    });
  },
};

module.exports = perfisPermissoesService;
