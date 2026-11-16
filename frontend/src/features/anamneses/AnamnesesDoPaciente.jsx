import { useNavigate } from 'react-router';
import { BadgeSituacao, Button, Card, CardHeader, EmptyState, LoadingState, Select } from '../../components/ui';
import { TIPO_FORMULARIO, rotulo } from '../../lib/dominio';
import { data, nomeCurto, texto } from '../../lib/format';
import { useSessao } from '../auth/sessao';
import { useAnamnesesDoPaciente } from './api';
import { tiposDisponiveis } from './esquemas';

/** Seção "Anamneses" da ficha: lista (várias por paciente — reavaliação) e "Nova anamnese". */
export function AnamnesesDoPaciente({ paciente, className }) {
  const { pode } = useSessao();
  const navegar = useNavigate();
  const podeLer = pode('DOCUMENTO_LER');
  const consulta = useAnamnesesDoPaciente(paciente.id_paciente, podeLer);
  if (!podeLer) return null;
  const disponiveis = tiposDisponiveis();
  const podeCriar = (pode('DOCUMENTO_EDITAR') || pode('DOCUMENTO_APROVAR')) && disponiveis.length > 0;

  return (
    <Card className={className}>
      <CardHeader
        titulo="Anamneses"
        descricao={disponiveis.length ? 'Pode haver mais de uma por paciente (reavaliação).' : 'Os formulários entram no sistema nas etapas 7.9 a 7.13.'}
        acoes={podeCriar && (
          <Select
            aria-label="Nova anamnese"
            vazio="Nova anamnese…"
            value=""
            onChange={(e) => e.target.value && navegar(`/pacientes/${paciente.id_paciente}/anamneses/nova?tipo=${e.target.value}`)}
            opcoes={disponiveis.map(({ tipo }) => ({ valor: tipo, rotulo: rotulo(TIPO_FORMULARIO, tipo) }))}
            className="w-56"
          />
        )}
      />
      {consulta.isPending && <LoadingState />}
      {consulta.data?.length === 0 && <EmptyState titulo="Nenhuma anamnese registrada" />}
      {consulta.data?.length > 0 && (
        <ul className="divide-y divide-borda">
          {consulta.data.map((a) => (
            <li key={a.id_anamnese}>
              <button type="button" onClick={() => navegar(`/anamneses/${a.id_anamnese}`)} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-superficie-2">
                <span className="min-w-0">
                  <span className="block font-medium">{rotulo(TIPO_FORMULARIO, a.tipo_formulario)}</span>
                  <span className="block truncate text-sm text-texto-suave">
                    {data(a.data_avaliacao)} · versão {a.versao_formulario} · {nomeCurto(a.criado_por)}{a.queixa_principal && ` · ${texto(a.queixa_principal)}`}
                  </span>
                </span>
                <BadgeSituacao situacao={a.situacao} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {podeCriar && consulta.data?.length === 0 && <div className="px-4 pb-4"><Button tamanho="sm" variante="secundaria" onClick={() => navegar(`/pacientes/${paciente.id_paciente}/anamneses/nova?tipo=${disponiveis[0].tipo}`)}>Começar a primeira</Button></div>}
    </Card>
  );
}
