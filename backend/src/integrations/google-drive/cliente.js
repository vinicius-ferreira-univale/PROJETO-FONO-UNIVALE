// Cliente do Google Drive (M10). TODA escrita passa por aqui e respeita a trava DRIVE_ESCRITA_HABILITADA (HARNESS, regra 6):
// desligada (padrão), nada chega ao Google — a função simula, registra no log e devolve uma pasta fictícia.
// Nomes de campos iguais aos da API do Google (id, webViewLink, parents, supportsAllDrives).
const crypto = require('node:crypto');
const env = require('../../config/env');
const { AppError } = require('../../shared/errors');
const { tokenDeAcesso } = require('./autenticacao');

const API = 'https://www.googleapis.com/drive/v3';
const PREFIXO_SIMULADO = 'simulado-';

/** A pasta foi criada com a trava desligada (não existe no Drive)? */
const ehSimulada = (idPasta) => String(idPasta || '').startsWith(PREFIXO_SIMULADO);

async function chamar(caminho, { method = 'GET', corpo } = {}) {
  const token = await tokenDeAcesso();
  const resposta = await fetch(`${API}${caminho}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json; charset=UTF-8' },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    console.error('[drive] erro', method, caminho, resposta.status, dados?.error?.message);
    if (resposta.status === 404) {
      throw new AppError('A pasta raiz do Drive não foi encontrada ou o sistema não tem acesso a ela. Confira em Sistema → Configurações.', 502, 'DRIVE_PASTA_RAIZ');
    }
    throw new AppError('O Google Drive recusou o pedido. Tente de novo em instantes.', 502, 'DRIVE_FALHOU');
  }
  return dados;
}

const driveCliente = {
  PREFIXO_SIMULADO,
  ehSimulada,

  /** A trava está ligada? (só o dono liga, no .env do servidor) */
  escritaHabilitada() {
    return env.driveEscritaHabilitada;
  },

  /**
   * Cria uma pasta dentro de `idPastaPai`. Com a trava desligada, simula.
   * @returns {Promise<{ id: string, webViewLink: string, simulada: boolean }>}
   */
  async criarPasta({ nome, idPastaPai }) {
    if (!env.driveEscritaHabilitada) {
      const id = `${PREFIXO_SIMULADO}${crypto.randomUUID()}`;
      console.info(`[drive] SIMULADO (trava desligada): criar pasta "${nome}" em ${idPastaPai} → ${id}`);
      return { id, webViewLink: `https://drive.google.com/drive/folders/${id}`, simulada: true };
    }
    const pasta = await chamar('/files?supportsAllDrives=true&fields=id,webViewLink', {
      method: 'POST',
      corpo: { name: nome, mimeType: 'application/vnd.google-apps.folder', parents: [idPastaPai] },
    });
    return { id: pasta.id, webViewLink: pasta.webViewLink || `https://drive.google.com/drive/folders/${pasta.id}`, simulada: false };
  },
};

module.exports = driveCliente;
