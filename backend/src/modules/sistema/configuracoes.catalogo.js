// Chaves de CONFIGURACOES que o sistema conhece (docs/modulos/m13-sistema.md). Chave fora desta lista é recusada.
// grupo: seção da tela de Configurações · tipo: como a tela mostra o campo (texto, url, imagem, email, telefone, multilinha)
// publica: qualquer usuário logado lê · aberta: lida também SEM login (tela de entrada) — só nomes, logos e o visual da entrada.
// Contato do suporte e créditos NÃO são abertos (decisão do dono, 19/11): só depois de entrar.
const { z } = require('../../shared/validate');

/** Aceita o ID da pasta ou o link inteiro do Drive (".../folders/<id>?usp=...") e guarda só o ID. */
const idPastaDrive = z.string().trim()
  .transform((v) => v.match(/\/folders\/([A-Za-z0-9_-]+)/)?.[1] ?? v)
  .pipe(z.string().regex(/^[A-Za-z0-9_-]{10,100}$/, 'Cole o link da pasta do Google Drive ou o código dela.'));

const endereco = z.string().trim().url('Informe um endereço completo (https://…).').max(1000)
  .refine((v) => /^https?:\/\//i.test(v), 'O endereço deve começar com http:// ou https://.');

/** Lista fechada de opções: { valor: rótulo }. A tela mostra um select; o backend só aceita estes valores. */
const opcoes = (mapa) => ({
  tipo: 'opcoes',
  opcoes: Object.entries(mapa).map(([valor, rotulo]) => ({ valor, rotulo })),
  esquema: z.enum(Object.keys(mapa), { error: 'Escolha uma das opções.' }),
});

/** Chave privada da conta de serviço: aceita o PEM ou o arquivo JSON inteiro (pega o private_key). */
const chavePrivada = z.string().trim()
  .transform((v) => {
    try { const json = JSON.parse(v); if (json.private_key) return json.private_key; } catch { /* não é JSON */ }
    return v.replace(/\\n/g, '\n');
  })
  .pipe(z.string().regex(/-----BEGIN PRIVATE KEY-----[\s\S]+-----END PRIVATE KEY-----/, 'Cole a chave privada (o campo private_key do JSON) ou o arquivo JSON inteiro.').max(6000));

const textoCurto = (max) => z.string().trim().min(1, 'Informe o valor.').max(max, `Use no máximo ${max} caracteres.`);

const CATALOGO = Object.freeze({
  // --- Nomes (13.11)
  nome_aplicacao: {
    grupo: 'Identidade visual',
    tipo: 'texto',
    rotulo: 'Nome do sistema',
    descricao: 'Aparece no menu, na tela de entrada e na aba do navegador. Padrão: APP FONO.',
    publica: true,
    aberta: true,
    esquema: textoCurto(40),
  },
  nome_clinica: {
    grupo: 'Identidade visual',
    tipo: 'texto',
    rotulo: 'Nome da clínica',
    descricao: 'Aparece abaixo do nome do sistema. Padrão: Clínica-Escola de Fonoaudiologia · UNIVALE.',
    publica: true,
    aberta: true,
    esquema: textoCurto(100),
  },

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

  // --- Tela de entrada (13.11)
  login_fundo_tipo: {
    grupo: 'Tela de entrada',
    rotulo: 'Fundo da tela de entrada',
    descricao: 'Cor do tema, cor sólida, um modelo de cores ou uma imagem.',
    publica: true,
    aberta: true,
    ...opcoes({ padrao: 'Padrão (cor do tema)', cor: 'Cor sólida', modelo: 'Modelo de cores', imagem: 'Imagem' }),
  },
  login_fundo_cor: {
    grupo: 'Tela de entrada',
    tipo: 'cor',
    rotulo: 'Cor sólida',
    descricao: 'Usada quando o fundo é "Cor sólida".',
    publica: true,
    aberta: true,
    esquema: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, 'Escolha uma cor (#RRGGBB).').transform((v) => v.toLowerCase()),
  },
  login_fundo_modelo: {
    grupo: 'Tela de entrada',
    rotulo: 'Modelo de cores',
    descricao: 'Usado quando o fundo é "Modelo de cores".',
    publica: true,
    aberta: true,
    ...opcoes({
      univale: 'Azul institucional', oceano: 'Oceano', aurora: 'Aurora', floresta: 'Floresta',
      por_do_sol: 'Pôr do sol', lavanda: 'Lavanda', grafite: 'Grafite',
    }),
  },
  login_fundo_imagem_url: {
    grupo: 'Tela de entrada',
    tipo: 'imagem',
    rotulo: 'Imagem de fundo (link)',
    descricao: 'Link direto de uma imagem grande (paisagem). Usada quando o fundo é "Imagem".',
    publica: true,
    aberta: true,
    esquema: endereco,
  },
  login_fundo_desfoque: {
    grupo: 'Tela de entrada',
    rotulo: 'Desfoque da imagem',
    descricao: 'Embaça a imagem de fundo.',
    publica: true,
    aberta: true,
    ...opcoes({ nenhum: 'Sem desfoque', leve: 'Leve', medio: 'Médio', forte: 'Forte' }),
  },
  login_fundo_camada: {
    grupo: 'Tela de entrada',
    rotulo: 'Camada sobre o fundo',
    descricao: 'Clareia ou escurece o fundo (deixa a imagem translúcida e o texto mais legível).',
    publica: true,
    aberta: true,
    ...opcoes({
      nenhuma: 'Nenhuma', clara_leve: 'Clara leve', clara_forte: 'Clara forte', escura_leve: 'Escura leve', escura_forte: 'Escura forte',
    }),
  },
  login_cartao_estilo: {
    grupo: 'Tela de entrada',
    rotulo: 'Estilo do quadro de entrada',
    descricao: 'O quadro com e-mail e senha.',
    publica: true,
    aberta: true,
    ...opcoes({ solido: 'Sólido', vidro: 'Vidro (translúcido e desfocado)', plastico: 'Plástico fosco', transparente: 'Transparente' }),
  },

  // --- Mensagens de WhatsApp (13.12): texto de cada motivo; marcadores trocados na hora de enviar.
  msg_whatsapp_lembrete: {
    grupo: 'Mensagens de WhatsApp',
    tipo: 'multilinha',
    rotulo: 'Lembrete de consulta',
    descricao: 'Marcadores: {nome} (quem recebe), {paciente}, {dia}, {data}, {hora}, {clinica}, {nome_clinica}. Enquanto não for salvo, o sistema usa o texto padrão.',
    publica: true,
    esquema: textoCurto(1000),
  },
  msg_whatsapp_confirmacao: {
    grupo: 'Mensagens de WhatsApp',
    tipo: 'multilinha',
    rotulo: 'Confirmação de agendamento',
    descricao: 'Marcadores: {nome} (quem recebe), {paciente}, {dia}, {data}, {hora}, {clinica}, {nome_clinica}. Enquanto não for salvo, o sistema usa o texto padrão.',
    publica: true,
    esquema: textoCurto(1000),
  },
  msg_whatsapp_remarcacao: {
    grupo: 'Mensagens de WhatsApp',
    tipo: 'multilinha',
    rotulo: 'Remarcação',
    descricao: 'Marcadores: {nome} (quem recebe), {paciente}, {dia}, {data}, {hora}, {clinica}, {nome_clinica}. Enquanto não for salvo, o sistema usa o texto padrão.',
    publica: true,
    esquema: textoCurto(1000),
  },
  msg_whatsapp_falta: {
    grupo: 'Mensagens de WhatsApp',
    tipo: 'multilinha',
    rotulo: 'Falta na consulta',
    descricao: 'Marcadores: {nome} (quem recebe), {paciente}, {dia}, {data}, {hora}, {clinica}, {nome_clinica}. Enquanto não for salvo, o sistema usa o texto padrão.',
    publica: true,
    esquema: textoCurto(1000),
  },
  msg_whatsapp_contato: {
    grupo: 'Mensagens de WhatsApp',
    tipo: 'multilinha',
    rotulo: 'Contato geral',
    descricao: 'Marcadores: {nome} (quem recebe), {paciente}, {dia}, {data}, {hora}, {clinica}, {nome_clinica}. Enquanto não for salvo, o sistema usa o texto padrão.',
    publica: true,
    esquema: textoCurto(1000),
  },

  // --- Google Drive — técnico (13.14, ADR-32): só quem tem SISTEMA_TECNICO vê e altera. `secreta`: cifrada no banco
  // e nunca devolvida para a tela (só "configurado"). O que não for salvo aqui vem do .env.
  drive_escrita_habilitada: {
    grupo: 'Google Drive (técnico)',
    tecnico: true,
    rotulo: 'Envio real ao Google Drive',
    descricao: 'Desligado = modo de teste (os envios só são registrados). Ligue só depois de "Testar conexão" dar certo.',
    publica: false,
    ...opcoes({ nao: 'Desligado (modo de teste)', sim: 'Ligado (envia ao Drive de verdade)' }),
  },
  google_auth_modo: {
    grupo: 'Google Drive (técnico)',
    tecnico: true,
    rotulo: 'Forma de acesso ao Google',
    descricao: 'Conta de serviço = pasta num Drive compartilhado. OAuth = pasta no "Meu Drive" da conta que autorizou.',
    publica: false,
    ...opcoes({ conta_servico: 'Conta de serviço (Drive compartilhado)', oauth: 'OAuth (conta institucional)' }),
  },
  google_sa_email: {
    grupo: 'Google Drive (técnico)',
    tecnico: true,
    tipo: 'email',
    rotulo: 'Conta de serviço — e-mail',
    descricao: 'O client_email do JSON (…@….iam.gserviceaccount.com). A pasta precisa estar compartilhada com ele.',
    publica: false,
    esquema: z.string().trim().toLowerCase().email('Informe o e-mail da conta de serviço.').max(200),
  },
  google_sa_chave_privada: {
    grupo: 'Google Drive (técnico)',
    tecnico: true,
    secreta: true,
    tipo: 'multilinha',
    rotulo: 'Conta de serviço — chave privada',
    descricao: 'Cole o arquivo JSON inteiro ou só o private_key. Fica cifrada; a tela nunca mostra de volta.',
    publica: false,
    esquema: chavePrivada,
  },
  google_oauth_client_id: {
    grupo: 'Google Drive (técnico)',
    tecnico: true,
    tipo: 'texto',
    rotulo: 'OAuth — ID do cliente',
    descricao: 'Termina em .apps.googleusercontent.com.',
    publica: false,
    esquema: textoCurto(300),
  },
  google_oauth_client_secret: {
    grupo: 'Google Drive (técnico)',
    tecnico: true,
    secreta: true,
    tipo: 'texto',
    rotulo: 'OAuth — chave secreta do cliente',
    descricao: 'Fica cifrada; a tela nunca mostra de volta.',
    publica: false,
    esquema: textoCurto(300),
  },
  google_oauth_refresh_token: {
    grupo: 'Google Drive (técnico)',
    tecnico: true,
    secreta: true,
    tipo: 'texto',
    rotulo: 'OAuth — refresh token',
    descricao: 'Gerado uma vez no OAuth Playground com a conta institucional. Fica cifrado.',
    publica: false,
    esquema: textoCurto(1000),
  },

  // --- Suporte técnico (13.10)
  suporte_responsavel: {
    grupo: 'Suporte técnico',
    tipo: 'texto',
    rotulo: 'Responsável técnico pelo sistema',
    descricao: 'Nome de quem recebe os chamados de suporte.',
    publica: true,
    esquema: textoCurto(100),
  },
  suporte_email: {
    grupo: 'Suporte técnico',
    tipo: 'email',
    rotulo: 'E-mail do suporte',
    descricao: 'Para onde vão os chamados (botão "Abrir chamado por e-mail").',
    publica: true,
    esquema: z.string().trim().toLowerCase().email('Informe um e-mail válido.').max(100),
  },
  suporte_telefone: {
    grupo: 'Suporte técnico',
    tipo: 'telefone',
    rotulo: 'Telefone / WhatsApp do suporte',
    descricao: 'Com DDD. O sistema guarda só os números.',
    publica: true,
    esquema: z.string().transform((v) => v.replace(/\D/g, '')).pipe(z.string().regex(/^\d{10,13}$/, 'Informe o telefone com DDD (10 ou 11 números).')),
  },
  suporte_horario: {
    grupo: 'Suporte técnico',
    tipo: 'texto',
    rotulo: 'Horário de atendimento do suporte',
    descricao: 'Ex.: segunda a sexta, das 8h às 18h.',
    publica: true,
    esquema: textoCurto(100),
  },

  // --- Créditos (13.10)
  creditos_apresentacao: {
    grupo: 'Créditos do desenvolvimento',
    tipo: 'multilinha',
    rotulo: 'Apresentação do projeto',
    descricao: 'Texto da página "Sobre o sistema" (curso, disciplina, projeto de extensão, ano).',
    publica: true,
    esquema: textoCurto(1000),
  },
  creditos_professores: {
    grupo: 'Créditos do desenvolvimento',
    tipo: 'multilinha',
    rotulo: 'Professores orientadores',
    descricao: 'Um nome por linha (pode incluir a função, ex.: "Maria Silva — orientadora").',
    publica: true,
    esquema: textoCurto(1000),
  },
  creditos_alunos: {
    grupo: 'Créditos do desenvolvimento',
    tipo: 'multilinha',
    rotulo: 'Alunos desenvolvedores',
    descricao: 'Um nome por linha (pode incluir o período ou a função).',
    publica: true,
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
