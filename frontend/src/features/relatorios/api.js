import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { somarDias } from '../../lib/datas';

/** Faltas por paciente no período: { limite_faltas, pacientes: [...] }. */
export function useRelatorioFaltas(periodo, ativo = true) {
  return useQuery({
    queryKey: ['relatorios', 'faltas', periodo],
    queryFn: async () => (await api.get('/relatorios/faltas', periodo)).data,
    placeholderData: keepPreviousData,
    enabled: ativo,
  });
}

/** As faltas de um paciente no período (detalhe). */
export function useFaltasDoPaciente(idPaciente, periodo) {
  return useQuery({
    queryKey: ['relatorios', 'faltas', idPaciente, periodo],
    queryFn: async () => (await api.get(`/relatorios/faltas/${idPaciente}`, periodo)).data,
    enabled: Boolean(idPaciente),
  });
}

/** Extensionistas no período: { alunos: [...], substituicoes: [...] }. */
export function useRelatorioExtensionistas(periodo, ativo = true) {
  return useQuery({
    queryKey: ['relatorios', 'extensionistas', periodo],
    queryFn: async () => (await api.get('/relatorios/extensionistas', periodo)).data,
    placeholderData: keepPreviousData,
    enabled: ativo,
  });
}

/** Atendimentos do período (13.1), até 400 dias: lista da agenda com filtro de situação. */
export function useRelatorioAtendimentos(periodo, ativo = true, situacao) {
  const filtros = { ...periodo, situacao: situacao || undefined };
  return useQuery({
    queryKey: ['relatorios', 'atendimentos', filtros],
    queryFn: async () => (await api.get('/relatorios/atendimentos', filtros)).data,
    placeholderData: keepPreviousData,
    enabled: ativo,
  });
}

/** Cancelamentos e remarcações com motivo (13.2). Abrir grava VIEW de cada atendimento (LGPD). */
export function useRelatorioCancelamentos(periodo, ativo = true) {
  return useQuery({
    queryKey: ['relatorios', 'cancelamentos', periodo],
    queryFn: async () => (await api.get('/relatorios/cancelamentos', periodo)).data,
    placeholderData: keepPreviousData,
    enabled: ativo,
  });
}

/** Pacientes (13.3): situação, aluno responsável, último/próximo atendimento, realizados no período. */
export function useRelatorioPacientes(periodo, ativo = true) {
  return useQuery({
    queryKey: ['relatorios', 'pacientes', periodo],
    queryFn: async () => (await api.get('/relatorios/pacientes', periodo)).data,
    placeholderData: keepPreviousData,
    enabled: ativo,
  });
}

/** Acadêmico (13.4): { alunos, matriculas }. */
export function useRelatorioAcademico(periodo, ativo = true) {
  return useQuery({
    queryKey: ['relatorios', 'academico', periodo],
    queryFn: async () => (await api.get('/relatorios/academico', periodo)).data,
    placeholderData: keepPreviousData,
    enabled: ativo,
  });
}

/** Documentos clínicos (13.5): { documentos, sem_evolucao }. Só autoria, situação e datas. */
export function useRelatorioDocumentos(periodo, ativo = true) {
  return useQuery({
    queryKey: ['relatorios', 'documentos', periodo],
    queryFn: async () => (await api.get('/relatorios/documentos', periodo)).data,
    placeholderData: keepPreviousData,
    enabled: ativo,
  });
}

/**
 * Painel do período (13.6): atendimentos do período e do período anterior de mesmo tamanho, numa consulta só
 * (a tela e a folha de impressão usam o mesmo resultado). → { atual, anterior, periodoAnterior }
 */
export function useRelatorioComparativo(periodo, ativo = true) {
  return useQuery({
    queryKey: ['relatorios', 'comparativo', periodo],
    queryFn: async () => {
      const dias = Math.round((Date.parse(periodo.fim) - Date.parse(periodo.inicio)) / 86_400_000);
      const fimAnterior = somarDias(periodo.inicio, -1);
      const periodoAnterior = { inicio: somarDias(fimAnterior, -dias), fim: fimAnterior };
      const [atual, anterior] = await Promise.all([
        api.get('/relatorios/atendimentos', periodo),
        api.get('/relatorios/atendimentos', periodoAnterior),
      ]);
      return { atual: atual.data, anterior: anterior.data, periodoAnterior };
    },
    placeholderData: keepPreviousData,
    enabled: ativo,
  });
}
