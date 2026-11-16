// Limite de tentativas erradas (ex.: login): em memória, por chave (IP + e-mail).
// Simples de propósito; com mais de uma instância da API, trocar por armazenamento compartilhado (etapa 11.1).
const { AppError } = require('./errors');

function criarLimite({ maximo = 5, janelaMs = 15 * 60 * 1000 } = {}) {
  const falhas = new Map(); // chave → { quantidade, ate }

  function estado(chave) {
    const atual = falhas.get(chave);
    if (atual && atual.ate < Date.now()) {
      falhas.delete(chave);
      return null;
    }
    return atual;
  }

  return {
    /** Lança 429 se a chave passou do limite. */
    conferir(chave) {
      const atual = estado(chave);
      if (atual && atual.quantidade >= maximo) {
        const minutos = Math.max(1, Math.ceil((atual.ate - Date.now()) / 60000));
        throw new AppError(`Muitas tentativas. Aguarde ${minutos} min e tente de novo.`, 429, 'MUITAS_TENTATIVAS');
      }
    },
    registrarFalha(chave) {
      const atual = estado(chave) || { quantidade: 0, ate: Date.now() + janelaMs };
      atual.quantidade += 1;
      falhas.set(chave, atual);
    },
    limpar(chave) {
      falhas.delete(chave);
    },
  };
}

module.exports = { criarLimite };
