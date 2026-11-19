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

/** Configurações do sistema (tela do professor): chaves conhecidas com valor, quem alterou e quando. */
export function useConfiguracoes() {
  return useQuery({
    queryKey: ['configuracoes'],
    queryFn: async () => (await api.get('/configuracoes')).data,
  });
}

/** Configurações que qualquer usuário logado lê (ex.: { vivver_url }). */
export function useConfiguracoesPublicas(habilitado = true) {
  return useQuery({
    queryKey: ['configuracoes', 'publicas'],
    queryFn: async () => (await api.get('/configuracoes/publicas')).data,
    staleTime: 30 * 60_000,
    enabled: habilitado,
  });
}

/** Tela Técnico: testa as credenciais do Google lendo a pasta raiz (não grava nada no Drive). */
export function useTestarDrive() {
  return useMutation({ mutationFn: () => api.post('/configuracoes/drive/testar') });
}

export function useSalvarConfiguracao() {
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: ({ chave, valor }) => api.put(`/configuracoes/${chave}`, { valor }),
    onSuccess: () => cliente.invalidateQueries({ queryKey: ['configuracoes'] }),
  });
}

/** Cadastro de clínicas (todas, com quantos atendimentos usam cada uma). */
export function useClinicas() {
  return useQuery({
    queryKey: ['clinicas', 'cadastro'],
    queryFn: async () => (await api.get('/clinicas')).data,
  });
}

export function useSalvarClinica() {
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dados }) => (id ? api.put(`/clinicas/${id}`, dados) : api.post('/clinicas', dados)),
    // A lista da agenda ('clinicas','opcoes') também muda.
    onSuccess: () => cliente.invalidateQueries({ queryKey: ['clinicas'] }),
  });
}

/** Permissões por perfil (RF04): { perfis, permissoes, concessoes }. */
export function usePermissoesPerfis() {
  return useQuery({
    queryKey: ['permissoes-perfis'],
    queryFn: async () => (await api.get('/permissoes')).data,
  });
}

/** Concede (escopo TODOS/VINCULADOS) ou retira (escopo null) uma permissão de um perfil. */
export function useDefinirPermissao() {
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: ({ idPerfil, idPermissao, escopo }) => api.put(`/permissoes/${idPerfil}/${idPermissao}`, { escopo }),
    onSuccess: () => cliente.invalidateQueries({ queryKey: ['permissoes-perfis'] }),
  });
}

/** Exames (ADR-20, migração 003): { exames: [{ …, clinicas }], vinculos }. retry curto: sem a migração, a API responde 503. */
export function useExames(habilitado = true) {
  return useQuery({
    queryKey: ['exames'],
    queryFn: async () => (await api.get('/exames')).data,
    enabled: habilitado,
    retry: false,
  });
}

export function useSalvarExame() {
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dados }) => (id ? api.put(`/exames/${id}`, dados) : api.post('/exames', dados)),
    onSuccess: () => cliente.invalidateQueries({ queryKey: ['exames'] }),
  });
}

/** Quais exames a clínica oferece (substitui a lista). */
export function useDefinirExamesClinica() {
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: ({ idClinica, exames }) => api.put(`/clinicas/${idClinica}/exames`, { exames }),
    onSuccess: () => cliente.invalidateQueries({ queryKey: ['exames'] }),
  });
}
