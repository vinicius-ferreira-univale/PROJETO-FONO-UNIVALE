// Validação declarativa nas rotas com Zod:
//   router.post('/', validate({ body: esquemaCriar }), controller.criar)
// O resultado já convertido fica em req.validado.{body,params,query};
// req.body também é substituído (no Express 5, req.query e req.params não podem ser reatribuídos).
const { z } = require('zod');
const { badRequest } = require('./errors');

z.config(z.locales.pt());

function detalhes(erro) {
  return erro.issues.map((issue) => ({
    campo: issue.path.join('.') || null,
    mensagem: issue.message,
  }));
}

function validate(esquemas) {
  return (req, res, next) => {
    req.validado = req.validado || {};
    const erros = [];
    for (const parte of ['params', 'query', 'body']) {
      const esquema = esquemas[parte];
      if (!esquema) continue;
      const resultado = esquema.safeParse(req[parte] ?? {});
      if (!resultado.success) {
        erros.push(...detalhes(resultado.error));
        continue;
      }
      req.validado[parte] = resultado.data;
      if (parte === 'body') req.body = resultado.data;
    }
    if (erros.length) return next(badRequest('Confira os dados informados.', erros));
    return next();
  };
}

// Peças reutilizáveis nos esquemas das rotas.
const campos = {
  id: z.coerce.number({ error: 'Informe um código numérico.' }).int().positive('Informe um código válido.'),
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use o formato AAAA-MM-DD.'),
  dataHora: z.string().regex(/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?$/, 'Use o formato AAAA-MM-DD HH:MM.'),
  textoObrigatorio: (max) => z.string().trim().min(1, 'Campo obrigatório.').max(max),
  textoOpcional: (max) => z.string().trim().max(max).nullish().transform((v) => (v === '' ? null : v)),
  cpf: z.string().transform((v) => v.replace(/\D/g, '')).pipe(z.string().length(11, 'CPF deve ter 11 dígitos.')),
  /** Só números (telefone, CNS…). */
  digitos: (min, max, mensagem) => z.string().transform((v) => v.replace(/\D/g, '')).pipe(z.string().min(min, mensagem).max(max, mensagem)),
  email: z.string().trim().toLowerCase().email('Informe um e-mail válido.').max(100),
};

/**
 * Campo opcional: '' vira null (apaga); ausente (undefined) continua ausente — no PUT, mergeDefined mantém o valor atual.
 *   cpf: opcional(campos.cpf)
 */
function opcional(esquema) {
  return z.preprocess((v) => (typeof v === 'string' && v.trim() === '' ? null : v), esquema.nullish());
}

module.exports = { validate, campos, opcional, z };
