// Itens do menu. `permissao`: código de PERMISSOES necessário para ver o item (null = qualquer usuário logado).
// O filtro por permissão entra na etapa 4.3. `principal`: aparece na barra inferior do celular (máx. 4).
export const MENU = [
  { rota: '/', rotulo: 'Início', icone: 'inicio', permissao: null, principal: true },
  { rota: '/agenda', rotulo: 'Agenda', icone: 'agenda', permissao: 'PACIENTE_VER', principal: true },
  { rota: '/pacientes', rotulo: 'Pacientes', icone: 'pacientes', permissao: 'PACIENTE_VER', principal: true },
  { rota: '/documentos', rotulo: 'Documentos', icone: 'documentos', permissao: 'DOCUMENTO_LER', principal: true },
  { rota: '/notificacoes', rotulo: 'Avisos', icone: 'notificacoes', permissao: null },
  { rota: '/relatorios', rotulo: 'Relatórios', icone: 'relatorios', permissao: 'RELATORIO_VER' },
  {
    grupo: 'Cadastros',
    itens: [
      { rota: '/cadastros/equipe', rotulo: 'Equipe', icone: 'cadastros', permissao: 'USUARIO_GERENCIAR' },
      { rota: '/cadastros/academico', rotulo: 'Períodos e grupos', icone: 'cadastros', permissao: 'ACADEMICO_GERENCIAR' },
      { rota: '/cadastros/clinicas', rotulo: 'Clínicas', icone: 'cadastros', permissao: 'CLINICA_GERENCIAR' },
      { rota: '/cadastros/exames', rotulo: 'Exames', icone: 'cadastros', permissao: 'CLINICA_GERENCIAR' },
    ],
  },
  {
    grupo: 'Sistema',
    itens: [
      { rota: '/sistema/modelos-texto', rotulo: 'Modelos de texto', icone: 'sistema', permissao: 'MODELO_TEXTO_GERENCIAR' },
      { rota: '/sistema/configuracoes', rotulo: 'Configurações', icone: 'sistema', permissao: 'CONFIGURACAO_GERENCIAR' },
      { rota: '/sistema/permissoes', rotulo: 'Permissões', icone: 'sistema', permissao: 'PERMISSAO_GERENCIAR' },
    ],
  },
];

/** Lista plana (para a barra do celular e o "Mais"). */
export function itensPlanos(menu = MENU) {
  return menu.flatMap((item) => (item.grupo ? item.itens : [item]));
}
