import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';

/** Pasta do Drive do atendimento: { pasta | null, escrita_habilitada }. */
export function usePastaAtendimento(idAtendimento, habilitado = true) {
  return useQuery({
    queryKey: ['midias', 'pasta', Number(idAtendimento)],
    queryFn: async () => (await api.get(`/atendimentos/${idAtendimento}/midias/pasta`)).data,
    enabled: Boolean(idAtendimento) && habilitado,
  });
}

/** Abrir a sessão de envio ({ nome_arquivo, tipo_mime, tamanho }) e confirmar no fim (+ drive_file_id). */
export function useEnvioMidia(idAtendimento) {
  const cliente = useQueryClient();
  const recarregarPasta = () => cliente.invalidateQueries({ queryKey: ['midias', 'pasta', Number(idAtendimento)] });
  const base = `/atendimentos/${idAtendimento}/midias/envios`;
  return {
    abrir: useMutation({ mutationFn: (dados) => api.post(base, dados), onSuccess: recarregarPasta }),
    confirmar: useMutation({ mutationFn: (dados) => api.post(`${base}/confirmar`, dados) }),
  };
}
