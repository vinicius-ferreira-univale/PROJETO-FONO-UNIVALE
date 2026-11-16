import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';

/** { ptd | null, equipe, data_avaliacao_ptg, resultado_liberado } do atendimento. */
export function usePtd(idAtendimento) {
  return useQuery({
    queryKey: ['ptd', Number(idAtendimento)],
    queryFn: async () => (await api.get(`/atendimentos/${idAtendimento}/ptd`)).data,
    enabled: Boolean(idAtendimento),
  });
}

export function useSalvarPtd(idAtendimento) {
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: (dados) => api.put(`/atendimentos/${idAtendimento}/ptd`, dados),
    onSuccess: () => cliente.invalidateQueries({ queryKey: ['ptd', Number(idAtendimento)] }),
  });
}
