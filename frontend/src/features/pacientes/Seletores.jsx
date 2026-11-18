// Janelas de escolha (ADR-27, 12.15b): lista completa + filtro; clicar escolhe e fecha. Usadas em várias telas.
import { useState } from 'react';
import { SeletorRegistros } from '../../components/ui';
import { idade, prontuario, texto } from '../../lib/format';
import { useAtrasado } from '../../lib/useAtrasado';
import { useProfessoresOpcoes } from '../agenda/api';
import { useAlunosOpcoes, usePacientes } from './api';

/** Pacientes ativos (até 100 por vez, filtro por nome, prontuário ou CPF). */
export function EscolherPaciente({ onEscolher, onFechar }) {
  const [busca, setBusca] = useState('');
  const termo = useAtrasado(busca.trim());
  const consulta = usePacientes({ busca: termo || undefined, situacao: 'ATIVO', porPagina: 100 });
  const total = consulta.data?.meta?.total;
  return (
    <SeletorRegistros
      titulo="Escolher paciente"
      descricao="Pacientes ativos. Clique no paciente para escolhê-lo."
      busca={busca}
      onBusca={setBusca}
      placeholder="Filtrar por nome, prontuário ou CPF…"
      itens={consulta.data?.data || []}
      carregando={consulta.isFetching}
      erro={consulta.isError ? consulta.error.message : null}
      chave="id_paciente"
      principal={(p) => p.nome_completo}
      detalhe={(p) => `Pront. ${prontuario(p.cod_prontuario)}${p.data_nascimento ? ` · ${idade(p.data_nascimento)}` : ''}${p.aluno_responsavel ? ` · ${p.aluno_responsavel}` : ''}`}
      vazio={termo ? 'Nenhum paciente ativo com esse nome.' : 'Nenhum paciente ativo.'}
      aviso={total > 100 ? `Mostrando 100 de ${total}. Digite parte do nome para achar os outros.` : undefined}
      onEscolher={onEscolher}
      onFechar={onFechar}
    />
  );
}

/** Alunos ativos (filtro por nome ou RA). `bloqueado(a)` marca quem não pode ser escolhido (ex.: o atual). */
export function EscolherAluno({ onEscolher, onFechar, bloqueado, rotuloBloqueado = 'Já escolhido', titulo = 'Escolher aluno' }) {
  const [busca, setBusca] = useState('');
  const termo = useAtrasado(busca.trim());
  const alunos = useAlunosOpcoes(termo);
  const itens = alunos.data || [];
  return (
    <SeletorRegistros
      titulo={titulo}
      descricao="Alunos ativos. Clique no aluno para escolhê-lo."
      busca={busca}
      onBusca={setBusca}
      placeholder="Filtrar por nome ou RA…"
      itens={itens}
      carregando={alunos.isFetching}
      erro={alunos.isError ? alunos.error.message : null}
      chave="id_aluno"
      principal={(a) => a.nome_completo}
      detalhe={(a) => `RA ${a.ra}`}
      jaEscolhido={bloqueado}
      rotuloJaEscolhido={rotuloBloqueado}
      vazio="Nenhum aluno ativo encontrado."
      aviso={itens.length >= 20 ? 'Mostrando os 20 primeiros. Digite parte do nome ou o RA para achar os outros.' : undefined}
      onEscolher={onEscolher}
      onFechar={onFechar}
    />
  );
}

/** Professores ativos (filtro por nome ou CRFa). */
export function EscolherProfessor({ onEscolher, onFechar, bloqueado, rotuloBloqueado = 'Já escolhido' }) {
  const [busca, setBusca] = useState('');
  const termo = useAtrasado(busca.trim());
  const consulta = useProfessoresOpcoes(termo);
  const itens = consulta.data || [];
  return (
    <SeletorRegistros
      titulo="Escolher professor"
      descricao="Professores ativos. Clique no professor para escolhê-lo."
      busca={busca}
      onBusca={setBusca}
      placeholder="Filtrar por nome ou CRFa…"
      itens={itens}
      carregando={consulta.isFetching}
      erro={consulta.isError ? consulta.error.message : null}
      chave="id_professor"
      principal={(p) => p.nome_completo}
      detalhe={(p) => texto(p.registro_crfa)}
      jaEscolhido={bloqueado}
      rotuloJaEscolhido={rotuloBloqueado}
      vazio="Nenhum professor ativo encontrado."
      aviso={itens.length >= 20 ? 'Mostrando os 20 primeiros. Digite parte do nome para achar os outros.' : undefined}
      onEscolher={onEscolher}
      onFechar={onFechar}
    />
  );
}
