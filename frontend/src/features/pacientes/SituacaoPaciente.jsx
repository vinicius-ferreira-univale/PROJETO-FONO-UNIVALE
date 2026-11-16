import { useState } from 'react';
import { Alert, Badge, Button, Card, CardBody, CardHeader, Field, Modal, Select, Textarea, useToast } from '../../components/ui';
import { SITUACAO_PACIENTE, rotulo } from '../../lib/dominio';
import { dataHora } from '../../lib/format';
import { useSessao } from '../auth/sessao';
import { useMudarSituacao } from './api';

function MudarSituacao({ paciente, onFechar }) {
  const possiveis = paciente.situacoes_possiveis || [];
  const [situacao, setSituacao] = useState(possiveis[0] || '');
  const [motivo, setMotivo] = useState('');
  const [erro, setErro] = useState(null);
  const mudar = useMudarSituacao(paciente.id_paciente);
  const toast = useToast();
  const porCampo = erro?.porCampo || {};

  async function enviar(evento) {
    evento.preventDefault();
    setErro(null);
    try {
      const r = await mudar.mutateAsync({ situacao, motivo });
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
      titulo="Mudar situação do paciente"
      descricao={`${paciente.nome_completo} · hoje: ${rotulo(SITUACAO_PACIENTE, paciente.situacao)}`}
      rodape={(<><Button variante="secundaria" onClick={onFechar}>Cancelar</Button><Button type="submit" form="form-situacao" carregando={mudar.isPending}>Salvar</Button></>)}
    >
      <form id="form-situacao" onSubmit={enviar} className="flex flex-col gap-4">
        {erro && !Object.keys(porCampo).length && <Alert tom="perigo">{erro.message}</Alert>}
        <Field rotulo="Nova situação" erro={porCampo.situacao}>
          <Select
            opcoes={possiveis.map((s) => ({ valor: s, rotulo: rotulo(SITUACAO_PACIENTE, s) }))}
            value={situacao}
            onChange={(e) => setSituacao(e.target.value)}
          />
        </Field>
        <Field rotulo="Motivo" obrigatorio erro={porCampo.motivo} ajuda='Ex.: "Alta fonoaudiológica — objetivos do PTG alcançados" ou "3 faltas sem justificativa no semestre".'>
          <Textarea rows={3} value={motivo} onChange={(e) => setMotivo(e.target.value)} maxLength={500} />
        </Field>
        {situacao === 'DESLIGADO' && (
          <Alert tom="alerta">O desligamento é decisão da clínica. O paciente pode ser readmitido depois (volta para Ativo).</Alert>
        )}
        {situacao === 'ARQUIVADO' && (
          <Alert tom="alerta">Arquivado é definitivo: depois disso a situação não muda mais.</Alert>
        )}
      </form>
    </Modal>
  );
}

/** Situação do paciente com histórico (RF14, RN11): quem mudou, quando e por quê. */
export function SituacaoPaciente({ paciente, className }) {
  const { pode } = useSessao();
  const [aberto, setAberto] = useState(false);
  const historico = paciente.situacoes_historico || [];
  const podeMudar = pode('PACIENTE_SITUACAO_ALTERAR') && (paciente.situacoes_possiveis || []).length > 0;
  const atual = SITUACAO_PACIENTE[paciente.situacao];

  return (
    <Card className={className}>
      <CardHeader
        titulo="Situação"
        acoes={(
          <>
            <Badge tom={atual?.tom}>{atual?.rotulo ?? paciente.situacao}</Badge>
            {podeMudar && <Button tamanho="sm" variante="secundaria" onClick={() => setAberto(true)}>Mudar</Button>}
          </>
        )}
      />
      <CardBody>
        {historico.length === 0 ? (
          <p className="text-sm text-texto-suave">Sem mudanças de situação registradas.</p>
        ) : (
          <ol className="flex flex-col gap-3">
            {historico.map((h) => (
              <li key={h.id_paciente_situacao_historico} className="text-sm">
                <p className="font-medium">
                  {rotulo(SITUACAO_PACIENTE, h.situacao_anterior)} → {rotulo(SITUACAO_PACIENTE, h.situacao_nova)}
                </p>
                <p className="whitespace-pre-wrap">{h.motivo}</p>
                <p className="text-xs text-texto-suave">{h.registrado_por} · {dataHora(h.data_hora)}</p>
              </li>
            ))}
          </ol>
        )}
      </CardBody>
      {aberto && <MudarSituacao paciente={paciente} onFechar={() => setAberto(false)} />}
    </Card>
  );
}
