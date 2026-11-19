import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';

export function useAgenda(filtros) {
  return useQuery({
    queryKey: ['atendimentos', 'agenda', filtros],
    queryFn: async () => (await api.get('/atendimentos', filtros)).data,
    placeholderData: keepPreviousData,
    enabled: Boolean(filtros), // null = não buscar (ex.: janela do WhatsApp já com a consulta)
  });
}

export function useAtendimento(id) {
  return useQuery({
    queryKey: ['atendimentos', 'detalhe', Number(id)],
    queryFn: async () => (await api.get(`/atendimentos/${id}`)).data,
    enabled: Boolean(id),
  });
}

export function useClinicasOpcoes() {
  return useQuery({
    queryKey: ['clinicas', 'opcoes'],
    queryFn: async () => (await api.get('/clinicas/opcoes')).data,
    staleTime: 10 * 60_000,
  });
}

/** Agendar, remarcar, cancelar e trocar clínicas; agenda e detalhe recarregam. */
export function useAcoesAtendimento() {
  const cliente = useQueryClient();
  const aoTerminar = () => cliente.invalidateQueries({ queryKey: ['atendimentos'] });
  return {
    agendar: useMutation({ mutationFn: (dados) => api.post('/atendimentos', dados), onSuccess: aoTerminar }),
    remarcar: useMutation({ mutationFn: ({ id, dados }) => api.put(`/atendimentos/${id}/remarcar`, dados), onSuccess: aoTerminar }),
    cancelar: useMutation({ mutationFn: ({ id, dados }) => api.put(`/atendimentos/${id}/cancelar`, dados), onSuccess: aoTerminar }),
    trocarClinicas: useMutation({ mutationFn: ({ id, clinicas }) => api.put(`/atendimentos/${id}/clinicas`, { clinicas }), onSuccess: aoTerminar }),
  };
}

/** RN24: faltas não justificadas do paciente no semestre da data: { nao_justificadas, limite }. */
export function useFaltasPaciente(idPaciente, dataReferencia) {
  return useQuery({
    queryKey: ['atendimentos', 'faltas', Number(idPaciente), dataReferencia],
    queryFn: async () => (await api.get('/atendimentos/faltas', { id_paciente: idPaciente, data: dataReferencia })).data,
    enabled: Boolean(idPaciente),
  });
}

/** Professores ativos para escolher o responsável (busca por nome ou CRFa). */
export function useProfessoresOpcoes(busca, habilitado = true) {
  return useQuery({
    queryKey: ['professores', 'opcoes', busca],
    queryFn: async () => (await api.get('/alunos/professores-opcoes', { busca: busca || undefined })).data,
    enabled: habilitado,
    placeholderData: keepPreviousData,
  });
}

/** Equipe, realização e falta (etapa 6.3). A evolução também recarrega: os autores vêm da equipe. */
export function useAcoesEquipe(idAtendimento) {
  const cliente = useQueryClient();
  const aoTerminar = () => {
    cliente.invalidateQueries({ queryKey: ['atendimentos'] });
    cliente.invalidateQueries({ queryKey: ['evolucao', Number(idAtendimento)] });
  };
  const base = `/atendimentos/${idAtendimento}`;
  return {
    incluir: useMutation({ mutationFn: (dados) => api.post(`${base}/equipe`, dados), onSuccess: aoTerminar }),
    alterar: useMutation({ mutationFn: ({ idParticipante, dados }) => api.put(`${base}/equipe/${idParticipante}`, dados), onSuccess: aoTerminar }),
    remover: useMutation({ mutationFn: (idParticipante) => api.delete(`${base}/equipe/${idParticipante}`), onSuccess: aoTerminar }),
    realizar: useMutation({ mutationFn: (dados) => api.put(`${base}/realizar`, dados), onSuccess: aoTerminar }),
    registrarFalta: useMutation({ mutationFn: (dados) => api.put(`${base}/falta`, dados), onSuccess: aoTerminar }),
  };
}
