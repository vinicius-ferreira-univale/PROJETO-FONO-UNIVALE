import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';

export function usePeriodos() {
  return useQuery({ queryKey: ['academico', 'periodos'], queryFn: async () => (await api.get('/periodos-letivos')).data });
}

export function useGrupos() {
  return useQuery({ queryKey: ['academico', 'grupos'], queryFn: async () => (await api.get('/grupos')).data });
}

export function useMatriculas(idPeriodo) {
  return useQuery({
    queryKey: ['academico', 'matriculas', Number(idPeriodo)],
    queryFn: async () => (await api.get(`/periodos-letivos/${idPeriodo}/matriculas`)).data,
    enabled: Boolean(idPeriodo),
  });
}

/** Todas as gravações do acadêmico recarregam as listas do acadêmico. */
function useGravar(mutationFn) {
  const cliente = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => cliente.invalidateQueries({ queryKey: ['academico'] }) });
}

export const useSalvarPeriodo = () => useGravar(({ id, dados }) => (id ? api.put(`/periodos-letivos/${id}`, dados) : api.post('/periodos-letivos', dados)));
export const useSalvarGrupo = () => useGravar(({ id, dados }) => (id ? api.put(`/grupos/${id}`, dados) : api.post('/grupos', dados)));
/** Matricular ou trocar de grupo (a API decide: se já tem grupo ativo no período, é troca). */
export const useMatricular = () => useGravar(({ idPeriodo, dados }) => api.post(`/periodos-letivos/${idPeriodo}/matriculas`, dados));
export const useFinalizarMatricula = () => useGravar(({ id, situacao }) => api.put(`/matriculas/${id}/situacao`, { situacao }));
