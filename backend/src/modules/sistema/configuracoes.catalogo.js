// Chaves de CONFIGURACOES que o sistema conhece (docs/modulos/m13-sistema.md). Chave fora desta lista é recusada.
const { z } = require('../../shared/validate');

/** Aceita o ID da pasta ou o link inteiro do Drive (".../folders/<id>?usp=...") e guarda só o ID. */
const idPastaDrive = z.string().trim()
  .transform((v) => v.match(/\/folders\/([A-Za-z0-9_-]+)/)?.[1] ?? v)
  .pipe(z.string().regex(/^[A-Za-z0-9_-]{10,100}$/, 'Cole o link da pasta do Google Drive ou o código dela.'));

const CATALOGO = Object.freeze({
  drive_pasta_raiz_id: {
    rotulo: 'Pasta raiz do Google Drive',
    descricao: 'Pasta do Drive institucional onde o sistema cria as pastas dos atendimentos.',
    publica: false,
    esquema: idPastaDrive,
  },
  vivver_url: {
    rotulo: 'Endereço do Vivver',
    descricao: 'Link aberto pelo botão "Abrir Vivver" depois de copiar a evolução.',
    publica: true, // qualquer usuário logado lê (botão da evolução)
    esquema: z.string().trim().url('Informe um endereço completo (https://…).').max(1000)
      .refine((v) => /^https?:\/\//i.test(v), 'O endereço deve começar com http:// ou https://.'),
  },
});

module.exports = { CATALOGO, CHAVES: Object.keys(CATALOGO) };
