import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { AcoesLinha, Alert, Badge, Button, Card, Icone, LoadingState, Page, PageHeader, Select, Tabela } from '../../components/ui';
import { cn } from '../../lib/cn';
import { diasEntre, fimDeSemana, fimMes, inicioMes, inicioSemana, somarDias, somarMeses } from '../../lib/datas';
import { SITUACAO_ATENDIMENTO, opcoes } from '../../lib/dominio';
import { data, dataHora, diaSemana, hojeISO, hora, mesAno, nomeCurto, prontuario } from '../../lib/format';
import { useSessao } from '../auth/sessao';
import { useAgenda, useClinicasOpcoes } from './api';
import { AgendarForm } from './AgendarForm';

const VISOES = [
  { id: 'dia', rotulo: 'Dia' },
  { id: 'semana', rotulo: 'Semana' },
  { id: 'mes', rotulo: 'Mês' },
  { id: 'lista', rotulo: 'Lista' },
];
const DIAS_SEMANA = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

// Cor do cartão do calendário pela situação (mesmos tons do Badge).
const COR_SITUACAO = {
  info: 'border-info/30 bg-info-suave text-info',
  sucesso: 'border-sucesso/30 bg-sucesso-suave text-sucesso',
  perigo: 'border-perigo/30 bg-perigo-suave text-perigo',
  alerta: 'border-alerta/30 bg-alerta-suave text-alerta',
  neutro: 'border-borda bg-superficie-2 text-texto-suave',
  destaque: 'border-destaque/30 bg-destaque-suave text-destaque',
};

function ItemAtendimento({ a, onAbrir }) {
  const situacao = SITUACAO_ATENDIMENTO[a.situacao];
  return (
    <button
      type="button"
      onClick={() => onAbrir(a)}
      className={cn(
        'flex w-full items-start gap-3 rounded-xl border border-borda/80 bg-superficie px-3 py-2.5 text-left shadow-cartao transition-colors hover:border-primaria/40',
        ['CANCELADO', 'REMARCADO'].includes(a.situacao) && 'opacity-70',
      )}
    >
      <span className="w-12 shrink-0 pt-0.5 font-semibold tabular-nums">{hora(a.data_hora_agendada)}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{a.paciente}</span>
        <span className="block truncate text-sm text-texto-suave">
          {a.clinicas || 'Sem clínica'}{a.professor_responsavel && ` · ${nomeCurto(a.professor_responsavel)}`}
        </span>
      </span>
      <Badge tom={situacao?.tom}>{situacao?.rotulo ?? a.situacao}</Badge>
    </button>
  );
}

/** Cartãozinho do calendário do mês: hora, primeiro nome e clínica, na cor da situação. */
function ChipMes({ a, onAbrir }) {
  const s = SITUACAO_ATENDIMENTO[a.situacao];
  return (
    <button
      type="button"
      onClick={() => onAbrir(a)}
      title={`${hora(a.data_hora_agendada)} · ${a.paciente} · ${s?.rotulo}`}
      className={cn('w-full rounded-lg border px-2 py-1 text-left text-xs transition-opacity hover:opacity-80', COR_SITUACAO[s?.tom || 'neutro'])}
    >
      <span className="flex items-center justify-between gap-1">
        <span className="font-semibold tabular-nums">{hora(a.data_hora_agendada)}</span>
        <span className="truncate text-[11px] font-semibold uppercase">{s?.rotulo}</span>
      </span>
      <span className="block truncate font-medium text-texto">{a.paciente.split(' ')[0]}</span>
      {a.clinicas && <span className="block truncate text-[11px] opacity-80">{a.clinicas}</span>}
    </button>
  );
}

/** Calendário do mês (computador): grade Seg–Dom; "+" agenda naquele dia; "+N" abre o dia. */
function CalendarioMes({ dias, mes, porDia, hoje, podeAgendar, onAgendar, onAbrir, onVerDia }) {
  return (
    <div className="hidden overflow-hidden rounded-2xl border border-borda/80 bg-superficie shadow-cartao md:block">
      <div className="grid grid-cols-7 border-b border-borda bg-superficie-2/70 text-xs font-semibold uppercase tracking-wide text-texto-suave">
        {DIAS_SEMANA.map((d) => <div key={d} className="px-3 py-2">{d}</div>)}
      </div>
      <div className="grid grid-cols-7">
        {dias.map((d) => {
          const lista = porDia[d] || [];
          const foraDoMes = d.slice(0, 7) !== mes;
          return (
            <div
              key={d}
              className={cn(
                'group min-h-32 border-b border-r border-borda/70 p-1.5 [&:nth-child(7n)]:border-r-0',
                foraDoMes && 'bg-superficie-2/40',
                fimDeSemana(d) && !foraDoMes && 'bg-superficie-2/25',
              )}
            >
              <div className="mb-1 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onVerDia(d)}
                  className={cn(
                    'inline-flex h-7 min-w-7 items-center justify-center rounded-full px-1.5 text-sm tabular-nums hover:bg-superficie-2',
                    d === hoje ? 'bg-primaria font-semibold text-primaria-texto hover:bg-primaria-forte' : foraDoMes ? 'text-texto-suave/60' : 'font-medium',
                  )}
                  title={`Ver ${diaSemana(d)}, ${data(d)}`}
                >
                  {Number(d.slice(8))}
                </button>
                {podeAgendar && (
                  <button
                    type="button"
                    onClick={() => onAgendar(d)}
                    aria-label={`Agendar em ${data(d)}`}
                    title="Agendar neste dia"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-texto-suave opacity-0 transition-opacity hover:bg-primaria-suave hover:text-primaria focus:opacity-100 group-hover:opacity-100"
                  >
                    <Icone nome="adicionar" className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="flex flex-col gap-1">
                {lista.slice(0, 3).map((a) => <ChipMes key={a.id_atendimento} a={a} onAbrir={onAbrir} />)}
                {lista.length > 3 && (
                  <button type="button" onClick={() => onVerDia(d)} className="rounded-md px-1 text-left text-xs font-medium text-primaria hover:underline">
                    + {lista.length - 3} mais
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function AgendaPage() {
  const navegar = useNavigate();
  const { pode } = useSessao();
  const [params, setParams] = useSearchParams();
  const hoje = hojeISO();
  const dataRef = params.get('data') || hoje;
  const visao = VISOES.some((v) => v.id === params.get('visao')) ? params.get('visao') : 'semana';
  const idClinica = params.get('clinica') || '';
  const situacao = params.get('situacao') || '';
  // ?novo=1 (botão "Novo atendimento" do dashboard) já abre o formulário com a data de hoje.
  const [agendandoEm, setAgendandoEm] = useState(() => (params.get('novo') ? (params.get('data') || hojeISO()) : null));

  // Período buscado: o mês ocupa uma grade de 6 semanas (dentro do limite de 62 dias da API).
  const mensal = visao === 'mes' || visao === 'lista';
  let inicio;
  let fim;
  if (visao === 'dia') { inicio = dataRef; fim = dataRef; }
  else if (visao === 'semana') { inicio = inicioSemana(dataRef); fim = somarDias(inicio, 6); }
  else if (visao === 'mes') { inicio = inicioSemana(inicioMes(dataRef)); fim = somarDias(inicio, 41); }
  else { inicio = inicioMes(dataRef); fim = fimMes(dataRef); }
  const agenda = useAgenda({ inicio, fim, id_clinica: idClinica || undefined, situacao: situacao || undefined });
  const clinicas = useClinicasOpcoes();

  function mudar(novos) {
    const p = new URLSearchParams(params);
    for (const [chave, valor] of Object.entries(novos)) {
      if (valor) p.set(chave, valor); else p.delete(chave);
    }
    setParams(p, { replace: true });
  }
  function navegarPeriodo(direcao) {
    if (mensal) mudar({ data: somarMeses(dataRef, direcao) });
    else mudar({ data: somarDias(dataRef, direcao * (visao === 'dia' ? 1 : 7)) });
  }

  const porDia = {};
  for (const a of agenda.data || []) (porDia[a.data_hora_agendada.slice(0, 10)] ||= []).push(a);
  // Semana: dias úteis sempre aparecem; sábado/domingo só se houver atendimento.
  const diasLista = diasEntre(inicio, fim).filter((d) => visao === 'dia' || !fimDeSemana(d) || porDia[d]);
  const titulo = visao === 'dia' ? `${diaSemana(inicio)}, ${data(inicio)}` : mensal ? mesAno(dataRef) : `${data(inicio)} a ${data(fim)}`;
  const abrir = (a) => navegar(`/atendimentos/${a.id_atendimento}`);
  const podeAgendar = pode('ATENDIMENTO_AGENDAR');

  const colunasLista = [
    { titulo: 'Data/hora', render: (a) => <span className="tabular-nums">{dataHora(a.data_hora_agendada)}</span>, className: 'w-44' },
    { titulo: 'Paciente', render: (a) => (<><span className="block font-medium">{a.paciente}</span><span className="text-xs text-texto-suave">Pront. {prontuario(a.cod_prontuario)}</span></>) },
    { titulo: 'Professor', render: (a) => (a.professor_responsavel ? nomeCurto(a.professor_responsavel) : <span className="text-texto-suave">—</span>) },
    { titulo: 'Clínica', render: (a) => a.clinicas || <span className="text-texto-suave">—</span> },
    { titulo: 'Situação', render: (a) => <Badge tom={SITUACAO_ATENDIMENTO[a.situacao]?.tom}>{SITUACAO_ATENDIMENTO[a.situacao]?.rotulo}</Badge> },
    // Atendimento não tem lixeira nem "editar" genérico: cancelar/remarcar/realizar ficam na tela dele (ADR-19).
    { titulo: 'Ações', render: (a) => <AcoesLinha nome={a.paciente} onVer={() => abrir(a)} />, direita: true, className: 'w-20' },
  ];

  return (
    <Page largura="larga">
      <PageHeader
        titulo="Agenda de atendimentos"
        descricao={agenda.data ? `${agenda.data.length} atendimento${agenda.data.length === 1 ? '' : 's'} · ${titulo}` : undefined}
        acoes={podeAgendar && <Button onClick={() => setAgendandoEm(dataRef)}><Icone nome="adicionar" /> Novo atendimento</Button>}
      />

      <Card className="mb-4 flex flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2">
          <Button variante="secundaria" tamanho="sm" onClick={() => navegarPeriodo(-1)} aria-label="Anterior"><Icone nome="recolher" className="h-4 w-4" /></Button>
          <Button variante="secundaria" tamanho="sm" onClick={() => mudar({ data: null })}>Hoje</Button>
          <Button variante="secundaria" tamanho="sm" onClick={() => navegarPeriodo(1)} aria-label="Próximo"><Icone nome="expandir" className="h-4 w-4" /></Button>
          <p className="ml-1 font-semibold capitalize">{titulo}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="inline-flex self-start rounded-xl bg-superficie-2 p-0.5" role="group" aria-label="Visão">
            {VISOES.map((v) => (
              <button
                key={v.id}
                type="button"
                aria-pressed={visao === v.id}
                onClick={() => mudar({ visao: v.id === 'semana' ? null : v.id })}
                className={cn('h-9 rounded-lg px-3.5 text-sm transition-colors', visao === v.id ? 'bg-primaria font-medium text-primaria-texto shadow-cartao' : 'text-texto-suave hover:text-texto')}
              >
                {v.rotulo}
              </button>
            ))}
          </div>
          <Select aria-label="Clínica" vazio="Todas as clínicas" value={idClinica} onChange={(e) => mudar({ clinica: e.target.value })}
            opcoes={(clinicas.data || []).map((c) => ({ valor: c.id_clinica, rotulo: c.clinica }))} className="sm:w-52" />
          <Select aria-label="Situação" vazio="Todas as situações" value={situacao} onChange={(e) => mudar({ situacao: e.target.value })}
            opcoes={opcoes(SITUACAO_ATENDIMENTO)} className="sm:w-48" />
        </div>
      </Card>

      {agenda.isPending && <LoadingState />}
      {agenda.isError && <Alert tom="perigo" titulo="Não foi possível carregar a agenda">{agenda.error.message}</Alert>}

      {agenda.data && visao === 'mes' && (
        <CalendarioMes
          dias={diasEntre(inicio, fim)}
          mes={dataRef.slice(0, 7)}
          porDia={porDia}
          hoje={hoje}
          podeAgendar={podeAgendar}
          onAgendar={setAgendandoEm}
          onAbrir={abrir}
          onVerDia={(d) => mudar({ visao: 'dia', data: d })}
        />
      )}

      {agenda.data && visao === 'lista' && (
        agenda.data.length ? (
          <div className="hidden md:block">
            <Tabela colunas={colunasLista} linhas={agenda.data} chave="id_atendimento" onLinha={abrir} />
          </div>
        ) : <Card className="px-4 py-6 text-center text-texto-suave">Nenhum atendimento neste mês.</Card>
      )}

      {/* Dia e semana; no celular, também o mês e a lista viram dias empilhados */}
      {agenda.data && (
        <div className={cn('grid gap-4', visao === 'semana' && 'lg:grid-cols-2 xl:grid-cols-3', mensal && 'md:hidden')}>
          {(mensal ? diasEntre(inicioMes(dataRef), fimMes(dataRef)).filter((d) => porDia[d]) : diasLista).map((d) => (
            <section key={d} aria-label={`${diaSemana(d)} ${data(d)}`}>
              <div className="mb-2 flex items-center justify-between">
                <h2 className={cn('text-sm font-semibold capitalize', d === hoje ? 'text-primaria' : 'text-texto-suave')}>
                  {diaSemana(d)}, {data(d).slice(0, 5)}{d === hoje && ' · hoje'}
                </h2>
                {podeAgendar && (
                  <button type="button" onClick={() => setAgendandoEm(d)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-texto-suave hover:bg-primaria-suave hover:text-primaria" aria-label={`Agendar em ${data(d)}`} title="Agendar neste dia">
                    <Icone nome="adicionar" className="h-4 w-4" />
                  </button>
                )}
              </div>
              {porDia[d]?.length ? (
                <div className="flex flex-col gap-2">
                  {porDia[d].map((a) => <ItemAtendimento key={a.id_atendimento} a={a} onAbrir={abrir} />)}
                </div>
              ) : (
                <Card className="px-3 py-3 text-sm text-texto-suave">Sem atendimentos.</Card>
              )}
            </section>
          ))}
        </div>
      )}

      {agendandoEm && <AgendarForm dataInicial={agendandoEm} onFechar={() => setAgendandoEm(null)} />}
    </Page>
  );
}
