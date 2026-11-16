import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';

/** Quadro de avisos paginado: { data: [...], meta }. */
export function useNotificacoes(filtros) {
  return useQuery({
    queryKey: ['notificacoes', 'lista', filtros],
    queryFn: () => api.get('/notificacoes', filtros),
    placeholderData: keepPreviousData,
  });
}

/** Quantos avisos novos: confere a cada minuto e quando a janela volta ao foco (sem push). */
export function useNovasNotificacoes() {
  return useQuery({
    queryKey: ['notificacoes', 'novas'],
    queryFn: async () => (await api.get('/notificacoes/novas')).data.novas,
    refetchInterval: 60_000,
    staleTime: 30_000,
  });
}

export function useMarcarLida() {
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: (id) => (id ? api.put(`/notificacoes/${id}/lida`) : api.put('/notificacoes/lidas')),
    onSuccess: () => cliente.invalidateQueries({ queryKey: ['notificacoes'] }),
  });
}

/** Aviso manual: { mensagem, perfil | null }. */
export function usePublicarAviso() {
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: (dados) => api.post('/notificacoes', dados),
    onSuccess: () => cliente.invalidateQueries({ queryKey: ['notificacoes'] }),
  });
}
