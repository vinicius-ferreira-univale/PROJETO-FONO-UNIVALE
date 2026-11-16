import { QueryClient } from '@tanstack/react-query';

// Cache dos dados do servidor (TanStack Query). Configuração única.
export const clienteConsultas = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000, // 30 s: volta para a tela sem buscar de novo à toa
      refetchOnWindowFocus: false,
      // Repetir só falhas de rede/servidor; erro de regra (4xx) não muda tentando de novo.
      retry: (tentativas, erro) => (erro?.status === 0 || erro?.status >= 500) && tentativas < 2,
    },
    mutations: {
      retry: false,
    },
  },
});
