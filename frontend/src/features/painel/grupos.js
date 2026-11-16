// Os quatro grupos do painel, com textos e a ordem de cada perfil (o que mais importa para ele vem primeiro).

export const GRUPOS = {
  aguardando_aprovacao: {
    titulo: { PROFESSOR: 'Aguardando sua aprovação', padrao: 'Enviados ao professor' },
    descricao: { PROFESSOR: 'Documentos enviados pelos alunos.', padrao: 'Aguardando a aprovação do professor.' },
    vazio: 'Nada aguardando aprovação.',
  },
  rascunhos: {
    titulo: { padrao: 'Rascunhos' },
    descricao: { padrao: 'Documentos começados e ainda não enviados.' },
    vazio: 'Nenhum rascunho em aberto.',
  },
  sem_evolucao: {
    titulo: { padrao: 'Atendimentos sem evolução' },
    descricao: { padrao: 'A evolução é obrigatória também em faltas e cancelamentos.' },
    vazio: 'Todos os atendimentos têm evolução.',
  },
  ptd_pendente: {
    titulo: { padrao: 'PTD a concluir' },
    descricao: { padrao: 'Atendimentos realizados sem PTD ou com PTD ainda sem resultado.' },
    vazio: 'Nenhum PTD pendente.',
  },
};

const ORDEM = {
  PROFESSOR: ['aguardando_aprovacao', 'sem_evolucao', 'ptd_pendente', 'rascunhos'],
  padrao: ['rascunhos', 'sem_evolucao', 'ptd_pendente', 'aguardando_aprovacao'],
};

export function ordemDoPerfil(perfil) {
  return ORDEM[perfil] || ORDEM.padrao;
}

export function textoDoPerfil(mapa, perfil) {
  return mapa[perfil] ?? mapa.padrao;
}

/** Onde abrir cada item: evolução e PTD ficam no atendimento; PTG na ficha; anamnese na própria página. */
export function linkDoItem(grupo, item) {
  if (grupo === 'sem_evolucao' || grupo === 'ptd_pendente') return `/atendimentos/${item.id_atendimento}`;
  if (item.documento === 'PTG') return `/pacientes/${item.id_paciente}`;
  if (item.documento === 'ANAMNESE') return `/anamneses/${item.id}`;
  return `/atendimentos/${item.id_atendimento}`;
}
