import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';

export function useAgenda(filtros) {
  return useQuery({
    queryKey: ['atendimentos', 'agenda', filtros],
    queryFn: async () => (await api.get('/atendimentos', filtros)).data,
    placeholderData: keepPreviousData,
  });
}

export function useAtendimento(id) {
  return useQuery({
    queryKey: ['atendimentos', 'detalhe', Number(id)],
    queryFn: async () => (await api.get(`/atendimentos/${id}`)).data,
    enabled: Boolean(id),
  });
}

export function useClinicasOpcoes() {
  return useQuery({
    queryKey: ['clinicas', 'opcoes'],
    queryFn: async () => (await api.get('/clinicas/opcoes')).data,
    staleTime: 10 * 60_000,
  });
}

/** Agendar, remarcar, cancelar e trocar clínicas; agenda e detalhe recarregam. */
export function useAcoesAtendimento() {
  const cliente = useQueryClient();
  const aoTerminar = () => cliente.invalidateQueries({ queryKey: ['atendimentos'] });
  return {
    agendar: useMutation({ mutationFn: (dados) => api.post('/atendimentos', dados), onSuccess: aoTerminar }),
    remarcar: useMutation({ mutationFn: ({ id, dados }) => api.put(`/atendimentos/${id}/remarcar`, dados), onSuccess: aoTerminar }),
    cancelar: useMutation({ mutationFn: ({ id, dados }) => api.put(`/atendimentos/${id}/cancelar`, dados), onSuccess: aoTerminar }),
    trocarClinicas: useMutation({ mutationFn: ({ id, clinicas }) => api.put(`/atendimentos/${id}/clinicas`, { clinicas }), onSuccess: aoTerminar }),
  };
}
