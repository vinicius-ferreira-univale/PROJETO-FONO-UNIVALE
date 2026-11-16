import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';

/** Estado da API e do banco (GET /api/health). O 503 (banco fora) também traz os dados. */
export function useSaudeApi() {
  return useQuery({
    queryKey: ['saude'],
    queryFn: async () => {
      try {
        return (await api.get('/health')).data;
      } catch (erro) {
        if (erro.status === 503) return { status: 'degradado', banco: 'indisponivel' };
        throw erro;
      }
    },
    retry: false,
  });
}
