import { useSearchParams } from 'react-router';
import { cn } from '../../lib/cn';
import { CabecalhoClinica, Folha } from '../../components/impressao/Impressao';
import { Alert, LoadingState } from '../../components/ui';
import { SITUACAO_ATENDIMENTO } from '../../lib/dominio';
import { agoraISO, data, dataHora } from '../../lib/format';
import { useSessao } from '../auth/sessao';
import { relatorioPorId } from './catalogo';
import { colunasVisiveis, lerColunas } from './colunas';
import { semestreAtual } from './periodo';

/** Tabela da folha: cabeçalho repete em cada página impressa; linhas não se partem no meio. */
function TabelaFolha({ colunas, linhas }) {
  if (!linhas.length) return <p className="py-2 italic">Nenhum registro no período.</p>;
  return (
    <table className="w-full border-collapse text-[11px]">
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
/** Escolha de retrato/paisagem antes de imprimir (a janela de impressão segue a folha escolhida). */
function EscolherOrientacao({ orientacao, onMudar }) {
  const botao = (valor, texto) => (
    <button
      type="button"
      role="radio"
      aria-checked={orientacao === valor}
      onClick={() => onMudar(valor)}
      className={cn(
        'rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors',
        orientacao === valor ? 'bg-primaria text-primaria-texto shadow-cartao' : 'text-texto-suave hover:text-primaria',
      )}
    >
      {texto}
    </button>
  );
  return (
    <div className="mx-auto mb-4 flex w-fit flex-wrap items-center gap-2 print:hidden">
      <span className="text-sm text-texto-suave">Folha:</span>
      <div className="inline-flex gap-1 rounded-xl border border-borda bg-superficie p-1" role="radiogroup" aria-label="Orientação da folha">
        {botao('retrato', 'Em pé (retrato)')}
        {botao('paisagem', 'Deitada (paisagem)')}
      </div>
    </div>
  );
}

export default function RelatorioImpressao() {
  const [params, setParams] = useSearchParams();
  const padrao = semestreAtual();
  const relatorio = relatorioPorId(params.get('relatorio'));
  const periodo = { inicio: params.get('inicio') || padrao.inicio, fim: params.get('fim') || padrao.fim };
  const orientacao = params.get('orientacao') === 'retrato' || params.get('orientacao') === 'paisagem' ? params.get('orientacao') : relatorio.orientacao;
  function mudarOrientacao(valor) {
    const novos = new URLSearchParams(params);
    novos.set('orientacao', valor);
    setParams(novos, { replace: true });
  }
  return (
    <>
      <EscolherOrientacao orientacao={orientacao} onMudar={mudarOrientacao} />
      <Conteudo key={relatorio.id} relatorio={relatorio} periodo={periodo} situacao={params.get('situacao') || ''} dias={Number(params.get('dias')) || 90} orientacao={orientacao} colunas={params.get('colunas') || ''} />
    </>
  );
}
