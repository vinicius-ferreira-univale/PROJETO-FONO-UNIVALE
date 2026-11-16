// Autorização por código de permissão (docs/modulos/m01-acesso-e-permissoes.md). Sem linha no perfil = negado.
const { forbidden } = require('../shared/errors');
const { PERMISSOES } = require('../shared/permissoes');
const { autenticar } = require('./autenticar');

/**
 * Exige que o usuário logado tenha a permissão (qualquer escopo). Use depois de `autenticar`.
 * Aceita uma lista: basta ter uma delas.
 */
function exigirPermissao(codigos) {
  const lista = [].concat(codigos);
  for (const codigo of lista) {
    if (!PERMISSOES[codigo]) throw new Error(`Permissão desconhecida: ${codigo}`); // erro de programação: falha ao subir
  }
  return (req, res, next) => {
    if (!lista.some((codigo) => req.usuario?.permissoes?.[codigo])) throw forbidden();
    next();
  };
}

/**
 * Atalho para as rotas: login + permissão.  router.get('/', ...protegido('PACIENTE_VER'), controller.listar)
 * Lista = qualquer uma delas: protegido(['ALUNO_RESPONSAVEL_TROCAR', 'EQUIPE_GERENCIAR']).
 * Sem código: só exige login (ex.: quadro de avisos).
 */
function protegido(codigo) {
  return codigo ? [autenticar, exigirPermissao(codigo)] : [autenticar];
}

module.exports = { exigirPermissao, protegido };
