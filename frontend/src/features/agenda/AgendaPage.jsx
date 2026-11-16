import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Alert, Badge, Button, Card, LoadingState, Page, PageHeader, Select } from '../../components/ui';
import { cn } from '../../lib/cn';
import { diasEntre, fimDeSemana, inicioSemana, somarDias } from '../../lib/datas';
import { SITUACAO_ATENDIMENTO, opcoes } from '../../lib/dominio';
import { data, diaSemana, hojeISO, hora, nomeCurto } from '../../lib/format';
import { useSessao } from '../auth/sessao';
import { useAgenda, useClinicasOpcoes } from './api';
import { AgendarForm } from './AgendarForm';

function ItemAtendimento({ a, onAbrir }) {
  const situacao = SITUACAO_ATENDIMENTO[a.situacao];
  return (
    <button
      type="button"
      onClick={() => onAbrir(a)}
      className={cn(
        'flex w-full items-start gap-3 rounded-lg border border-borda bg-superficie px-3 py-2.5 text-left hover:border-primaria/50',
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

export default function AgendaPage() {
  const navegar = useNavigate();
  const { pode } = useSessao();
  const [params, setParams] = useSearchParams();
  const hoje = hojeISO();
  const dataRef = params.get('data') || hoje;
  const visao = params.get('visao') === 'dia' ? 'dia' : 'semana';
  const idClinica = params.get('clinica') || '';
  const situacao = params.get('situacao') || '';
  const [agendando, setAgendando] = useState(false);

  const inicio = visao === 'dia' ? dataRef : inicioSemana(dataRef);
  const fim = visao === 'dia' ? dataRef : somarDias(inicio, 6);
  const agenda = useAgenda({ inicio, fim, id_clinica: idClinica || undefined, situacao: situacao || undefined });
  const clinicas = useClinicasOpcoes();

  function mudar(novos) {
    const p = new URLSearchParams(params);
    for (const [chave, valor] of Object.entries(novos)) {
      if (valor) p.set(chave, valor); else p.delete(chave);
    }
    setParams(p, { replace: true });
  }

  const passo = visao === 'dia' ? 1 : 7;
  const porDia = {};
  for (const a of agenda.data || []) (porDia[a.data_hora_agendada.slice(0, 10)] ||= []).push(a);
  // Semana: dias úteis sempre aparecem; sábado/domingo só se houver atendimento.
  const dias = diasEntre(inicio, fim).filter((d) => visao === 'dia' || !fimDeSemana(d) || porDia[d]);
  const titulo = visao === 'dia' ? `${diaSemana(inicio)}, ${data(inicio)}` : `${data(inicio)} a ${data(fim)}`;
  const abrir = (a) => navegar(`/atendimentos/${a.id_atendimento}`);

  return (
    <Page largura="larga">
      <PageHeader
        titulo="Agenda"
        acoes={pode('ATENDIMENTO_AGENDAR') && <Button onClick={() => setAgendando(true)}>Agendar</Button>}
      />

      <div className="mb-3 flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2">
          <Button variante="secundaria" tamanho="sm" onClick={() => mudar({ data: somarDias(dataRef, -passo) })} aria-label="Anterior">◀</Button>
          <Button variante="secundaria" tamanho="sm" onClick={() => mudar({ data: null })}>Hoje</Button>
          <Button variante="secundaria" tamanho="sm" onClick={() => mudar({ data: somarDias(dataRef, passo) })} aria-label="Próximo">▶</Button>
          <p className="ml-1 font-semibold capitalize">{titulo}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="inline-flex self-start rounded-lg bg-superficie-2 p-0.5">
            {['dia', 'semana'].map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={visao === v}
                onClick={() => mudar({ visao: v === 'semana' ? null : v })}
                className={cn('h-9 rounded-md px-4 text-sm capitalize', visao === v ? 'bg-superficie shadow-sm' : 'text-texto-suave')}
              >
                {v}
              </button>
            ))}
          </div>
          <Select aria-label="Clínica" vazio="Todas as clínicas" value={idClinica} onChange={(e) => mudar({ clinica: e.target.value })}
            opcoes={(clinicas.data || []).map((c) => ({ valor: c.id_clinica, rotulo: c.clinica }))} className="sm:w-52" />
          <Select aria-label="Situação" vazio="Todas as situações" value={situacao} onChange={(e) => mudar({ situacao: e.target.value })}
            opcoes={opcoes(SITUACAO_ATENDIMENTO)} className="sm:w-48" />
        </div>
      </div>

      {agenda.isPending && <LoadingState />}
      {agenda.isError && <Alert tom="perigo" titulo="Não foi possível carregar a agenda">{agenda.error.message}</Alert>}
      {agenda.data && (
        <div className={cn('grid gap-4', visao === 'semana' && 'lg:grid-cols-2 xl:grid-cols-3')}>
          {dias.map((d) => (
            <section key={d} aria-label={`${diaSemana(d)} ${data(d)}`}>
              <h2 className={cn('mb-2 text-sm font-semibold capitalize', d === hoje ? 'text-primaria' : 'text-texto-suave')}>
                {diaSemana(d)}, {data(d).slice(0, 5)}{d === hoje && ' · hoje'}
              </h2>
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

      {agendando && <AgendarForm dataInicial={dataRef} onFechar={() => setAgendando(false)} />}
    </Page>
  );
}
