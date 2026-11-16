import { useSearchParams } from 'react-router';
import { Card, EmptyState, Field, Input, Page, PageHeader } from '../../components/ui';
import { cn } from '../../lib/cn';
import { FaltasRelatorio } from './FaltasRelatorio';
import { semestreAtual } from './periodo';

const RELATORIOS = [
  { id: 'faltas', rotulo: 'Faltas' },
  { id: 'extensionistas', rotulo: 'Extensionistas' },
];

/** Relatórios da coordenação; relatório e período ficam na URL (/relatorios?relatorio=faltas&inicio=…&fim=…). */
export default function RelatoriosPage() {
  const [params, setParams] = useSearchParams();
  const padrao = semestreAtual();
  const relatorio = params.get('relatorio') || 'faltas';
  const periodo = { inicio: params.get('inicio') || padrao.inicio, fim: params.get('fim') || padrao.fim };
  const periodoValido = Boolean(periodo.inicio && periodo.fim && periodo.inicio <= periodo.fim);

  function mudar(chave, valor) {
    const novos = new URLSearchParams(params);
    if (valor) novos.set(chave, valor);
    else novos.delete(chave);
    setParams(novos, { replace: true });
  }

  return (
    <Page>
      <PageHeader titulo="Relatórios" descricao="Acompanhamento da clínica no período escolhido." />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <div role="tablist" className="inline-flex self-start rounded-lg bg-superficie-2 p-0.5">
          {RELATORIOS.map((r) => (
            <button
              key={r.id}
              type="button"
              role="tab"
              aria-selected={relatorio === r.id}
              onClick={() => mudar('relatorio', r.id)}
              className={cn('h-9 rounded-md px-4 text-sm', relatorio === r.id ? 'bg-superficie text-texto shadow-sm' : 'text-texto-suave hover:text-texto')}
            >
              {r.rotulo}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:w-80">
          <Field rotulo="De"><Input type="date" value={periodo.inicio} onChange={(e) => mudar('inicio', e.target.value)} /></Field>
          <Field rotulo="Até"><Input type="date" value={periodo.fim} onChange={(e) => mudar('fim', e.target.value)} /></Field>
        </div>
      </div>
      {!periodoValido && <Card><EmptyState titulo="Período inválido" descricao="A data final precisa ser igual ou depois da inicial." /></Card>}
      {periodoValido && relatorio === 'faltas' && <FaltasRelatorio periodo={periodo} />}
      {periodoValido && relatorio === 'extensionistas' && (
        <Card><EmptyState titulo="Em construção" descricao="O relatório de extensionistas entra na etapa 8.11." /></Card>
      )}
    </Page>
  );
}
