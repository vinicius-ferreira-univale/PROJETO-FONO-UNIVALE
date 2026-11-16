import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';

/** Modelos de texto. todos=true inclui inativos (tela de gerenciar); sem isso, só os botões ativos. */
export function useModelosTexto(todos = false, habilitado = true) {
  return useQuery({
    queryKey: ['modelos-texto', todos],
    queryFn: async () => (await api.get('/modelos-texto', todos ? { todos: 1 } : undefined)).data,
    staleTime: 5 * 60_000,
    enabled: habilitado,
  });
}

export function useSalvarModeloTexto() {
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dados }) => (id ? api.put(`/modelos-texto/${id}`, dados) : api.post('/modelos-texto', dados)),
    onSuccess: () => cliente.invalidateQueries({ queryKey: ['modelos-texto'] }),
  });
}
