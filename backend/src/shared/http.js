// Respostas de sucesso num formato único: { data, meta?, message? }.

function corpo(data, { meta, message } = {}) {
  const resposta = { data };
  if (meta !== undefined) resposta.meta = meta;
  if (message !== undefined) resposta.message = message;
  return resposta;
}

/** 200 OK */
function ok(res, data, opcoes) {
  return res.status(200).json(corpo(data, opcoes));
}

/** 201 Created */
function created(res, data, opcoes) {
  return res.status(201).json(corpo(data, opcoes));
}

module.exports = { ok, created };
