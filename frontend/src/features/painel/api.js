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

/** Dashboard (12.6): { totais, meses: [{ mes, REALIZADO, AGENDADO, … }], mes_atual }. Coordenação/secretaria (RELATORIO_VER). */
export function useIndicadores(habilitado = true) {
  return useQuery({
    queryKey: ['painel', 'indicadores'],
    queryFn: async () => (await api.get('/painel/indicadores')).data,
    enabled: habilitado,
    staleTime: 5 * 60_000,
  });
}
