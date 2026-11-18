import { useState } from 'react';
import {
  Alert, BarraFiltros, Card, CardHeader, EmptyState, LoadingState, VisaoRegistros, textoResumo, useVisaoLista,
} from '../../components/ui';
import { filtrarPorTexto } from '../../lib/busca';
import { AGRUPAMENTOS, agruparPor } from './agrupar';
import { useRelatorioAtendimentos } from './api';

/** Barra horizontal proporcional ao maior grupo (só visual; o número está ao lado). */
function Barra({ valor, maximo }) {
  const largura = maximo ? Math.max(4, Math.round((valor / maximo) * 100)) : 0;
  return (
    <span className="flex items-center gap-2">
      {/* SVG: largura proporcional sem estilo inline (HARNESS: só Tailwind). */}
      <svg viewBox="0 0 100 8" preserveAspectRatio="none" className="h-2 w-24 sm:w-32" aria-hidden="true">
        <rect x="0" y="0" width="100" height="8" rx="4" className="fill-superficie-2" />
        <rect x="0" y="0" width={largura} height="8" rx="4" className="fill-primaria" />
      </svg>
      <span className="tabular-nums font-semibold">{valor}</span>
    </span>
  );
}

const pct = (v) => (v === null ? '—' : `${v}%`);

/** Uma tabela agrupada (clínica, professor, dia ou horário). */
function TabelaGrupo({ titulo, tipo, lista, busca, visao }) {
  const def = AGRUPAMENTOS[tipo];
  const linhas = filtrarPorTexto(agruparPor(lista, tipo), busca, (l) => [l.grupo]);
  const maximo = Math.max(0, ...linhas.map((l) => l.total));
  const colunas = [
    { titulo: def.rotuloGrupo, render: (l) => <span className="font-medium capitalize">{l.grupo}</span> },
    { titulo: 'Total', render: (l) => <Barra valor={l.total} maximo={maximo} /> },
    { titulo: 'Realizados', direita: true, render: (l) => l.REALIZADO },
    { titulo: 'Faltas', direita: true, render: (l) => l.FALTOU },
    { titulo: 'Cancelados', direita: true, render: (l) => l.CANCELADO },
    { titulo: 'Remarcados', direita: true, render: (l) => l.REMARCADO },
    { titulo: 'Agendados', direita: true, render: (l) => l.AGENDADO },
    { titulo: 'Presença', direita: true, render: (l) => <span className="font-semibold tabular-nums">{pct(l.presenca)}</span> },
  ];
  return (
    <section className="mb-6">
      {titulo && <h2 className="mb-2 text-base font-semibold">{titulo}</h2>}
      {linhas.length === 0 ? <Card><EmptyState titulo="Nada no período" /></Card> : (
        <VisaoRegistros
          visao={visao}
          colunas={colunas}
          linhas={linhas}
          chave="grupo"
          render={(l) => (
            <>
              <span className="flex items-start justify-between gap-2"><span className="font-medium capitalize">{l.grupo}</span><Barra valor={l.total} maximo={maximo} /></span>
              <span className="mt-1 block text-sm text-texto-suave">
                {l.REALIZADO} realizados · {l.FALTOU} faltas · {l.CANCELADO} cancelados · presença {pct(l.presenca)}
              </span>
            </>
          )}
        />
      )}
      {def.nota && <p className="mt-2 text-xs text-texto-suave">{def.nota}</p>}
    </section>
  );
}

/**
 * Relatórios agrupados de atendimentos (13.2). `tipos`: um ou mais agrupamentos na mesma tela (ex.: ['dia', 'horario']).
 * Presença = realizados ÷ (realizados + faltas).
 */
export function AgrupadoRelatorio({ periodo, periodoValido, filtroPeriodo, tipos, chaveVisao, titulos = {} }) {
  const consulta = useRelatorioAtendimentos(periodo, periodoValido);
  const [busca, setBusca] = useState('');
  const [visao, setVisao] = useVisaoLista(chaveVisao);
  const lista = consulta.data || [];
  return (
    <>
      <BarraFiltros
        busca={busca}
        onBusca={setBusca}
        placeholder="Filtrar pelo nome do grupo"
        temFiltro={Boolean(busca)}
        onLimpar={() => setBusca('')}
        resumo={periodoValido ? textoResumo(consulta.data ? lista.length : undefined, 'atendimento no período', 'atendimentos no período', consulta.isFetching) : undefined}
        visao={visao}
        onVisao={setVisao}
      >
        {filtroPeriodo}
      </BarraFiltros>
      {!periodoValido && <Card><EmptyState titulo="Período inválido" descricao="A data final precisa ser igual ou depois da inicial." /></Card>}
      {periodoValido && consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo" titulo="Não foi possível carregar">{consulta.error.message}</Alert>}
      {periodoValido && consulta.data && (
        lista.length === 0
          ? <Card><EmptyState titulo="Nenhum atendimento no período" /></Card>
          : tipos.map((t) => <TabelaGrupo key={t} tipo={t} titulo={titulos[t]} lista={lista} busca={busca} visao={visao} />)
      )}
      {periodoValido && consulta.data && lista.length > 0 && (
        <Card className="mt-2"><CardHeader titulo="Como ler" descricao="Presença = realizados ÷ (realizados + faltas). Cancelados e remarcados não contam como falta." /></Card>
      )}
    </>
  );
}
