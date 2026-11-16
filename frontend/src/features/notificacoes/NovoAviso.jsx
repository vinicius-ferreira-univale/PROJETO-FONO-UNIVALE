import { useState } from 'react';
import { Alert, Button, Field, Modal, Select, Textarea, useToast } from '../../components/ui';
import { PERFIL, opcoes } from '../../lib/dominio';
import { usePublicarAviso } from './api';

const MAXIMO = 255;

/** Aviso manual (RF43): texto curto para todos ou para um perfil. Não é lugar para dado de paciente (LGPD). */
export function NovoAviso({ onFechar }) {
  const [mensagem, setMensagem] = useState('');
  const [perfil, setPerfil] = useState('');
  const [erro, setErro] = useState(null);
  const publicar = usePublicarAviso();
  const toast = useToast();

  async function enviar(evento) {
    evento.preventDefault();
    setErro(null);
    try {
      const r = await publicar.mutateAsync({ mensagem, perfil: perfil || null });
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
      titulo="Novo aviso"
      descricao="Aparece no quadro de avisos de quem você escolher."
      rodape={(<><Button variante="secundaria" onClick={onFechar}>Cancelar</Button><Button type="submit" form="form-aviso" carregando={publicar.isPending}>Publicar</Button></>)}
    >
      <form id="form-aviso" onSubmit={enviar} className="flex flex-col gap-4">
        {erro && !erro.porCampo?.mensagem && <Alert tom="perigo">{erro.message}</Alert>}
        <Field rotulo="Para" ajuda="Avisos para Professor(a) também chegam à coordenação.">
          <Select
            vazio="Todos"
            opcoes={opcoes(PERFIL)}
            value={perfil}
            onChange={(e) => setPerfil(e.target.value)}
          />
        </Field>
        <Field
          rotulo="Aviso"
          obrigatorio
          erro={erro?.porCampo?.mensagem}
          ajuda={`${mensagem.length}/${MAXIMO} · Ex.: "Reunião dos alunos na sexta às 17h". Não escreva dados de pacientes.`}
        >
          <Textarea rows={4} value={mensagem} onChange={(e) => setMensagem(e.target.value)} maxLength={MAXIMO} autoFocus />
        </Field>
      </form>
    </Modal>
  );
}
