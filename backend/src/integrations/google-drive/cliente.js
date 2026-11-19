// Cliente do Google Drive (M10). TODA escrita passa por aqui e respeita a trava DRIVE_ESCRITA_HABILITADA (HARNESS, regra 6):
// desligada (padrão), nada chega ao Google — a função simula, registra no log e devolve uma pasta fictícia.
// Nomes de campos iguais aos da API do Google (id, webViewLink, parents, supportsAllDrives).
const crypto = require('node:crypto');
const { configuracaoGoogle } = require('./configuracao');
const { AppError } = require('../../shared/errors');
const { tokenDeAcesso } = require('./autenticacao');

const API = 'https://www.googleapis.com/drive/v3';
const PREFIXO_SIMULADO = 'simulado-';

/** A pasta foi criada com a trava desligada (não existe no Drive)? */
const ehSimulada = (idPasta) => String(idPasta || '').startsWith(PREFIXO_SIMULADO);

async function chamar(caminho, { method = 'GET', corpo, mensagem404 } = {}) {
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
      throw new AppError(mensagem404 || 'Pasta ou arquivo não encontrado no Drive, ou o sistema não tem acesso a ele.', 502, 'DRIVE_NAO_ENCONTRADO');
    }
    throw new AppError('O Google Drive recusou o pedido. Tente de novo em instantes.', 502, 'DRIVE_FALHOU');
  }
  return dados;
}

const driveCliente = {
  PREFIXO_SIMULADO,
  ehSimulada,

  /** A trava está ligada? (o técnico liga na tela Técnico; sem isso, vale DRIVE_ESCRITA_HABILITADA do .env) */
  async escritaHabilitada() {
    return (await configuracaoGoogle()).escritaHabilitada;
  },

  /** Teste da tela Técnico (só leitura): obtém o token e lê a pasta raiz. Não grava nada no Drive. */
  async testarPasta(idPasta) {
    return chamar(`/files/${encodeURIComponent(idPasta)}?supportsAllDrives=true&fields=id,name,mimeType,driveId,capabilities(canAddChildren)`, {
      mensagem404: 'A pasta não foi encontrada ou a conta configurada não tem acesso a ela. Compartilhe a pasta com a conta (ou o e-mail da conta de serviço).',
    });
  },

  /**
   * Cria uma pasta dentro de `idPastaPai`. Com a trava desligada, simula.
   * @returns {Promise<{ id: string, webViewLink: string, simulada: boolean }>}
   */
  async criarPasta({ nome, idPastaPai }) {
    if (!(await driveCliente.escritaHabilitada())) {
      const id = `${PREFIXO_SIMULADO}${crypto.randomUUID()}`;
      console.info(`[drive] SIMULADO (trava desligada): criar pasta "${nome}" em ${idPastaPai} → ${id}`);
      return { id, webViewLink: `https://drive.google.com/drive/folders/${id}`, simulada: true };
    }
    const pasta = await chamar('/files?supportsAllDrives=true&fields=id,webViewLink', {
      method: 'POST',
      corpo: { name: nome, mimeType: 'application/vnd.google-apps.folder', parents: [idPastaPai] },
      mensagem404: 'A pasta raiz do Drive não foi encontrada ou o sistema não tem acesso a ela. Confira em Sistema → Configurações.',
    });
    return { id: pasta.id, webViewLink: pasta.webViewLink || `https://drive.google.com/drive/folders/${pasta.id}`, simulada: false };
  },

  /**
   * Abre uma sessão de upload resumível (o arquivo vai do navegador direto para o Drive, em partes — RNF05).
   * `origem` = endereço do site, para o Google liberar o envio pelo navegador (CORS). Com a trava desligada, simula.
   * @returns {Promise<{ urlUpload: string|null, simulada: boolean }>}
   */
  async abrirSessaoUpload({ nome, tipoMime, tamanho, idPasta, origem }) {
    if (!(await driveCliente.escritaHabilitada()) || ehSimulada(idPasta)) {
      console.info(`[drive] SIMULADO (trava desligada): sessão de upload "${nome}" (${tipoMime}, ${tamanho} bytes) em ${idPasta}`);
      return { urlUpload: null, simulada: true };
    }
    const token = await tokenDeAcesso();
    const resposta = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true&fields=id,name,parents', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json; charset=UTF-8',
        'X-Upload-Content-Type': tipoMime,
        'X-Upload-Content-Length': String(tamanho),
        ...(origem ? { Origin: origem } : {}),
      },
      body: JSON.stringify({ name: nome, parents: [idPasta] }),
    });
    const urlUpload = resposta.headers.get('location');
    if (!resposta.ok || !urlUpload) {
      const dados = await resposta.json().catch(() => ({}));
      console.error('[drive] erro ao abrir sessão de upload', resposta.status, dados?.error?.message);
      throw new AppError('Não foi possível iniciar o envio para o Drive. Tente de novo em instantes.', 502, 'DRIVE_FALHOU');
    }
    return { urlUpload, simulada: false };
  },

  /** Dados de um arquivo (para conferir que o envio terminou na pasta certa). Só com a trava ligada. */
  async obterArquivo(idArquivo) {
    return chamar(`/files/${encodeURIComponent(idArquivo)}?supportsAllDrives=true&fields=id,name,mimeType,size,parents`, {
      mensagem404: 'O arquivo enviado não foi encontrado no Drive. Envie de novo.',
    });
  },
};

module.exports = driveCliente;
