import { useSearchParams } from 'react-router';
import { Abas, FiltroPeriodo, Page, PageHeader } from '../../components/ui';
import { ExtensionistasRelatorio } from './ExtensionistasRelatorio';
import { FaltasRelatorio } from './FaltasRelatorio';
import { semestreAtual } from './periodo';

const RELATORIOS = [
  { id: 'faltas', rotulo: 'Pacientes', icone: 'paciente' },
  { id: 'extensionistas', rotulo: 'Extensionistas', icone: 'aluno' },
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

  // O período vai para dentro do cartão de filtros de cada relatório, à direita da busca.
  const filtroPeriodo = <FiltroPeriodo inicio={periodo.inicio} fim={periodo.fim} onMudar={mudar} />;

  return (
    <Page>
      <PageHeader titulo="Relatórios" descricao="Acompanhamento da clínica no período escolhido." />
      <Abas abas={RELATORIOS} ativa={relatorio} onMudar={(id) => mudar('relatorio', id)} rotulo="Relatório" />
      {relatorio === 'faltas' && <FaltasRelatorio periodo={periodo} periodoValido={periodoValido} filtroPeriodo={filtroPeriodo} />}
      {relatorio === 'extensionistas' && <ExtensionistasRelatorio periodo={periodo} periodoValido={periodoValido} filtroPeriodo={filtroPeriodo} />}
    </Page>
  );
}
