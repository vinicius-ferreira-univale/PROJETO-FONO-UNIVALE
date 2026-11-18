import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';

export function useAnamnesesDoPaciente(idPaciente, habilitado = true) {
  return useQuery({
    queryKey: ['anamneses', 'paciente', Number(idPaciente)],
    queryFn: async () => (await api.get(`/pacientes/${idPaciente}/anamneses`)).data,
    enabled: Boolean(idPaciente) && habilitado,
  });
}

export function useAnamnese(id) {
  return useQuery({
    queryKey: ['anamneses', 'detalhe', Number(id)],
    queryFn: async () => (await api.get(`/anamneses/${id}`)).data,
    enabled: Boolean(id),
  });
}

/** Criar (idPaciente) ou alterar (id) uma anamnese. */
export function useSalvarAnamnese() {
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: ({ id, idPaciente, dados }) => (id ? api.put(`/anamneses/${id}`, dados) : api.post(`/pacientes/${idPaciente}/anamneses`, dados)),
    onSuccess: () => cliente.invalidateQueries({ queryKey: ['anamneses'] }),
  });
}

/** Inativar (12.15): anamnese salva nunca é apagada; fica INATIVO com motivo. */
export function useInativarAnamnese() {
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: ({ id, motivo }) => api.post(`/anamneses/${id}/inativar`, { motivo }),
    onSuccess: () => cliente.invalidateQueries({ queryKey: ['anamneses'] }),
  });
}
