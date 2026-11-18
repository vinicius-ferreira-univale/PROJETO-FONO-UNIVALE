import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';

// Dados de pacientes e responsáveis (TanStack Query). Telas usam só estes hooks.

export function usePacientes(filtros) {
  return useQuery({
    queryKey: ['pacientes', 'lista', filtros],
    queryFn: () => api.get('/pacientes', filtros), // { data, meta }
    placeholderData: keepPreviousData, // mantém a lista anterior enquanto busca a nova
  });
}

export function usePaciente(id) {
  return useQuery({
    queryKey: ['pacientes', 'ficha', Number(id)],
    queryFn: async () => (await api.get(`/pacientes/${id}`)).data,
    enabled: Boolean(id),
  });
}

function useAtualizarCache() {
  const cliente = useQueryClient();
  return () => cliente.invalidateQueries({ queryKey: ['pacientes'] });
}

export function useSalvarPaciente() {
  const atualizar = useAtualizarCache();
  return useMutation({
    mutationFn: ({ id, dados }) => (id ? api.put(`/pacientes/${id}`, dados) : api.post('/pacientes', dados)),
    onSuccess: atualizar,
  });
}

export function useResponsaveis(busca) {
  return useQuery({
    queryKey: ['responsaveis', 'lista', busca],
    queryFn: () => api.get('/responsaveis', { busca, porPagina: 10 }),
    enabled: Boolean(busca && busca.length >= 2),
    placeholderData: keepPreviousData,
  });
}

/** Liga responsável (existente ou novo), edita ou desfaz vínculo; a ficha recarrega. */
export function useVinculosResponsavel(idPaciente) {
  const cliente = useQueryClient();
  const aoTerminar = () => {
    cliente.invalidateQueries({ queryKey: ['pacientes', 'ficha', Number(idPaciente)] });
    cliente.invalidateQueries({ queryKey: ['responsaveis'] });
  };
  return {
    vincular: useMutation({ mutationFn: (dados) => api.post(`/pacientes/${idPaciente}/responsaveis`, dados), onSuccess: aoTerminar }),
    editar: useMutation({ mutationFn: ({ idVinculo, dados }) => api.put(`/pacientes/${idPaciente}/responsaveis/${idVinculo}`, dados), onSuccess: aoTerminar }),
    desfazer: useMutation({ mutationFn: (idVinculo) => api.delete(`/pacientes/${idPaciente}/responsaveis/${idVinculo}`), onSuccess: aoTerminar }),
  };
}

/** Alunos ativos para escolher (busca por nome ou RA). */
export function useAlunosOpcoes(busca, habilitado = true) {
  return useQuery({
    queryKey: ['alunos', 'opcoes', busca],
    queryFn: async () => (await api.get('/alunos/opcoes', { busca: busca || undefined })).data,
    enabled: habilitado,
    placeholderData: keepPreviousData,
  });
}

/** Define/troca o aluno responsável; a ficha e a lista recarregam. */
export function useTrocarAlunoResponsavel(idPaciente) {
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: (dados) => api.put(`/pacientes/${idPaciente}/aluno-responsavel`, dados),
    onSuccess: () => cliente.invalidateQueries({ queryKey: ['pacientes'] }),
  });
}

/** Mudar a situação do paciente: { situacao, motivo }. A ficha recarrega com o histórico. */
export function useMudarSituacao(idPaciente) {
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: (dados) => api.put(`/pacientes/${idPaciente}/situacao`, dados),
    onSuccess: () => cliente.invalidateQueries({ queryKey: ['pacientes'] }),
  });
}

/** Tela de Responsáveis (12.4): lista paginada { data, meta } com a quantidade de pacientes de cada um. */
export function useListaResponsaveis(filtros) {
  return useQuery({
    queryKey: ['responsaveis', 'tela', filtros],
    queryFn: () => api.get('/responsaveis', filtros),
    placeholderData: keepPreviousData,
  });
}

/** Ficha do responsável com os pacientes vinculados (abrir grava VIEW, LGPD). */
export function useResponsavel(id) {
  return useQuery({
    queryKey: ['responsaveis', 'ficha', Number(id)],
    queryFn: async () => (await api.get(`/responsaveis/${id}`)).data,
    enabled: Boolean(id),
  });
}

export function useSalvarResponsavel() {
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dados }) => (id ? api.put(`/responsaveis/${id}`, dados) : api.post('/responsaveis', dados)),
    onSuccess: () => {
      cliente.invalidateQueries({ queryKey: ['responsaveis'] });
      cliente.invalidateQueries({ queryKey: ['pacientes'] });
    },
  });
}
