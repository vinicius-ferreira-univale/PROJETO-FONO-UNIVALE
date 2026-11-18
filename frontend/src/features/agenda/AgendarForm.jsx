import { useState } from 'react';
import { Alert, Button, Field, Icone, Input, Modal, useToast } from '../../components/ui';
import { data, diaSemana, idade, prontuario } from '../../lib/format';
import { EscolherPaciente } from '../pacientes/Seletores';
import { useAcoesAtendimento, useClinicasOpcoes } from './api';
import { EscolherClinicas } from './EscolherClinicas';

/** Agendar atendimento: paciente (janela de escolha, ADR-27), data, hora e clínicas. */
export function AgendarForm({ dataInicial, pacienteInicial, onFechar, aoAgendar }) {
  const [paciente, setPaciente] = useState(pacienteInicial || null);
  const [escolhendo, setEscolhendo] = useState(false);
  const [dia, setDia] = useState(dataInicial);
  const [hora, setHora] = useState('');
  const [clinicas, setClinicas] = useState([]);
  const [erro, setErro] = useState(null);
  const { agendar } = useAcoesAtendimento();
  const opcoesClinicas = useClinicasOpcoes();
  const nomesClinicas = (opcoesClinicas.data || []).filter((c) => clinicas.includes(c.id_clinica)).map((c) => c.clinica);
  const toast = useToast();
  const porCampo = erro?.porCampo || {};

  async function salvar() {
    setErro(null);
    try {
      const r = await agendar.mutateAsync({ id_paciente: paciente?.id_paciente, data_hora_agendada: `${dia} ${hora}`, clinicas });
      toast.sucesso(r.message);
      aoAgendar?.(r.data);
      onFechar();
    } catch (e) {
      setErro(e);
    }
  }

  return (
    <Modal
      aberto
      onFechar={onFechar}
      titulo="Novo atendimento"
      rodape={(
        <>
          <Button variante="secundaria" onClick={onFechar}>Cancelar</Button>
          <Button onClick={salvar} carregando={agendar.isPending} disabled={!paciente || !dia || !hora || !clinicas.length}>Agendar</Button>
        </>
      )}
    >
      <div className="flex flex-col gap-4">
        {erro && !Object.keys(porCampo).length && <Alert tom="perigo">{erro.message}</Alert>}

        {paciente ? (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-borda bg-superficie-2 px-3 py-2">
            <div>
              <p className="font-medium">{paciente.nome_completo}</p>
              <p className="text-sm text-texto-suave">Pront. {prontuario(paciente.cod_prontuario)}{paciente.data_nascimento && ` · ${idade(paciente.data_nascimento)}`}</p>
            </div>
            {!pacienteInicial && <Button tamanho="sm" variante="secundaria" onClick={() => setEscolhendo(true)}>Trocar</Button>}
          </div>
        ) : (
          <Field rotulo="Paciente" obrigatorio erro={porCampo.id_paciente}>
            <Button variante="secundaria" onClick={() => setEscolhendo(true)} className="self-start"><Icone nome="paciente" /> Escolher paciente</Button>
          </Field>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Field rotulo="Data" obrigatorio erro={porCampo.data_hora_agendada}>
            <Input type="date" value={dia} onChange={(e) => setDia(e.target.value)} />
          </Field>
          <Field rotulo="Hora" obrigatorio>
            <Input type="time" step={300} value={hora} onChange={(e) => setHora(e.target.value)} />
          </Field>
        </div>

        <EscolherClinicas valor={clinicas} onMudar={setClinicas} erro={porCampo.clinicas} />

        {/* Resumo antes de confirmar (como no protótipo) */}
        <div className="rounded-xl border border-primaria/25 bg-primaria-suave/60 px-4 py-3 text-sm">
          <p className="mb-2 font-semibold text-primaria">Resumo do agendamento</p>
          <dl className="grid gap-x-4 gap-y-1 sm:grid-cols-2">
            <div><dt className="inline text-texto-suave">Paciente: </dt><dd className="inline font-medium">{paciente?.nome_completo || <em className="font-normal text-texto-suave">não escolhido</em>}</dd></div>
            <div><dt className="inline text-texto-suave">Quando: </dt><dd className="inline font-medium">{dia ? `${diaSemana(dia)}, ${data(dia)}${hora ? ` às ${hora}` : ''}` : '—'}</dd></div>
            <div className="sm:col-span-2"><dt className="inline text-texto-suave">Clínicas: </dt><dd className="inline font-medium">{nomesClinicas.join(', ') || <em className="font-normal text-texto-suave">nenhuma</em>}</dd></div>
          </dl>
          <p className="mt-2 text-xs text-texto-suave">Nasce como "Agendado". A equipe, a realização e a falta são registradas na tela do atendimento.</p>
        </div>
      </div>
      {escolhendo && <EscolherPaciente onEscolher={(p) => { setPaciente(p); setEscolhendo(false); }} onFechar={() => setEscolhendo(false)} />}
    </Modal>
  );
}
