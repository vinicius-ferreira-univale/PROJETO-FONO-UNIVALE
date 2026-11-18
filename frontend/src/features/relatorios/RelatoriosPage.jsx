import { useNavigate, useSearchParams } from 'react-router';
import { Abas, Button, FiltroPeriodo, Icone, Page, PageHeader } from '../../components/ui';
import { AtendimentosRelatorio } from './AtendimentosRelatorio';
import { RELATORIOS } from './catalogo';
import { ExtensionistasRelatorio } from './ExtensionistasRelatorio';
import { FaltasRelatorio } from './FaltasRelatorio';
import { semestreAtual } from './periodo';

/** Relatórios da coordenação; relatório, período e situação ficam na URL (/relatorios?relatorio=faltas&inicio=…&fim=…). */
export default function RelatoriosPage() {
  const [params, setParams] = useSearchParams();
  const navegar = useNavigate();
  const padrao = semestreAtual();
  const relatorio = params.get('relatorio') || 'atendimentos';
  const periodo = { inicio: params.get('inicio') || padrao.inicio, fim: params.get('fim') || padrao.fim };
  const periodoValido = Boolean(periodo.inicio && periodo.fim && periodo.inicio <= periodo.fim);
  const situacao = params.get('situacao') || '';

  function mudar(chave, valor) {
    const novos = new URLSearchParams(params);
    if (valor) novos.set(chave, valor);
    else novos.delete(chave);
    if (chave === 'relatorio') novos.delete('situacao');
    setParams(novos, { replace: true });
  }

  // Impressão/PDF: a mesma folha para todos os relatórios, com o período e os filtros da tela.
  function imprimir() {
    const p = new URLSearchParams({ relatorio, inicio: periodo.inicio, fim: periodo.fim });
    if (situacao) p.set('situacao', situacao);
    navegar(`/imprimir/relatorios?${p}`);
  }

  const filtroPeriodo = <FiltroPeriodo inicio={periodo.inicio} fim={periodo.fim} onMudar={mudar} />;
  const comum = { periodo, periodoValido, filtroPeriodo };

  return (
    <Page>
      <PageHeader
        titulo="Relatórios"
        descricao="Acompanhamento da clínica no período escolhido."
        acoes={<Button variante="secundaria" onClick={imprimir} disabled={!periodoValido}><Icone nome="documentos" /> Imprimir / PDF</Button>}
      />
      <Abas abas={RELATORIOS} ativa={relatorio} onMudar={(id) => mudar('relatorio', id)} rotulo="Relatório" />
      {relatorio === 'atendimentos' && <AtendimentosRelatorio {...comum} situacao={situacao} onSituacao={(v) => mudar('situacao', v)} />}
      {relatorio === 'faltas' && <FaltasRelatorio {...comum} />}
      {relatorio === 'extensionistas' && <ExtensionistasRelatorio {...comum} />}
    </Page>
  );
}
