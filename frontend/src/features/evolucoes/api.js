import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';

/** { evolucao | null, versoes, equipe } do atendimento. */
export function useEvolucao(idAtendimento) {
  return useQuery({
    queryKey: ['evolucao', Number(idAtendimento)],
    queryFn: async () => (await api.get(`/atendimentos/${idAtendimento}/evolucao`)).data,
    enabled: Boolean(idAtendimento),
  });
}

/** Folha de evolução do paciente (impressão): { paciente, evolucoes, participantes, nao_aprovadas }. */
export function useFolhaEvolucao(idPaciente) {
  return useQuery({
    queryKey: ['evolucao', 'folha', Number(idPaciente)],
    queryFn: async () => (await api.get(`/pacientes/${idPaciente}/evolucoes/folha`)).data,
    enabled: Boolean(idPaciente),
  });
}

/** Salvar rascunho, enviar ou aprovar: { texto, acao, autores? }. */
export function useSalvarEvolucao(idAtendimento) {
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: (dados) => api.put(`/atendimentos/${idAtendimento}/evolucao`, dados),
    onSuccess: () => {
      cliente.invalidateQueries({ queryKey: ['evolucao', Number(idAtendimento)] });
      cliente.invalidateQueries({ queryKey: ['atendimentos'] });
    },
  });
}
