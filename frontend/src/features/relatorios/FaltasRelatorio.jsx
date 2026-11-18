import { useState } from 'react';
import { Link } from 'react-router';
import {
  Alert, Badge, BarraFiltros, Card, Cartoes, EmptyState, LoadingState, Modal, Tabela, textoResumo, useVisaoLista,
} from '../../components/ui';
import { dataHora, plural } from '../../lib/format';
import { useFaltasDoPaciente, useRelatorioFaltas } from './api';

/** Selo das faltas não justificadas: alerta um antes do limite, perigo no limite (RN24). */
function SeloNaoJustificadas({ n, limite }) {
  const tom = n >= limite ? 'perigo' : n === limite - 1 ? 'alerta' : 'neutro';
  return <Badge tom={tom}>{n}</Badge>;
}

function DetalhePaciente({ paciente, periodo, onFechar }) {
  const consulta = useFaltasDoPaciente(paciente.id_paciente, periodo);
  return (
    <Modal aberto onFechar={onFechar} titulo={`Faltas — ${paciente.paciente}`}>
      {!periodoValido && <Card><EmptyState titulo="Período inválido" descricao="A data final precisa ser igual ou depois da inicial." /></Card>}
      {periodoValido && consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo">{consulta.error.message}</Alert>}
      {consulta.data && (
        <ul className="flex flex-col gap-2">
          {consulta.data.map((f) => (
            <li key={f.id_atendimento} className="rounded-lg border border-borda p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link to={`/atendimentos/${f.id_atendimento}`} className="font-medium text-primaria">{dataHora(f.data_hora_agendada)}</Link>
                <Badge tom={f.falta_justificada ? 'info' : 'perigo'}>{f.falta_justificada ? 'Justificada' : 'Não justificada'}</Badge>
              </div>
              {f.justificativa_situacao && <p className="mt-1 text-sm">{f.justificativa_situacao}</p>}
              {f.registrado_por && (
                <p className="mt-1 text-xs text-texto-suave">Registrada por {f.registrado_por} em {dataHora(f.data_hora_situacao)}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

/** RF45: faltas por paciente no período. Só exibe: desligar o paciente é decisão da clínica. */
export function FaltasRelatorio({ periodo, periodoValido, filtroPeriodo }) {
  const consulta = useRelatorioFaltas(periodo, periodoValido);
  const [busca, setBusca] = useState('');
  const [visao, setVisao] = useVisaoLista('relatorio-faltas');
  const [aberto, setAberto] = useState(null);
  const limite = consulta.data?.limite_faltas ?? 3;
  const termo = busca.trim().toLowerCase();
  const lista = (consulta.data?.pacientes || []).filter((p) => !termo
    || p.paciente.toLowerCase().includes(termo) || (p.cod_prontuario || '').toLowerCase().includes(termo));

  const colunas = [
    { titulo: 'Paciente', render: (p) => <span className="font-medium">{p.paciente}</span> },
    { titulo: 'Prontuário', render: (p) => p.cod_prontuario || '—' },
    { titulo: 'Atendimentos', direita: true, render: (p) => p.atendimentos },
    { titulo: 'Justificadas', direita: true, render: (p) => p.faltas_justificadas },
    { titulo: 'Não justificadas', direita: true, render: (p) => <SeloNaoJustificadas n={p.faltas_nao_justificadas} limite={limite} /> },
  ];
  const cartao = (p) => (
    <>
      <span className="flex items-start justify-between gap-2">
        <span className="font-medium">{p.paciente}</span>
        <SeloNaoJustificadas n={p.faltas_nao_justificadas} limite={limite} />
      </span>
      <span className="mt-1 block text-sm text-texto-suave">
        {plural(p.faltas_nao_justificadas, 'não justificada', 'não justificadas')} · {plural(p.faltas_justificadas, 'justificada')} · {plural(p.atendimentos, 'atendimento')}
      </span>
    </>
  );

  return (
    <>
      <BarraFiltros
        busca={busca}
        onBusca={setBusca}
        placeholder="Buscar paciente ou prontuário"
        temFiltro={Boolean(busca)}
        onLimpar={() => setBusca('')}
        resumo={periodoValido ? textoResumo(consulta.data ? lista.length : undefined, 'paciente com falta', 'pacientes com falta', consulta.isFetching) : undefined}
        visao={visao}
        onVisao={setVisao}
      >
        {filtroPeriodo}
      </BarraFiltros>
      <p className="mb-3 text-sm text-texto-suave">
        Limite interno: {limite} faltas não justificadas por semestre (exceções decididas pela clínica).
      </p>
      {consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo" titulo="Não foi possível carregar">{consulta.error.message}</Alert>}
      {periodoValido && consulta.isSuccess && lista.length === 0 && (
        <Card><EmptyState titulo={busca ? 'Nenhum paciente encontrado' : 'Nenhuma falta no período'} /></Card>
      )}
      {periodoValido && lista.length > 0 && (
        <>
          <div className={visao === 'lista' ? 'hidden lg:block' : 'hidden'}>
            <Tabela colunas={colunas} linhas={lista} chave="id_paciente" onLinha={setAberto} />
          </div>
          <div className={visao === 'lista' ? 'lg:hidden' : ''}>
            <Cartoes linhas={lista} chave="id_paciente" onLinha={setAberto} render={cartao} />
          </div>
        </>
      )}
      {aberto && <DetalhePaciente paciente={aberto} periodo={periodo} onFechar={() => setAberto(null)} />}
    </>
  );
}
