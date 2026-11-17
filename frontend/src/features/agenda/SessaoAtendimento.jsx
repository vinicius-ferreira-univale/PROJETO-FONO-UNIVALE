import { useState } from 'react';
import { Alert, Button, Field, Input, Modal, Textarea, useToast } from '../../components/ui';
import { cn } from '../../lib/cn';
import { hora } from '../../lib/format';
import { useAcoesEquipe, useFaltasPaciente } from './api';

/** RN24: faltas não justificadas do paciente no semestre. Destaque a partir de 2 (uma antes do limite interno). */
export function AlertaFaltas({ atendimento, className }) {
  const faltas = useFaltasPaciente(atendimento.id_paciente, atendimento.data_hora_agendada.slice(0, 10));
  const n = faltas.data?.nao_justificadas ?? 0;
  if (!faltas.data || n === 0) return null;
  const limite = faltas.data.limite;
  const rotulo = `${n} falta${n > 1 ? 's' : ''} não justificada${n > 1 ? 's' : ''} neste semestre`;
  if (n < 2) return <p className={cn('text-sm text-texto-suave', className)}>{rotulo}.</p>;
  return (
    <Alert tom={n >= limite ? 'perigo' : 'alerta'} titulo={rotulo} className={className}>
      O limite interno é {limite}. Desligar o paciente é decisão da clínica, feita na ficha dele.
    </Alert>
  );
}

/** RF17/RN19: AGENDADO → REALIZADO. A API recusa sem professor responsável na equipe. */
export function Realizar({ atendimento, onFechar }) {
  const [dia, setDia] = useState(atendimento.data_hora_agendada.slice(0, 10));
  const [horario, setHorario] = useState(hora(atendimento.data_hora_agendada));
  const [erro, setErro] = useState(null);
  const { realizar } = useAcoesEquipe(atendimento.id_atendimento);
  const toast = useToast();
  const semResponsavel = !atendimento.equipe.some((p) => p.tipo_participacao === 'SUPERVISIONOU');

  async function salvar() {
    setErro(null);
    try {
      const r = await realizar.mutateAsync({ data_hora_atendimento: `${dia} ${horario}` });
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
      titulo="Marcar como realizado"
      descricao="Informe quando a sessão aconteceu de fato."
      rodape={(<><Button variante="secundaria" onClick={onFechar}>Cancelar</Button><Button onClick={salvar} disabled={semResponsavel} carregando={realizar.isPending}>Confirmar</Button></>)}
    >
      <div className="flex flex-col gap-4">
        {semResponsavel && <Alert tom="alerta">Inclua o professor responsável (supervisionou) na equipe antes de marcar como realizado.</Alert>}
        {erro && <Alert tom="perigo">{erro.message}</Alert>}
        <div className="grid grid-cols-2 gap-3">
          <Field rotulo="Data da sessão" erro={erro?.porCampo?.data_hora_atendimento}><Input type="date" value={dia} onChange={(e) => setDia(e.target.value)} /></Field>
          <Field rotulo="Hora"><Input type="time" step={300} value={horario} onChange={(e) => setHorario(e.target.value)} /></Field>
        </div>
      </div>
    </Modal>
  );
}

/** RF17/RN22/RN23: AGENDADO → FALTOU, justificada ou não. Quem registrou e quando ficam gravados pela API. */
export function RegistrarFalta({ atendimento, onFechar }) {
  const [justificada, setJustificada] = useState(null);
  const [justificativa, setJustificativa] = useState('');
  const [erro, setErro] = useState(null);
  const { registrarFalta } = useAcoesEquipe(atendimento.id_atendimento);
  const toast = useToast();
  const porCampo = erro?.porCampo || {};

  async function salvar() {
    setErro(null);
    try {
      const r = await registrarFalta.mutateAsync({ justificada, justificativa });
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
      titulo="Registrar falta"
      descricao={atendimento.paciente}
      rodape={(<><Button variante="secundaria" onClick={onFechar}>Voltar</Button><Button onClick={salvar} disabled={justificada === null} carregando={registrarFalta.isPending}>Registrar falta</Button></>)}
    >
      <div className="flex flex-col gap-4">
        {erro && !Object.keys(porCampo).length && <Alert tom="perigo">{erro.message}</Alert>}
        <AlertaFaltas atendimento={atendimento} />
        <Field rotulo="A falta tem justificativa?" obrigatorio erro={porCampo.justificada}>
          <div className="grid grid-cols-2 gap-2" role="radiogroup">
            {[[true, 'Justificada'], [false, 'Sem justificativa']].map(([valor, rotulo]) => (
              <button
                key={rotulo}
                type="button"
                role="radio"
                aria-checked={justificada === valor}
                onClick={() => setJustificada(valor)}
                className={cn('h-11 rounded-lg border text-[15px] font-medium', justificada === valor ? 'border-primaria bg-primaria-suave text-primaria' : 'border-borda hover:bg-superficie-2')}
              >
                {rotulo}
              </button>
            ))}
          </div>
        </Field>
        <Field
          rotulo={justificada ? 'Justificativa' : 'Observação'}
          ajuda={justificada ? 'Ex.: atestado médico apresentado à secretaria.' : 'Opcional. Ex.: responsável não avisou.'}
          erro={porCampo.justificativa}
        >
          <Textarea rows={3} value={justificativa} onChange={(e) => setJustificativa(e.target.value)} />
        </Field>
        <p className="text-sm text-texto-suave">A evolução continua obrigatória: registre nela que o paciente faltou.</p>
      </div>
    </Modal>
  );
}
