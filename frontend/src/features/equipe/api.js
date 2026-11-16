import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';

// Na URL da API o tipo vai no plural.
export const PLURAL = { PROFESSOR: 'professores', ALUNO: 'alunos', FUNCIONARIO: 'funcionarios' };

/** Lista paginada: { data, meta }. */
export function useEquipe(filtros) {
  return useQuery({
    queryKey: ['equipe', 'lista', filtros],
    queryFn: () => api.get('/equipe', filtros),
    placeholderData: keepPreviousData,
  });
}

export function useMembro(tipo, id) {
  return useQuery({
    queryKey: ['equipe', 'membro', tipo, Number(id)],
    queryFn: async () => (await api.get(`/equipe/${PLURAL[tipo]}/${id}`)).data,
    enabled: Boolean(tipo && id),
  });
}

function useGravar(mutationFn) {
  const cliente = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => cliente.invalidateQueries({ queryKey: ['equipe'] }) });
}

export const useSalvarMembro = () => useGravar(({ tipo, id, dados }) => (
  id ? api.put(`/equipe/${PLURAL[tipo]}/${id}`, dados) : api.post('/equipe', { ...dados, tipo })
));
export const useSituacaoMembro = () => useGravar(({ tipo, id, situacao }) => api.put(`/equipe/${PLURAL[tipo]}/${id}/situacao`, { situacao }));
export const useRedefinirSenha = () => useGravar(({ tipo, id, senha }) => api.put(`/equipe/${PLURAL[tipo]}/${id}/senha`, { senha }));
