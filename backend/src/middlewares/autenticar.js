// Exige login: lê "Authorization: Bearer <token>" e coloca o usuário (com permissões) em req.usuario.
// A conta é conferida no banco a cada pedido: usuário bloqueado perde o acesso no pedido seguinte (RF03).
const { unauthorized } = require('../shared/errors');
const authService = require('../modules/auth/auth.service');

async function autenticar(req, res, next) {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  if (tipo !== 'Bearer' || !token) throw unauthorized();
  req.usuario = await authService.usuarioDoToken(token);
  next();
}

module.exports = { autenticar };
