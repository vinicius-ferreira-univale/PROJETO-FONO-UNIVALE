import { useLayoutEffect, useRef } from 'react';
import { useSearchParams } from 'react-router';
import { CabecalhoClinica, Folha } from '../../components/impressao/Impressao';
import { Alert, LoadingState } from '../../components/ui';
import { SITUACAO_ATENDIMENTO } from '../../lib/dominio';
import { agoraISO, data, dataHora } from '../../lib/format';
import { useSessao } from '../auth/sessao';
import { relatorioPorId } from './catalogo';
import { colunasVisiveis, lerColunas } from './colunas';
import { semestreAtual } from './periodo';

// Ajuste automático (13.13): se as colunas marcadas não cabem na largura da folha, a letra (e o espaço entre
// colunas) diminui um nível de cada vez até caber; no último nível, palavras longas quebram dentro da célula.
// A folha na tela tem a mesma largura útil do papel (190 mm em pé, 277 mm deitada), então o que cabe na prévia cabe
// na impressão. Classes escritas por inteiro para o Tailwind gerar.
const NIVEIS = [
  'text-[11px]',
  'text-[10px]',
  'text-[9px] [&_td]:pr-1.5 [&_th]:pr-1.5',
  'text-[8px] [&_td]:pr-1 [&_th]:pr-1',
  'text-[7px] [&_td]:pr-1 [&_th]:pr-1',
  'text-[6px] [&_td]:pr-0.5 [&_th]:pr-0.5',
  'text-[6px] [&_td]:pr-0.5 [&_th]:pr-0.5 [&_td]:[overflow-wrap:anywhere] [&_th]:[overflow-wrap:anywhere]',
];
const TODAS = [...new Set(NIVEIS.flatMap((n) => n.split(' ')))];

function useCaberNaLargura(dependencia) {
  const caixa = useRef(null);
  const tabela = useRef(null);
  useLayoutEffect(() => {
    const fora = caixa.current;
    const dentro = tabela.current;
    if (!fora || !dentro) return undefined;
    function ajustar() {
      dentro.classList.remove(...TODAS);
      for (const nivel of NIVEIS) {
        dentro.classList.remove(...TODAS);
        dentro.classList.add(...nivel.split(' '));
        if (dentro.scrollWidth <= fora.clientWidth + 1) break;
      }
    }
    ajustar();
    // Troca em pé/deitada (largura da folha muda) → mede de novo.
    const observador = new ResizeObserver(ajustar);
    observador.observe(fora);
    return () => observador.disconnect();
  }, [dependencia]);
  return { caixa, tabela };
}

/** Tabela da folha: cabeçalho repete em cada página impressa; linhas não se partem no meio; encolhe para caber. */
function TabelaFolha({ colunas, linhas }) {
  const { caixa, tabela } = useCaberNaLargura(`${colunas.map((c) => c.titulo).join('|')}#${linhas.length}`);
  if (!linhas.length) return <p className="py-2 italic">Nenhum registro no período.</p>;
  return (
    <div ref={caixa} className="w-full">
      <table ref={tabela} className="w-full border-collapse text-[11px]">
        <thead className="table-header-group">
          <tr className="border-b-2 border-tinta">
            <th className="py-1 pr-2 text-left font-bold">#</th>
            {colunas.map((c) => <th key={c.titulo} className={`py-1 pr-2 font-bold ${c.direita ? 'text-right' : 'text-left'}`}>{c.titulo}</th>)}
          </tr>
        </thead>
        <tbody>
          {linhas.map((l, i) => (
            // eslint-disable-next-line react/no-array-index-key
            <tr key={i} className="break-inside-avoid border-b border-tinta/30 even:bg-tinta/5">
              <td className="py-1 pr-2 tabular-nums">{i + 1}</td>
              {colunas.map((c) => <td key={c.titulo} className={`py-1 pr-2 ${c.direita ? 'text-right tabular-nums' : ''}`}>{c.valor(l)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Conteúdo depois de carregar (o hook do relatório é escolhido pela URL; a chave do componente muda junto). */
function Conteudo({ relatorio, periodo, situacao, dias, orientacao, colunas }) {
  const { usuario } = useSessao();
  const consulta = relatorio.useDados(periodo, { situacao });
  if (consulta.isPending) return <LoadingState />;
  if (consulta.isError) return <Alert tom="perigo" titulo="Não foi possível gerar o relatório">{consulta.error.message}</Alert>;
  const dados = consulta.data;
  const ctx = { periodo, situacao, dias };
  const filtros = relatorio.semPeriodo ? ['Todos os períodos letivos'] : [`Período: ${data(periodo.inicio)} a ${data(periodo.fim)}`];
  if (situacao) filtros.push(`Situação: ${SITUACAO_ATENDIMENTO[situacao]?.rotulo || situacao}`);
  if (relatorio.filtroTexto) filtros.push(relatorio.filtroTexto(ctx));

  return (
    <Folha orientacao={orientacao}>
      <CabecalhoClinica clinica univale subtitulo={relatorio.titulo} />
      <div className="mb-3 flex flex-wrap justify-between gap-x-6 gap-y-1 border-y border-tinta py-1.5">
        <span>{filtros.join(' · ')}</span>
        <span>Gerado por {usuario?.nome} em {dataHora(agoraISO())}</span>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {relatorio.resumo(dados, ctx).map((r) => (
          <div key={r.rotulo} className="min-w-[30mm] border border-tinta px-2 py-1">
            <p className="text-[10px] uppercase">{r.rotulo}</p>
            <p className="text-[16px] font-bold tabular-nums">{r.valor}</p>
          </div>
        ))}
      </div>
      {relatorio.secoes(dados, ctx).map((s, i) => (
        // eslint-disable-next-line react/no-array-index-key
        <section key={i} className="mb-4">
          {s.titulo && <h2 className="mb-1 text-[13px] font-bold uppercase">{s.titulo}</h2>}
          <TabelaFolha colunas={colunasVisiveis(s, i, lerColunas(colunas))} linhas={s.linhas} />
        </section>
      ))}
      <p className="mt-6 text-[10px]">Documento interno da Clínica-Escola de Fonoaudiologia — contém dados pessoais (LGPD): não compartilhar fora da clínica.</p>
    </Folha>
  );
}

/** /imprimir/relatorios?relatorio=…&inicio=…&fim=…&situacao=… — impressão e PDF ("Salvar como PDF" na janela de impressão). */
export default function RelatorioImpressao() {
  const [params] = useSearchParams();
  const padrao = semestreAtual();
  const relatorio = relatorioPorId(params.get('relatorio'));
  const periodo = { inicio: params.get('inicio') || padrao.inicio, fim: params.get('fim') || padrao.fim };
  // A orientação sugerida pelo catálogo; quem imprime troca na barra de cima (LayoutImpressao).
  const orientacao = relatorio.orientacao;
  return (
    <>
      <Conteudo key={relatorio.id} relatorio={relatorio} periodo={periodo} situacao={params.get('situacao') || ''} dias={Number(params.get('dias')) || 90} orientacao={orientacao} colunas={params.get('colunas') || ''} />
    </>
  );
}
