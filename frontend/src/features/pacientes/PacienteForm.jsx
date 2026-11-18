import { useState } from 'react';
import { Alert, Button, Field, Input, Modal, useToast } from '../../components/ui';
import { useSalvarPaciente } from './api';

const VAZIO = {
  nome_completo: '', data_nascimento: '', cpf: '', cod_prontuario: '', local_fisico_prontuario: '',
  cns: '', telefone: '', whatsapp: '', instagram: '', email: '',
};

function inicial(paciente) {
  if (!paciente) return VAZIO;
  return Object.fromEntries(Object.keys(VAZIO).map((k) => [k, paciente[k] ?? '']));
}

/** Cadastro e edição do paciente numa janela. aoSalvar(paciente) recebe o registro salvo. */
export function PacienteForm({ aberto, onFechar, paciente, aoSalvar }) {
  const [dados, setDados] = useState(() => inicial(paciente));
  const [erro, setErro] = useState(null);
  const salvar = useSalvarPaciente();
  const toast = useToast();
  const porCampo = erro?.porCampo || {};

  const campo = (nome) => ({
    value: dados[nome],
    onChange: (e) => setDados((d) => ({ ...d, [nome]: e.target.value })),
  });

  async function enviar(evento) {
    evento.preventDefault();
    setErro(null);
    try {
      const r = await salvar.mutateAsync({ id: paciente?.id_paciente, dados });
      toast.sucesso(r.message);
      aoSalvar?.(r.data);
      onFechar();
    } catch (e) {
      setErro(e);
    }
  }

  return (
    <Modal
      aberto={aberto}
      onFechar={onFechar}
      titulo={paciente ? 'Editar paciente' : 'Novo paciente'}
      tamanho="lg"
      rodape={(
        <>
          <Button variante="secundaria" onClick={onFechar}>Cancelar</Button>
          <Button type="submit" form="form-paciente" carregando={salvar.isPending}>Salvar</Button>
        </>
      )}
    >
      <form id="form-paciente" onSubmit={enviar} className="grid gap-4 sm:grid-cols-2" noValidate>
        {erro && !Object.keys(porCampo).length && <Alert tom="perigo" className="sm:col-span-2">{erro.message}</Alert>}
        <Field rotulo="Nome completo" obrigatorio erro={porCampo.nome_completo} className="sm:col-span-2">
          <Input {...campo('nome_completo')} autoComplete="off" />
        </Field>
        <Field rotulo="Data de nascimento" erro={porCampo.data_nascimento}>
          <Input type="date" {...campo('data_nascimento')} />
        </Field>
        <Field rotulo="CPF" erro={porCampo.cpf} ajuda="Opcional.">
          <Input inputMode="numeric" {...campo('cpf')} placeholder="000.000.000-00" />
        </Field>
        <Field rotulo="Nº do prontuário" erro={porCampo.cod_prontuario} ajuda="Opcional.">
          <Input {...campo('cod_prontuario')} />
        </Field>
        <Field rotulo="Local físico do prontuário" erro={porCampo.local_fisico_prontuario}>
          <Input {...campo('local_fisico_prontuario')} placeholder="Ex.: Arquivo A, gaveta 1" />
        </Field>
        <Field rotulo="Cartão Nacional de Saúde (CNS)" erro={porCampo.cns} ajuda="Opcional, 15 números.">
          <Input inputMode="numeric" {...campo('cns')} />
        </Field>
        <Field rotulo="WhatsApp" erro={porCampo.whatsapp}>
          <Input type="tel" inputMode="tel" {...campo('whatsapp')} placeholder="(33) 99999-0000" />
        </Field>
        <Field rotulo="Telefone" erro={porCampo.telefone}>
          <Input type="tel" inputMode="tel" {...campo('telefone')} />
        </Field>
        <Field rotulo="Instagram" erro={porCampo.instagram} ajuda="Só o nome de usuário.">
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-texto-suave">@</span>
            <Input {...campo('instagram')} placeholder="usuario" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={31} className="pl-7" />
          </div>
        </Field>
        <Field rotulo="E-mail" erro={porCampo.email} className="sm:col-span-2">
          <Input type="email" inputMode="email" {...campo('email')} />
        </Field>
      </form>
    </Modal>
  );
}
