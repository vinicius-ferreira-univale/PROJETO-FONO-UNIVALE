import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Alert, Badge, Button, Card, CardBody, CardHeader, LoadingState, Page, PageHeader } from '../../components/ui';
import { SITUACAO_PACIENTE } from '../../lib/dominio';
import { cpf, data, hojeISO, idade, instagram, prontuario, telefone, texto } from '../../lib/format';
import { useSessao } from '../auth/sessao';
import { usePaciente } from './api';
import { PacienteForm } from './PacienteForm';
import { ResponsaveisDoPaciente } from './ResponsaveisDoPaciente';
import { AlunoResponsavel } from './AlunoResponsavel';
import { SituacaoPaciente } from './SituacaoPaciente';
import { PtgEditor } from '../ptgs/PtgEditor';
import { AnamnesesDoPaciente } from '../anamneses/AnamnesesDoPaciente';
import { AgendarForm } from '../agenda/AgendarForm';
import { BotaoWhatsApp } from '../sistema/whatsapp';

function Dado({ rotulo, children }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-texto-suave">{rotulo}</dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  );
}

/** Ficha do paciente. Abrir grava VIEW na auditoria (feito pela API). Outras abas entram nas etapas 5.5, 6.x e 7.x. */
export default function FichaPacientePage() {
  const { id } = useParams();
  const navegar = useNavigate();
  const { pode } = useSessao();
  const consulta = usePaciente(id);
  const [editando, setEditando] = useState(false);
  const [agendando, setAgendando] = useState(false);
  const p = consulta.data;

  if (consulta.isPending) return <Page><LoadingState /></Page>;
  if (consulta.isError) {
    return (
      <Page>
        <PageHeader titulo="Paciente" voltar="/pacientes" />
        <Alert tom="perigo" titulo="Não foi possível abrir a ficha">{consulta.error.message}</Alert>
      </Page>
    );
  }

  const situacao = SITUACAO_PACIENTE[p.situacao];

  return (
    <Page>
      <PageHeader
        titulo={p.nome_completo}
        descricao={`Prontuário ${prontuario(p.cod_prontuario)}${p.data_nascimento ? ` · ${idade(p.data_nascimento)}` : ''}`}
        voltar="/pacientes"
        acoes={(
          <>
            <Badge tom={situacao?.tom}>{situacao?.rotulo ?? p.situacao}</Badge>
            {pode('DOCUMENTO_LER') && (
              <Button variante="secundaria" onClick={() => navegar(`/imprimir/pacientes/${id}/evolucoes`)}>Folha de evolução</Button>
            )}
            {pode('ATENDIMENTO_AGENDAR') && p.situacao === 'ATIVO' && <Button onClick={() => setAgendando(true)}>Agendar atendimento</Button>}
            {pode('PACIENTE_CADASTRAR') && <Button variante="secundaria" onClick={() => setEditando(true)}>Editar</Button>}
          </>
        )}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader titulo="Dados do paciente" />
          <CardBody>
            <dl className="grid gap-4 sm:grid-cols-2">
              <Dado rotulo="Data de nascimento">{p.data_nascimento ? `${data(p.data_nascimento)} (${idade(p.data_nascimento)})` : '—'}</Dado>
              <Dado rotulo="CPF"><span className="tabular-nums">{cpf(p.cpf)}</span></Dado>
              <Dado rotulo="Prontuário"><span className="tabular-nums">{prontuario(p.cod_prontuario)}</span></Dado>
              <Dado rotulo="Local do prontuário">{texto(p.local_fisico_prontuario)}</Dado>
              <Dado rotulo="Cartão Nacional de Saúde"><span className="tabular-nums">{texto(p.cns)}</span></Dado>
              <Dado rotulo="WhatsApp"><BotaoWhatsApp numero={p.whatsapp} paciente={p.nome_completo} idPaciente={p.id_paciente} /></Dado>
              <Dado rotulo="Telefone">{telefone(p.telefone)}</Dado>
              <Dado rotulo="Instagram">{instagram(p.instagram)}</Dado>
              <Dado rotulo="E-mail">{texto(p.email)}</Dado>
            </dl>
          </CardBody>
        </Card>

        <AlunoResponsavel paciente={p} />

        <SituacaoPaciente paciente={p} className="lg:col-span-3" />

        <ResponsaveisDoPaciente paciente={p} className="lg:col-span-3" />

        <AnamnesesDoPaciente paciente={p} className="lg:col-span-3" />

        <PtgEditor paciente={p} className="lg:col-span-3" />
      </div>

      {editando && <PacienteForm aberto paciente={p} onFechar={() => setEditando(false)} />}
      {agendando && (
        <AgendarForm
          dataInicial={hojeISO()}
          pacienteInicial={p}
          onFechar={() => setAgendando(false)}
          aoAgendar={(a) => a?.id_atendimento && navegar(`/atendimentos/${a.id_atendimento}`)}
        />
      )}
    </Page>
  );
}
