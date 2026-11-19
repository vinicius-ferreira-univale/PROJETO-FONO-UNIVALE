import { useState } from 'react';
import {
  Alert, BarraFiltros, Card, CardHeader, EmptyState, LoadingState, Select, Tabela,
} from '../../components/ui';
import { filtrarPorTexto } from '../../lib/busca';
import { SITUACAO_ATENDIMENTO, opcoes } from '../../lib/dominio';
import { DIAS_SEM_ATENDIMENTO } from './pacientes';

/** Texto de uma célula (para a busca): o valor da coluna como aparece na folha. */
const textoCelula = (c, l) => {
  const v = c.valor(l);
  return v === null || v === undefined ? '' : String(v);
};

/**
 * Prévia em tabela (o mesmo conteúdo da folha de impressão/PDF), montada pelo catálogo: resumo + seções.
 * A busca só filtra o que se vê na tela; a impressão sai com tudo do período e dos filtros.
 */
export function RelatorioTabela({ relatorio, periodo, periodoValido, filtroPeriodo, situacao, onSituacao, dias, onDias }) {
  const [busca, setBusca] = useState('');
  const temSituacao = relatorio.id === 'atendimentos';
  const temDias = relatorio.id === 'pacientes-sem-atendimento';
  return (
    <>
      <BarraFiltros
        busca={busca}
        onBusca={setBusca}
        placeholder="Buscar nas tabelas"
        temFiltro={Boolean(busca || (temSituacao && situacao))}
        onLimpar={() => { setBusca(''); if (temSituacao) onSituacao(''); }}
      >
        {temSituacao && (
          <Select aria-label="Situação" vazio="Todas as situações" value={situacao} onChange={(e) => onSituacao(e.target.value)} opcoes={opcoes(SITUACAO_ATENDIMENTO)} className="h-10 sm:w-44" />
        )}
        {temDias && (
          <Select aria-label="Sem atendimento há" value={String(dias)} onChange={(e) => onDias(Number(e.target.value))} opcoes={DIAS_SEM_ATENDIMENTO.map((d) => ({ valor: String(d), rotulo: `Há mais de ${d} dias` }))} className="h-10 sm:w-44" />
        )}
        {!relatorio.semPeriodo && filtroPeriodo}
      </BarraFiltros>
      {!periodoValido && !relatorio.semPeriodo
        ? <Card><EmptyState titulo="Período inválido" descricao="A data final precisa ser igual ou depois da inicial." /></Card>
        : <Conteudo key={relatorio.id} relatorio={relatorio} periodo={periodo} situacao={situacao} dias={dias} busca={busca} />}
    </>
  );
}

/** Separado para o hook do relatório (escolhido pelo catálogo) trocar junto com a chave do componente. */
function Conteudo({ relatorio, periodo, situacao, dias, busca }) {
  const consulta = relatorio.useDados(periodo, { situacao });
  if (consulta.isPending) return <LoadingState />;
  if (consulta.isError) return <Alert tom="perigo" titulo="Não foi possível carregar">{consulta.error.message}</Alert>;
  const ctx = { periodo, situacao, dias };
  const secoes = relatorio.secoes(consulta.data, ctx);
  return (
    <div className="flex flex-col gap-4">
      {relatorio.filtroTexto && <p className="text-sm text-texto-suave">{relatorio.filtroTexto(ctx)}</p>}
      <div className="flex flex-wrap gap-3">
        {relatorio.resumo(consulta.data, ctx).map((r) => (
          <div key={r.rotulo} className="min-w-[9rem] rounded-xl border border-borda bg-superficie px-4 py-2.5 shadow-cartao">
            <p className="text-xs font-semibold uppercase tracking-wide text-texto-suave">{r.rotulo}</p>
            <p className="text-xl font-bold tabular-nums">{r.valor}</p>
          </div>
        ))}
      </div>
      {secoes.map((s, i) => {
        const linhas = filtrarPorTexto(s.linhas, busca, (l) => s.colunas.map((c) => textoCelula(c, l)))
          .map((l, n) => ({ ...l, chave_linha: n }));
        return (
          // eslint-disable-next-line react/no-array-index-key
          <Card key={i}>
            {s.titulo && <CardHeader titulo={s.titulo} descricao={`${linhas.length} ${linhas.length === 1 ? 'linha' : 'linhas'}`} />}
            {linhas.length === 0 ? <EmptyState titulo={busca ? 'Nada encontrado com essa busca' : 'Nenhum registro no período'} /> : (
              <Tabela
                colunas={[
                  { titulo: '#', render: (l) => <span className="tabular-nums text-texto-suave">{l.chave_linha + 1}</span> },
                  ...s.colunas.map((c) => ({ titulo: c.titulo, direita: c.direita, render: (l) => textoCelula(c, l) || '—' })),
                ]}
                linhas={linhas}
                chave="chave_linha"
              />
            )}
          </Card>
        );
      })}
    </div>
  );
}
