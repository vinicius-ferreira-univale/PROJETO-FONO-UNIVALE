// Itens do menu (Fase 12.3, no estilo do protótipo apresentado ao dono). `permissao`: código de PERMISSOES necessário
// para ver o item (null = qualquer usuário logado). `principal`: aparece na barra inferior do celular (máx. 4).
// A rota pode ter filtro (`?tipo=ALUNO`): o item fica ativo só quando o filtro bate (ver itemAtivo no AppLayout).
// Alunos, Professores, Secretaria e Toda a equipe: todos menos alunos (ADR-22); alterar continua com USUARIO_GERENCIAR.
const VER_EQUIPE = ['USUARIO_GERENCIAR', 'EQUIPE_VER'];

export const MENU = [
  {
    grupo: 'Principal',
    itens: [
      { rota: '/', rotulo: 'Início', icone: 'inicio', permissao: null, principal: true },
      { rota: '/agenda', rotulo: 'Agenda', icone: 'agenda', permissao: 'PACIENTE_VER', principal: true },
      { rota: '/atendimentos', rotulo: 'Atendimentos', icone: 'atendimentos', permissao: 'PACIENTE_VER' },
      { rota: '/documentos', rotulo: 'Documentos', icone: 'documentos', permissao: 'DOCUMENTO_LER', principal: true },
      { rota: '/notificacoes', rotulo: 'Avisos', icone: 'notificacoes', permissao: null },
      { rota: '/relatorios', rotulo: 'Relatórios', icone: 'relatorios', permissao: 'RELATORIO_VER' },
    ],
  },
  {
    grupo: 'Gestão clínica',
    itens: [
      { rota: '/pacientes', rotulo: 'Pacientes', icone: 'paciente', permissao: 'PACIENTE_VER', principal: true },
      { rota: '/cadastros/responsaveis', rotulo: 'Responsáveis', icone: 'pacientes', permissao: 'RESPONSAVEL_CADASTRAR' },
      { rota: '/cadastros/clinicas', rotulo: 'Clínicas', icone: 'clinica', permissao: 'CLINICA_GERENCIAR' },
      { rota: '/cadastros/exames', rotulo: 'Exames', icone: 'exame', permissao: 'CLINICA_GERENCIAR' },
    ],
  },
  {
    grupo: 'Gestão acadêmica',
    itens: [
      { rota: '/cadastros/equipe?tipo=ALUNO', rotulo: 'Alunos', icone: 'aluno', permissao: VER_EQUIPE },
      { rota: '/cadastros/equipe?tipo=PROFESSOR', rotulo: 'Professores', icone: 'professor', permissao: VER_EQUIPE },
      { rota: '/cadastros/academico?aba=grupos', rotulo: 'Grupos', icone: 'grupos', permissao: 'ACADEMICO_GERENCIAR' },
      { rota: '/cadastros/academico?aba=matriculas', rotulo: 'Matrículas', icone: 'matriculas', permissao: 'ACADEMICO_GERENCIAR' },
      { rota: '/cadastros/academico?aba=periodos', rotulo: 'Períodos letivos', icone: 'periodos', permissao: 'ACADEMICO_GERENCIAR' },
    ],
  },
  {
    grupo: 'Administração',
    itens: [
      { rota: '/cadastros/equipe?tipo=FUNCIONARIO', rotulo: 'Secretaria', icone: 'secretaria', permissao: VER_EQUIPE },
      { rota: '/cadastros/equipe', rotulo: 'Toda a equipe', icone: 'pacientes', permissao: VER_EQUIPE },
      { rota: '/sistema/modelos-texto', rotulo: 'Modelos de texto', icone: 'texto', permissao: 'MODELO_TEXTO_GERENCIAR' },
      { rota: '/sistema/permissoes', rotulo: 'Permissões', icone: 'escudo', permissao: 'PERMISSAO_GERENCIAR' },
      { rota: '/sistema/configuracoes', rotulo: 'Configurações', icone: 'sistema', permissao: 'CONFIGURACAO_GERENCIAR' },
      { rota: '/sistema/tecnico', rotulo: 'Técnico', icone: 'escudo', permissao: 'SISTEMA_TECNICO' },
    ],
  },
  {
    grupo: 'Ajuda',
    itens: [
      { rota: '/sobre', rotulo: 'Sobre e suporte', icone: 'ajuda', permissao: null },
    ],
  },
];

/** Lista plana (para a barra do celular e o "Mais"). */
export function itensPlanos(menu = MENU) {
  return menu.flatMap((item) => (item.grupo ? item.itens : [item]));
}
