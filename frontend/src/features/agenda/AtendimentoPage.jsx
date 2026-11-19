import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import {
  Alert, Badge, Button, Card, CardBody, CardHeader, Field, Input, LoadingState, Modal, Page, PageHeader, Textarea, useToast,
} from '../../components/ui';
import { SITUACAO_ATENDIMENTO } from '../../lib/dominio';
import { data, dataHora, diaSemana, hora, prontuario } from '../../lib/format';
import { useSessao } from '../auth/sessao';
import { useAcoesAtendimento, useAtendimento } from './api';
import { BotaoWhatsApp } from '../sistema/whatsapp';

/** Motivo já sugerido na janela do WhatsApp pela situação da consulta. */
const motivoWhatsApp = (a) => ({ AGENDADO: 'lembrete', FALTOU: 'falta' }[a.situacao] || 'contato');
import { EscolherClinicas } from './EscolherClinicas';
import { EquipeAtendimento } from './EquipeAtendimento';
import { AlertaFaltas, Realizar, RegistrarFalta } from './SessaoAtendimento';
import { MidiasAtendimento } from '../midias/MidiasAtendimento';
import { EvolucaoEditor } from '../evolucoes/EvolucaoEditor';
import { PtdEditor } from '../ptds/PtdEditor';

function Remarcar({ atendimento, onFechar }) {
  const [dia, setDia] = useState(atendimento.data_hora_agendada.slice(0, 10));
  const [horario, setHorario] = useState(hora(atendimento.data_hora_agendada));
  const [justificativa, setJustificativa] = useState('');
  const { remarcar } = useAcoesAtendimento();
  const toast = useToast();
  const navegar = useNavigate();

  async function salvar() {
    try {
      const r = await remarcar.mutateAsync({ id: atendimento.id_atendimento, dados: { data_hora_agendada: `${dia} ${horario}`, justificativa } });
      toast.sucesso(r.message);
      onFechar();
      navegar(`/atendimentos/${r.data.id_atendimento}`, { replace: true });
    } catch (e) {
      toast.erro(e.message);
    }
  }

  return (
    <Modal
      aberto
      onFechar={onFechar}
      titulo="Remarcar atendimento"
      descricao="Este fica como remarcado e um novo é criado, com as mesmas clínicas."
      rodape={(<><Button variante="secundaria" onClick={onFechar}>Cancelar</Button><Button onClick={salvar} carregando={remarcar.isPending}>Remarcar</Button></>)}
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <Field rotulo="Nova data"><Input type="date" value={dia} onChange={(e) => setDia(e.target.value)} /></Field>
          <Field rotulo="Hora"><Input type="time" step={300} value={horario} onChange={(e) => setHorario(e.target.value)} /></Field>
        </div>
        <Field rotulo="Motivo" ajuda="Opcional."><Textarea rows={2} value={justificativa} onChange={(e) => setJustificativa(e.target.value)} /></Field>
      </div>
    </Modal>
  );
}

function Cancelar({ atendimento, onFechar }) {
  const [justificativa, setJustificativa] = useState('');
  const [erro, setErro] = useState(null);
  const { cancelar } = useAcoesAtendimento();
  const toast = useToast();

  async function salvar() {
    setErro(null);
    try {
      const r = await cancelar.mutateAsync({ id: atendimento.id_atendimento, dados: { justificativa } });
      toast.sucesso(r.message);
      onFechar();
    } catch (e) {
      setErro(e);
    }
  }

  return (
    <Modal
      aberto
      onFechar={onFechar}
      titulo="Cancelar atendimento"
      descricao="A evolução continua obrigatória (registre que não houve atendimento)."
      rodape={(<><Button variante="secundaria" onClick={onFechar}>Voltar</Button><Button variante="perigo" onClick={salvar} carregando={cancelar.isPending}>Cancelar atendimento</Button></>)}
    >
      <Field rotulo="Justificativa" obrigatorio erro={erro?.porCampo?.justificativa || (!erro?.porCampo && erro?.message)}>
        <Textarea rows={3} value={justificativa} onChange={(e) => setJustificativa(e.target.value)} />
      </Field>
    </Modal>
  );
}

function TrocarClinicas({ atendimento, onFechar }) {
  const [clinicas, setClinicas] = useState(atendimento.lista_clinicas.map((c) => c.id_clinica));
  const { trocarClinicas } = useAcoesAtendimento();
  const toast = useToast();
  async function salvar() {
    try {
      const r = await trocarClinicas.mutateAsync({ id: atendimento.id_atendimento, clinicas });
      toast.sucesso(r.message);
      onFechar();
    } catch (e) {
      toast.erro(e.message);
    }
  }
  return (
    <Modal
      aberto
      onFechar={onFechar}
      titulo="Clínicas do atendimento"
      tamanho="sm"
      rodape={(<><Button variante="secundaria" onClick={onFechar}>Cancelar</Button><Button onClick={salvar} disabled={!clinicas.length} carregando={trocarClinicas.isPending}>Salvar</Button></>)}
    >
      <EscolherClinicas valor={clinicas} onMudar={setClinicas} />
    </Modal>
  );
}

/** Tela do atendimento: dados, clínicas, equipe, realizar/falta (6.5b), evolução e PTD. */
export default function AtendimentoPage() {
  const { id } = useParams();
  const { pode } = useSessao();
  const consulta = useAtendimento(id);
  const [janela, setJanela] = useState(null);
  const a = consulta.data;

  if (consulta.isPending) return <Page><LoadingState /></Page>;
  if (consulta.isError) {
    return (
      <Page>
        <PageHeader titulo="Atendimento" voltar="/agenda" />
        <Alert tom="perigo" titulo="Não foi possível abrir o atendimento">{consulta.error.message}</Alert>
      </Page>
    );
  }

  const situacao = SITUACAO_ATENDIMENTO[a.situacao];
  const agendado = a.situacao === 'AGENDADO';
  const podeAgendar = pode('ATENDIMENTO_AGENDAR');
  const fechar = () => setJanela(null);

  return (
    <Page>
      <PageHeader
        titulo={a.paciente}
        descricao={`${diaSemana(a.data_hora_agendada)}, ${dataHora(a.data_hora_agendada)} · Pront. ${prontuario(a.cod_prontuario)}`}
        voltar={`/agenda?data=${a.data_hora_agendada.slice(0, 10)}`}
        acoes={(
          <>
            <Badge tom={situacao?.tom}>{situacao?.rotulo ?? a.situacao}</Badge>
            {agendado && pode('EQUIPE_GERENCIAR') && <Button onClick={() => setJanela('realizar')}>Realizado</Button>}
            {agendado && pode('FALTA_REGISTRAR') && <Button variante="secundaria" onClick={() => setJanela('falta')}>Faltou</Button>}
            {agendado && podeAgendar && (
              <>
                <Button variante="secundaria" onClick={() => setJanela('remarcar')}>Remarcar</Button>
                <Button variante="secundaria" className="text-perigo" onClick={() => setJanela('cancelar')}>Cancelar</Button>
              </>
            )}
          </>
        )}
      />

      {a.situacao === 'FALTOU' && (
        <Alert tom={a.falta_justificada ? 'info' : 'alerta'} titulo={a.falta_justificada ? 'Falta justificada' : 'Falta sem justificativa'} className="mb-4">
          {a.justificativa_situacao || 'Sem observação.'}
        </Alert>
      )}
      {a.situacao !== 'FALTOU' && a.justificativa_situacao && (
        <Alert tom="alerta" titulo={`Motivo (${situacao?.rotulo?.toLowerCase()})`} className="mb-4">{a.justificativa_situacao}</Alert>
      )}
      {agendado && <AlertaFaltas atendimento={a} className="mb-4" />}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            titulo="Clínicas"
            acoes={agendado && podeAgendar && <Button tamanho="sm" variante="secundaria" onClick={() => setJanela('clinicas')}>Alterar</Button>}
          />
          <CardBody className="flex flex-wrap gap-2">
            {a.lista_clinicas.length ? a.lista_clinicas.map((c) => <Badge key={c.id_clinica} tom="primaria">{c.clinica}</Badge>) : <span className="text-texto-suave">Nenhuma.</span>}
          </CardBody>
        </Card>

        <Card>
          <CardHeader titulo="Paciente" />
          <CardBody>
            <Link to={`/pacientes/${a.id_paciente}`} className="font-medium text-primaria hover:underline">{a.paciente}</Link>
            <p className="text-sm text-texto-suave">Prontuário {prontuario(a.cod_prontuario)}</p>
            {(a.whatsapp_paciente || a.contatos?.some((c) => c.whatsapp)) && (
              <div className="mt-3 border-t border-borda pt-3">
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-texto-suave">Avisar pelo WhatsApp</p>
                <ul className="flex flex-col gap-1.5 text-sm">
                  {a.whatsapp_paciente && (
                    <li className="flex flex-wrap items-center gap-x-2">
                      <span>Paciente:</span>
                      <BotaoWhatsApp numero={a.whatsapp_paciente} paciente={a.paciente} atendimento={a} motivoInicial={motivoWhatsApp(a)} />
                    </li>
                  )}
                  {(a.contatos || []).filter((c) => c.whatsapp).map((c) => (
                    <li key={`${c.nome_completo}-${c.whatsapp}`} className="flex flex-wrap items-center gap-x-2">
                      <span>{c.nome_completo}{c.grau_parentesco ? ` (${c.grau_parentesco})` : ''}:</span>
                      <BotaoWhatsApp numero={c.whatsapp} destinatario={c.nome_completo} paciente={a.paciente} atendimento={a} motivoInicial={motivoWhatsApp(a)} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardBody>
        </Card>

        <EquipeAtendimento atendimento={a} podeGerenciar={pode('EQUIPE_GERENCIAR')} />
        {(pode('MIDIA_ENVIAR') || pode('DOCUMENTO_LER')) && <MidiasAtendimento atendimento={a} podeEnviar={pode('MIDIA_ENVIAR')} />}
      </div>

      {pode('DOCUMENTO_LER') && (
        <div className="mt-4 flex flex-col gap-4">
          <EvolucaoEditor idAtendimento={a.id_atendimento} />
          <PtdEditor idAtendimento={a.id_atendimento} />
        </div>
      )}

      {a.data_hora_atendimento && <p className="mt-4 text-sm text-texto-suave">Realizado em {dataHora(a.data_hora_atendimento)}.</p>}
      {a.data_hora_situacao && <p className="mt-1 text-sm text-texto-suave">Situação registrada em {data(a.data_hora_situacao)} {hora(a.data_hora_situacao)}.</p>}

      {janela === 'remarcar' && <Remarcar atendimento={a} onFechar={fechar} />}
      {janela === 'cancelar' && <Cancelar atendimento={a} onFechar={fechar} />}
      {janela === 'clinicas' && <TrocarClinicas atendimento={a} onFechar={fechar} />}
      {janela === 'realizar' && <Realizar atendimento={a} onFechar={fechar} />}
      {janela === 'falta' && <RegistrarFalta atendimento={a} onFechar={fechar} />}
    </Page>
  );
}
