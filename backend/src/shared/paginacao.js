// Paginação padrão das listas: ?pagina=1&porPagina=20 → meta { pagina, porPagina, total, paginas }.
const { z } = require('zod');

const esquemaPaginacao = {
  pagina: z.coerce.number().int().min(1).default(1),
  porPagina: z.coerce.number().int().min(1).max(100, 'No máximo 100 itens por página.').default(20),
};

function limites({ pagina, porPagina }) {
  return { limite: porPagina, deslocamento: (pagina - 1) * porPagina };
}

function meta({ pagina, porPagina }, total) {
  return { pagina, porPagina, total, paginas: Math.max(1, Math.ceil(total / porPagina)) };
}

module.exports = { esquemaPaginacao, limites, meta };
