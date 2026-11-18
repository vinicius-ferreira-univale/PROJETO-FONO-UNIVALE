import { Link } from 'react-router';
import { Alert, Card, CardHeader, Icone, LoadingState } from '../../components/ui';
import { cn } from '../../lib/cn';
import { SITUACAO_ATENDIMENTO } from '../../lib/dominio';
import { mesAno } from '../../lib/format';
import { useIndicadores } from '../painel/api';

// Dashboard da coordenação/secretaria (12.6). Gráficos em SVG puro (sem biblioteca, sem estilo em linha):
// uma série por gráfico, valores na dica ao passar o mouse e em texto, e cor da situação sempre junto do nome.

const PREENCHIMENTO = { sucesso: 'fill-sucesso', info: 'fill-info', perigo: 'fill-perigo', alerta: 'fill-alerta', neutro: 'fill-texto-suave' };
const MES_CURTO = (mes) => new Date(Date.UTC(Number(mes.slice(0, 4)), Number(mes.slice(5, 7)) - 1, 15))
  .toLocaleDateString('pt-BR', { month: 'short', timeZone: 'UTC' }).replace('.', '');

function Numero({ icone, rotulo, valor, para, detalhe }) {
  const conteudo = (
    <>
      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primaria-suave text-primaria">
        <Icone nome={icone} />
      </span>
      <span className="min-w-0">
        <span className="block text-xs font-semibold uppercase tracking-wide text-texto-suave">{rotulo}</span>
        <span className="block text-2xl font-semibold tabular-nums leading-tight">{valor}</span>
        {detalhe && <span className="block truncate text-xs text-texto-suave">{detalhe}</span>}
      </span>
    </>
  );
  const estilo = 'flex items-center gap-3 rounded-2xl border border-borda/80 bg-superficie p-4 shadow-cartao transition-all';
  return para
    ? <Link to={para} className={cn(estilo, 'hover:-translate-y-0.5 hover:border-primaria/40 hover:shadow-elevado')}>{conteudo}</Link>
    : <div className={estilo}>{conteudo}</div>;
}

/** Atendimentos realizados por mês: colunas finas, uma série; o mês atual em destaque e com o valor escrito. */
function RealizadosPorMes({ meses }) {
  const L = 560;
  const A = 200;
  const base = A - 28;
  const topo = 16;
  const maximo = Math.max(1, ...meses.map((m) => m.REALIZADO));
  const passo = L / meses.length;
  const largura = Math.min(44, passo * 0.5);
  const y = (v) => base - ((base - topo) * v) / maximo;
  const linhas = [0, 0.5, 1].map((f) => Math.round(maximo * f));
  return (
    <figure>
      <svg viewBox={`0 0 ${L} ${A}`} className="h-56 w-full" role="img" aria-label="Atendimentos realizados nos últimos seis meses">
        {linhas.map((v) => (
          <g key={v}>
            <line x1="0" x2={L} y1={y(v)} y2={y(v)} className="stroke-borda" strokeWidth="1" strokeDasharray={v ? '3 4' : undefined} />
            <text x="2" y={y(v) - 4} className="fill-texto-suave text-[11px]">{v}</text>
          </g>
        ))}
        {meses.map((m, i) => {
          const x = i * passo + (passo - largura) / 2;
          const atual = i === meses.length - 1;
          const h = Math.max(base - y(m.REALIZADO), m.REALIZADO ? 2 : 0);
          return (
            <g key={m.mes} className="group">
              <title>{`${mesAno(m.mes)}: ${m.REALIZADO} realizados · ${m.AGENDADO} agendados · ${m.FALTOU} faltas · ${m.CANCELADO} cancelados`}</title>
              {/* Área de toque maior que a barra */}
              <rect x={i * passo} y={topo} width={passo} height={base - topo} className="fill-transparent" />
              <rect x={x} y={base - h} width={largura} height={h} rx="4" className={cn(atual ? 'fill-primaria' : 'fill-primaria/45', 'transition-opacity group-hover:opacity-80')} />
              {atual && <text x={x + largura / 2} y={base - h - 6} textAnchor="middle" className="fill-texto text-[12px] font-semibold">{m.REALIZADO}</text>}
              <text x={i * passo + passo / 2} y={A - 8} textAnchor="middle" className={cn('text-[12px] capitalize', atual ? 'fill-texto font-semibold' : 'fill-texto-suave')}>{MES_CURTO(m.mes)}</text>
            </g>
          );
        })}
      </svg>
      <figcaption className="sr-only">
        {meses.map((m) => `${mesAno(m.mes)}: ${m.REALIZADO} realizados`).join('; ')}
      </figcaption>
    </figure>
  );
}

/** Situação dos atendimentos do mês: barras horizontais com nome e número (cor nunca sozinha). */
function SituacaoDoMes({ mes }) {
  const itens = Object.entries(SITUACAO_ATENDIMENTO).map(([chave, info]) => ({ chave, ...info, valor: mes[chave] || 0 }));
  const total = itens.reduce((s, i) => s + i.valor, 0);
  const maximo = Math.max(1, ...itens.map((i) => i.valor));
  return (
    <ul className="flex flex-col gap-3">
      {itens.map((i) => (
        <li key={i.chave}>
          <div className="mb-1 flex items-center justify-between text-sm">
            <span>{i.rotulo}</span>
            <span className="font-semibold tabular-nums">{i.valor}</span>
          </div>
          <svg viewBox="0 0 100 6" preserveAspectRatio="none" className="h-2 w-full" aria-hidden="true">
            <rect x="0" y="0" width="100" height="6" rx="3" className="fill-superficie-2" />
            {i.valor > 0 && <rect x="0" y="0" width={Math.max(2, (100 * i.valor) / maximo)} height="6" rx="3" className={PREENCHIMENTO[i.tom]} />}
          </svg>
        </li>
      ))}
      <li className="border-t border-borda pt-2 text-sm text-texto-suave">Total no mês: <span className="font-semibold text-texto tabular-nums">{total}</span></li>
    </ul>
  );
}

/** Bloco do dashboard para quem vê relatórios (coordenação e secretaria). */
export function Indicadores() {
  const consulta = useIndicadores();
  if (consulta.isPending) return <LoadingState />;
  if (consulta.isError) return <Alert tom="perigo" titulo="Indicadores indisponíveis">{consulta.error.message}</Alert>;
  const { totais, meses, mes_atual: mes } = consulta.data;
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Numero icone="paciente" rotulo="Pacientes ativos" valor={totais.pacientes} para="/pacientes" />
        <Numero icone="aluno" rotulo="Alunos ativos" valor={totais.alunos} para="/cadastros/equipe?tipo=ALUNO" />
        <Numero icone="professor" rotulo="Professores" valor={totais.professores} para="/cadastros/equipe?tipo=PROFESSOR" />
        <Numero icone="matriculas" rotulo="Matrículas ativas" valor={totais.matriculas} para="/cadastros/academico?aba=matriculas" />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Numero icone="agenda" rotulo="Agendados no mês" valor={mes.AGENDADO} para="/agenda?visao=mes" detalhe="Próximos atendimentos" />
        <Numero icone="documentos" rotulo="Realizados no mês" valor={mes.REALIZADO} detalhe={mesAno(mes.mes)} />
        <Numero icone="notificacoes" rotulo="Faltas e remarcações" valor={mes.FALTOU + mes.REMARCADO} para="/relatorios" detalhe={`${mes.FALTOU} faltas · ${mes.REMARCADO} remarcados`} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader titulo="Atendimentos realizados por mês" descricao="Últimos seis meses. Passe o mouse para ver o detalhe." />
          <div className="px-5 py-4"><RealizadosPorMes meses={meses} /></div>
        </Card>
        <Card>
          <CardHeader titulo="Situação dos atendimentos" descricao={`Em ${mesAno(mes.mes)}`} />
          <div className="px-5 py-4"><SituacaoDoMes mes={mes} /></div>
        </Card>
      </div>
    </div>
  );
}
