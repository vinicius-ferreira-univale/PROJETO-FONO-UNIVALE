import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';

/** { aguardando_aprovacao, rascunhos, ptd_pendente, sem_evolucao } — cada um { total, itens }. Já vem no escopo do usuário. */
export function usePendencias(habilitado = true) {
  return useQuery({
    queryKey: ['painel', 'pendencias'],
    queryFn: async () => (await api.get('/painel/pendencias')).data,
    enabled: habilitado,
    staleTime: 60_000,
  });
}
