// Chaves de CONFIGURACOES que o sistema conhece (docs/modulos/m13-sistema.md). Chave fora desta lista é recusada.
// grupo: seção da tela de Configurações · tipo: como a tela mostra o campo (texto, url, imagem, email, telefone, multilinha)
// publica: qualquer usuário logado lê · aberta: lida também SEM login (tela de entrada) — só dados que podem ser públicos.
const { z } = require('../../shared/validate');

/** Aceita o ID da pasta ou o link inteiro do Drive (".../folders/<id>?usp=...") e guarda só o ID. */
const idPastaDrive = z.string().trim()
  .transform((v) => v.match(/\/folders\/([A-Za-z0-9_-]+)/)?.[1] ?? v)
  .pipe(z.string().regex(/^[A-Za-z0-9_-]{10,100}$/, 'Cole o link da pasta do Google Drive ou o código dela.'));

const endereco = z.string().trim().url('Informe um endereço completo (https://…).').max(1000)
  .refine((v) => /^https?:\/\//i.test(v), 'O endereço deve começar com http:// ou https://.');

const textoCurto = (max) => z.string().trim().min(1, 'Informe o valor.').max(max, `Use no máximo ${max} caracteres.`);

const CATALOGO = Object.freeze({
  // --- Identidade visual (13.10)
  logo_instituicao_url: {
    grupo: 'Identidade visual',
    tipo: 'imagem',
    rotulo: 'Logomarca da UNIVALE (instituição)',
    descricao: 'Link de uma imagem (PNG, JPG ou SVG). Aparece na entrada, no menu e no cabeçalho das impressões.',
    publica: true,
    aberta: true,
    esquema: endereco,
  },
  logo_curso_url: {
    grupo: 'Identidade visual',
    tipo: 'imagem',
    rotulo: 'Logomarca da Clínica de Fonoaudiologia (curso)',
    descricao: 'Link de uma imagem (PNG, JPG ou SVG). Aparece na entrada, no menu e no cabeçalho das impressões.',
    publica: true,
    aberta: true,
    esquema: endereco,
  },

  // --- Suporte técnico (13.10)
  suporte_responsavel: {
    grupo: 'Suporte técnico',
    tipo: 'texto',
    rotulo: 'Responsável técnico pelo sistema',
    descricao: 'Nome de quem recebe os chamados de suporte.',
    publica: true,
    aberta: true,
    esquema: textoCurto(100),
  },
  suporte_email: {
    grupo: 'Suporte técnico',
    tipo: 'email',
    rotulo: 'E-mail do suporte',
    descricao: 'Para onde vão os chamados (botão "Abrir chamado por e-mail").',
    publica: true,
    aberta: true,
    esquema: z.string().trim().toLowerCase().email('Informe um e-mail válido.').max(100),
  },
  suporte_telefone: {
    grupo: 'Suporte técnico',
    tipo: 'telefone',
    rotulo: 'Telefone / WhatsApp do suporte',
    descricao: 'Com DDD. O sistema guarda só os números.',
    publica: true,
    aberta: true,
    esquema: z.string().transform((v) => v.replace(/\D/g, '')).pipe(z.string().regex(/^\d{10,13}$/, 'Informe o telefone com DDD (10 ou 11 números).')),
  },
  suporte_horario: {
    grupo: 'Suporte técnico',
    tipo: 'texto',
    rotulo: 'Horário de atendimento do suporte',
    descricao: 'Ex.: segunda a sexta, das 8h às 18h.',
    publica: true,
    aberta: true,
    esquema: textoCurto(100),
  },

  // --- Créditos (13.10)
  creditos_apresentacao: {
    grupo: 'Créditos do desenvolvimento',
    tipo: 'multilinha',
    rotulo: 'Apresentação do projeto',
    descricao: 'Texto da página "Sobre o sistema" (curso, disciplina, projeto de extensão, ano).',
    publica: true,
    aberta: true,
    esquema: textoCurto(1000),
  },
  creditos_professores: {
    grupo: 'Créditos do desenvolvimento',
    tipo: 'multilinha',
    rotulo: 'Professores orientadores',
    descricao: 'Um nome por linha (pode incluir a função, ex.: "Maria Silva — orientadora").',
    publica: true,
    aberta: true,
    esquema: textoCurto(1000),
  },
  creditos_alunos: {
    grupo: 'Créditos do desenvolvimento',
    tipo: 'multilinha',
    rotulo: 'Alunos desenvolvedores',
    descricao: 'Um nome por linha (pode incluir o período ou a função).',
    publica: true,
    aberta: true,
    esquema: textoCurto(1000),
  },

  // --- Integrações
  drive_pasta_raiz_id: {
    grupo: 'Integrações',
    tipo: 'texto',
    rotulo: 'Pasta raiz do Google Drive',
    descricao: 'Pasta do Drive institucional onde o sistema cria as pastas dos atendimentos.',
    publica: false,
    esquema: idPastaDrive,
  },
  vivver_url: {
    grupo: 'Integrações',
    tipo: 'url',
    rotulo: 'Endereço do Vivver',
    descricao: 'Link aberto pelo botão "Abrir Vivver" depois de copiar a evolução.',
    publica: true, // qualquer usuário logado lê (botão da evolução)
    esquema: endereco,
  },
});

module.exports = { CATALOGO, CHAVES: Object.keys(CATALOGO) };
