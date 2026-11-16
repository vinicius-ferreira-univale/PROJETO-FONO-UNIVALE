import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';

export function usePtg(idPaciente, habilitado = true) {
  return useQuery({
    queryKey: ['ptg', Number(idPaciente)],
    queryFn: async () => (await api.get(`/pacientes/${idPaciente}/ptg`)).data,
    enabled: Boolean(idPaciente) && habilitado,
  });
}

export function useSalvarPtg(idPaciente) {
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: (dados) => api.put(`/pacientes/${idPaciente}/ptg`, dados),
    onSuccess: () => cliente.invalidateQueries({ queryKey: ['ptg', Number(idPaciente)] }),
  });
}
