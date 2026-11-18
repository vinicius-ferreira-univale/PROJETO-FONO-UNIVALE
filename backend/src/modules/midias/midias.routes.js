// Mídias do atendimento: /api/atendimentos/:id/midias (M10).
const { Router } = require('express');
const { validate, campos, z } = require('../../shared/validate');
const { protegido } = require('../../middlewares/exigirPermissao');
const controller = require('./midias.controller');

const router = Router({ mergeParams: true });
const paramId = z.object({ id: campos.id });

// RF40: pasta do atendimento (ou null), para o botão "Abrir pasta no Drive".
router.get('/pasta', ...protegido(['MIDIA_ENVIAR', 'DOCUMENTO_LER']), validate({ params: paramId }), controller.obterPasta);
// RF39: cria a pasta no primeiro envio (ou devolve a existente). Respeita a trava do Drive.
router.post('/pasta', ...protegido('MIDIA_ENVIAR'), validate({ params: paramId }), controller.garantirPasta);

// RF38: foto, áudio ou vídeo. Limite por arquivo: 2 GB (vídeo longo do celular cabe; acima disso, dividir).
const TAMANHO_MAXIMO = 2 * 1024 ** 3;
const arquivo = {
  nome_arquivo: z.string().trim().min(1, 'Informe o nome do arquivo.').max(200)
    .transform((v) => v.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_')),
  tipo_mime: z.string().trim().regex(/^(image|audio|video)\/[\w.+-]+$/, 'Envie só foto, áudio ou vídeo.'),
  tamanho: z.coerce.number().int().positive('Arquivo vazio.').max(TAMANHO_MAXIMO, 'Arquivo maior que 2 GB.'),
};
router.post('/envios', ...protegido('MIDIA_ENVIAR'), validate({ params: paramId, body: z.object(arquivo) }), controller.abrirEnvio);
router.post('/envios/confirmar', ...protegido('MIDIA_ENVIAR'), validate({
  params: paramId,
  body: z.object({ ...arquivo, drive_file_id: z.string().trim().max(200).regex(/^[\w-]+$/, 'Arquivo inválido.').optional() }),
}), controller.confirmarEnvio);

module.exports = router;
