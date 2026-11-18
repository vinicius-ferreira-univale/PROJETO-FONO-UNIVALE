import { useState } from 'react';
import { Link } from 'react-router';
import { Alert, Badge, Card, CardHeader, EmptyState, Icone, LoadingState } from '../../components/ui';
import { cn } from '../../lib/cn';
import { somarDias } from '../../lib/datas';
import { SITUACAO_ATENDIMENTO } from '../../lib/dominio';
import { data, hojeISO, hora, mesAno, nomeCurto } from '../../lib/format';
import { useAgenda } from '../agenda/api';
import { useIndicadores } from '../painel/api';

// Dashboard no padrão do protótipo aprovado (12.11): cartões com ícone colorido, barras agrupadas por mês e rosca da
// situação. SVG puro + tokens do tema (sem biblioteca de gráficos; "somente Tailwind"). Cor sempre com o nome ao lado.

const ICONE_COR = {
  info: 'bg-info-suave text-info',
  destaque: 'bg-destaque-suave text-destaque',
  sucesso: 'bg-sucesso-suave text-sucesso',
  alerta: 'bg-alerta-suave text-alerta',
};
const PREENCHER = { sucesso: 'fill-sucesso', info: 'fill-info', perigo: 'fill-perigo', alerta: 'fill-alerta', destaque: 'fill-destaque' };
const CONTORNO = { sucesso: 'stroke-sucesso', info: 'stroke-info', perigo: 'stroke-perigo', alerta: 'stroke-alerta', destaque: 'stroke-destaque' };
const PONTO = { sucesso: 'bg-sucesso', info: 'bg-info', perigo: 'bg-perigo', alerta: 'bg-alerta', destaque: 'bg-destaque' };
// Séries do gráfico de barras (as mesmas do protótipo).
const SERIES = [
  { chave: 'REALIZADO', rotulo: 'Realizados', tom: 'sucesso' },
  { chave: 'AGENDADO', rotulo: 'Agendados', tom: 'info' },
  { chave: 'CANCELADO', rotulo: 'Cancelados', tom: 'perigo' },
];
const MES_CURTO = (mes) => {
  const t = new Date(Date.UTC(Number(mes.slice(0, 4)), Number(mes.slice(5, 7)) - 1, 15))
    .toLocaleDateString('pt-BR', { month: 'short', timeZone: 'UTC' }).replace('.', '');
  return t.charAt(0).toUpperCase() + t.slice(1);
};

export function Numero({ icone, tom = 'info', rotulo, valor, para, detalhe }) {
  const conteudo = (
    <>
      <span className={cn('inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', ICONE_COR[tom])}>
        <Icone nome={icone} />
      </span>
      <span className="min-w-0">
        <span className="block text-xs font-semibold uppercase tracking-wide text-texto-suave">{rotulo}</span>
        <span className="block text-2xl font-bold tabular-nums leading-tight">{valor}</span>
        {detalhe && <span className="block truncate text-xs text-texto-suave">{detalhe}</span>}
      </span>
    </>
  );
  const estilo = 'flex items-start gap-4 rounded-xl border border-borda bg-superficie p-5 shadow-cartao transition-shadow';
  return para
    ? <Link to={para} className={cn(estilo, 'hover:shadow-elevado')}>{conteudo}</Link>
    : <div className={estilo}>{conteudo}</div>;
}

/** Barras agrupadas por mês (Realizados, Agendados, Cancelados). Passar o mouse: faixa cinza + dica do mês. */
export function AtendimentosPorMes({ meses }) {
  const [foco, setFoco] = useState(null);
  const L = 640;
  const A = 260;
  const esq = 30;
  const base = A - 26;
  const topo = 12;
  const maximo = Math.max(4, ...meses.flatMap((m) => SERIES.map((s) => m[s.chave])));
  const teto = Math.ceil(maximo / 4) * 4; // eixo em 4 partes iguais (0, 6, 12, 18, 24 no protótipo)
  const passo = (L - esq) / meses.length;
  const barra = Math.min(34, (passo * 0.72) / SERIES.length);
  const y = (v) => base - ((base - topo) * v) / teto;

  return (
    <svg viewBox={`0 0 ${L} ${A}`} className="h-64 w-full" role="img" aria-label="Atendimentos por mês: realizados, agendados e cancelados" onMouseLeave={() => setFoco(null)}>
      {[0, 1, 2, 3, 4].map((k) => {
        const v = (teto / 4) * k;
        return (
          <g key={k}>
            <line x1={esq} x2={L} y1={y(v)} y2={y(v)} className="stroke-borda" strokeWidth="1" strokeDasharray={k ? '3 3' : undefined} />
            <text x={esq - 8} y={y(v) + 4} textAnchor="end" className="fill-texto-suave text-[11px]">{v}</text>
          </g>
        );
      })}
      {meses.map((m, i) => {
        const x0 = esq + i * passo;
        const inicio = x0 + (passo - barra * SERIES.length - 4 * (SERIES.length - 1)) / 2;
        return (
          <g key={m.mes} onMouseEnter={() => setFoco(i)}>
            {foco === i && <rect x={x0 + 4} y={topo} width={passo - 8} height={base - topo} className="fill-texto-suave/20" />}
            <rect x={x0} y={topo} width={passo} height={base - topo} className="fill-transparent" />
            {SERIES.map((s, k) => {
              const h = Math.max(base - y(m[s.chave]), m[s.chave] ? 2 : 0);
              return <rect key={s.chave} x={inicio + k * (barra + 4)} y={base - h} width={barra} height={h} rx="3" className={PREENCHER[s.tom]} />;
            })}
            <text x={x0 + passo / 2} y={A - 6} textAnchor="middle" className="fill-texto-suave text-[12px]">{MES_CURTO(m.mes)}</text>
          </g>
        );
      })}
      {foco !== null && (() => {
        const m = meses[foco];
        const largura = 150;
        const altura = 28 + SERIES.length * 22;
        const xa = esq + foco * passo + passo * 0.75;
        const x = Math.min(Math.max(xa, esq), L - largura - 2);
        return (
          <g pointerEvents="none">
            <rect x={x} y={topo + 6} width={largura} height={altura} rx="6" className="fill-superficie stroke-borda" strokeWidth="1" />
            <text x={x + 12} y={topo + 26} className="fill-texto text-[12px] font-semibold">{mesAno(m.mes)}</text>
            {SERIES.map((s, k) => (
              <text key={s.chave} x={x + 12} y={topo + 50 + k * 22} className={cn('text-[12px]', PREENCHER[s.tom])}>{`${s.rotulo} : ${m[s.chave]}`}</text>
            ))}
          </g>
        );
      })()}
    </svg>
  );
}

/** Rosca da situação dos atendimentos do mês, com legenda e números (cor nunca sozinha). */
function SituacaoRosca({ mes }) {
  const itens = Object.entries(SITUACAO_ATENDIMENTO).map(([chave, info]) => ({ chave, ...info, valor: mes[chave] || 0 }));
  const total = itens.reduce((s, i) => s + i.valor, 0);
  const r = 60;
  const circ = 2 * Math.PI * r;
  const lacuna = total && itens.filter((i) => i.valor).length > 1 ? 3 : 0; // espaço entre as fatias
  let acumulado = 0;
  return (
    <div className="flex flex-col gap-4">
      <svg viewBox="0 0 180 180" className="mx-auto h-44 w-44 -rotate-90" role="img" aria-label={`Situação dos atendimentos: ${itens.map((i) => `${i.rotulo} ${i.valor}`).join(', ')}`}>
        <circle cx="90" cy="90" r={r} fill="none" strokeWidth="26" className="stroke-superficie-2" />
        {total > 0 && itens.filter((i) => i.valor).map((i) => {
          const tamanho = (circ * i.valor) / total;
          const el = (
            <circle
              key={i.chave}
              cx="90"
              cy="90"
              r={r}
              fill="none"
              strokeWidth="26"
              strokeDasharray={`${Math.max(tamanho - lacuna, 0.5)} ${circ}`}
              strokeDashoffset={-acumulado}
              className={CONTORNO[i.tom]}
            >
              <title>{`${i.rotulo}: ${i.valor}`}</title>
            </circle>
          );
          acumulado += tamanho;
          return el;
        })}
      </svg>
      <ul className="flex flex-col gap-1.5 text-sm">
        {itens.map((i) => (
          <li key={i.chave} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-texto-suave"><span className={cn('h-2.5 w-2.5 rounded-full', PONTO[i.tom])} />{i.rotulo}</span>
            <span className="font-semibold tabular-nums">{i.valor}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Próximos atendimentos agendados (7 dias). */
function ProximosAtendimentos() {
  const hoje = hojeISO();
  const agenda = useAgenda({ inicio: hoje, fim: somarDias(hoje, 7), situacao: 'AGENDADO' });
  const lista = (agenda.data || []).slice(0, 6);
  return (
    <Card>
      <CardHeader titulo="Próximos atendimentos" acoes={<Link to="/agenda?visao=lista" className="text-sm font-medium text-texto-suave hover:text-texto">Ver todos</Link>} />
      {agenda.isPending && <LoadingState />}
      {agenda.isError && <Alert tom="perigo" className="m-4">{agenda.error.message}</Alert>}
      {agenda.isSuccess && lista.length === 0 && <EmptyState titulo="Nenhum atendimento nos próximos 7 dias." className="py-6" />}
      {lista.length > 0 && (
        <ul className="divide-y divide-borda">
          {lista.map((a) => (
            <li key={a.id_atendimento}>
              <Link to={`/atendimentos/${a.id_atendimento}`} className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-superficie-2">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-info-suave text-info"><Icone nome="paciente" className="h-4 w-4" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{a.paciente}</span>
                  <span className="block truncate text-xs text-texto-suave">{a.professor_responsavel ? nomeCurto(a.professor_responsavel) : (a.clinicas || 'Sem clínica')}</span>
                </span>
                <span className="shrink-0 text-right text-xs tabular-nums">
                  <span className="block font-medium">{data(a.data_hora_agendada)}</span>
                  <span className="block text-texto-suave">{hora(a.data_hora_agendada)}</span>
                </span>
                <Badge tom={SITUACAO_ATENDIMENTO[a.situacao]?.tom}>{SITUACAO_ATENDIMENTO[a.situacao]?.rotulo}</Badge>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/** Bloco do dashboard para quem vê relatórios (coordenação e secretaria). */
export function Indicadores() {
  const consulta = useIndicadores();
  if (consulta.isPending) return <LoadingState />;
  if (consulta.isError) return <Alert tom="perigo" titulo="Indicadores indisponíveis">{consulta.error.message}</Alert>;
  const { totais, meses, mes_atual: mes } = consulta.data;
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Numero icone="aluno" tom="info" rotulo="Alunos ativos" valor={totais.alunos} para="/cadastros/equipe?tipo=ALUNO" />
        <Numero icone="professor" tom="destaque" rotulo="Professores" valor={totais.professores} para="/cadastros/equipe?tipo=PROFESSOR" />
        <Numero icone="paciente" tom="sucesso" rotulo="Pacientes" valor={totais.pacientes} para="/pacientes" />
        <Numero icone="matriculas" tom="sucesso" rotulo="Matrículas ativas" valor={totais.matriculas} para="/cadastros/academico?aba=matriculas" />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Numero icone="agenda" tom="info" rotulo="Agendados" valor={mes.AGENDADO} para="/agenda?visao=lista" detalhe="Próximos atendimentos" />
        <Numero icone="documentos" tom="sucesso" rotulo="Realizados" valor={mes.REALIZADO} detalhe="Este mês" />
        <Numero icone="notificacoes" tom="alerta" rotulo="Pendências" valor={mes.FALTOU + mes.REMARCADO} para="/relatorios" detalhe="Faltou / Remarcado" />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader titulo="Atendimentos por mês" />
          <div className="px-5 py-4">
            <AtendimentosPorMes meses={meses} />
            <ul className="mt-2 flex flex-wrap justify-center gap-4 text-xs text-texto-suave">
              {SERIES.map((s) => <li key={s.chave} className="flex items-center gap-1.5"><span className={cn('h-2.5 w-2.5 rounded-sm', PONTO[s.tom])} />{s.rotulo}</li>)}
            </ul>
          </div>
        </Card>
        <Card>
          <CardHeader titulo="Situação dos atendimentos" descricao={mesAno(mes.mes)} />
          <div className="px-5 py-4"><SituacaoRosca mes={mes} /></div>
        </Card>
      </div>
      <ProximosAtendimentos />
    </div>
  );
}
