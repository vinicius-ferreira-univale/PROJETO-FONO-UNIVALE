import {
  Alert, BarraFiltros, Card, CardBody, CardHeader, EmptyState, LoadingState,
} from '../../components/ui';
import { cn } from '../../lib/cn';
import { data } from '../../lib/format';
import { AtendimentosPorMes } from '../inicio/Indicadores';
import { agruparPor } from './agrupar';
import { useRelatorioComparativo } from './api';
import { comparacao, porMes, textoVariacao } from './bi';

// Para estes indicadores, subir é ruim (falta, cancelamento): a cor da variação inverte.
const SUBIR_E_RUIM = ['FALTOU', 'CANCELADO', 'REMARCADO'];

function CartaoIndicador({ linha }) {
  const v = linha.variacao;
  const bom = v === null || v === 0 ? null : (v > 0) !== SUBIR_E_RUIM.includes(linha.chave);
  return (
    <div className="rounded-xl border border-borda bg-superficie p-4 shadow-cartao">
      <p className="text-xs font-semibold uppercase tracking-wide text-texto-suave">{linha.rotulo}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums">{linha.pontos ? (linha.atual === null ? '—' : `${linha.atual}%`) : linha.atual}</p>
      <p className="mt-1 text-xs text-texto-suave">
        <span className={cn('font-semibold', bom === true && 'text-sucesso', bom === false && 'text-perigo')}>{textoVariacao(v, linha.pontos)}</span>
        {' '}vs anterior ({linha.pontos ? (linha.anterior === null ? '—' : `${linha.anterior}%`) : linha.anterior})
      </p>
    </div>
  );
}

/** Lista "top N" com barra proporcional (SVG; só Tailwind). */
function Ranking({ titulo, linhas }) {
  const maximo = Math.max(0, ...linhas.map((l) => l.total));
  return (
    <Card>
      <CardHeader titulo={titulo} />
      {linhas.length === 0 ? <EmptyState titulo="Nada no período" /> : (
        <ul className="divide-y divide-borda">
          {linhas.map((l) => {
            const largura = maximo ? Math.max(4, Math.round((l.total / maximo) * 100)) : 0;
            return (
              <li key={l.grupo} className="flex items-center gap-3 px-5 py-2.5">
                <span className="w-40 shrink-0 truncate text-sm font-medium sm:w-48">{l.grupo}</span>
                <svg viewBox="0 0 100 8" preserveAspectRatio="none" className="h-2 min-w-0 flex-1" aria-hidden="true">
                  <rect x="0" y="0" width="100" height="8" rx="4" className="fill-superficie-2" />
                  <rect x="0" y="0" width={largura} height="8" rx="4" className="fill-primaria" />
                </svg>
                <span className="w-24 shrink-0 text-right text-sm tabular-nums"><strong>{l.total}</strong> · {l.presenca === null ? '—' : `${l.presenca}%`}</span>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

/** BI (13.6): indicadores do período comparados ao período anterior de mesmo tamanho, série mensal e rankings. */
export function PainelPeriodoRelatorio({ periodo, periodoValido, filtroPeriodo }) {
  const consulta = useRelatorioComparativo(periodo, periodoValido);
  const d = consulta.data;
  return (
    <>
      <p className="mb-3 text-sm text-texto-suave">Visão geral do período, comparada com o período anterior de mesmo tamanho.</p>
      <BarraFiltros>{filtroPeriodo}</BarraFiltros>
      {!periodoValido && <Card><EmptyState titulo="Período inválido" descricao="A data final precisa ser igual ou depois da inicial." /></Card>}
      {periodoValido && consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo" titulo="Não foi possível carregar">{consulta.error.message}</Alert>}
      {periodoValido && d && (
        <div className="flex flex-col gap-4">
          <p className="text-xs text-texto-suave">Período anterior: {data(d.periodoAnterior.inicio)} a {data(d.periodoAnterior.fim)}.</p>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
            {comparacao(d.atual, d.anterior).map((l) => <CartaoIndicador key={l.chave} linha={l} />)}
          </div>
          <Card>
            <CardHeader titulo="Atendimentos por mês" descricao="Realizados, agendados e cancelados. Passe o mouse para ver os números." />
            <CardBody><AtendimentosPorMes meses={porMes(d.atual, periodo)} /></CardBody>
          </Card>
          <div className="grid gap-4 lg:grid-cols-2">
            <Ranking titulo="Clínicas com mais atendimentos (total · presença)" linhas={agruparPor(d.atual, 'clinica').slice(0, 6)} />
            <Ranking titulo="Professores com mais atendimentos (total · presença)" linhas={agruparPor(d.atual, 'professor').slice(0, 6)} />
          </div>
          <p className="text-xs text-texto-suave">Presença = realizados ÷ (realizados + faltas). Na presença, a variação é em pontos percentuais (p.p.).</p>
        </div>
      )}
    </>
  );
}
