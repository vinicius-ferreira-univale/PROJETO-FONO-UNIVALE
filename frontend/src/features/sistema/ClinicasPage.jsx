import { useState } from 'react';
import {
  Alert, Badge, Button, Card, Checkbox, EmptyState, Field, Input, LoadingState, Modal, Page, PageHeader, useToast,
} from '../../components/ui';
import { SITUACAO_CADASTRO } from '../../lib/dominio';
import { plural } from '../../lib/format';
import { useClinicas, useSalvarClinica } from './api';

function FormClinica({ clinica, onFechar }) {
  const [nome, setNome] = useState(clinica?.clinica || '');
  const [ativa, setAtiva] = useState(clinica ? clinica.situacao === 'ATIVO' : true);
  const [erro, setErro] = useState(null);
  const salvar = useSalvarClinica();
  const toast = useToast();

  async function enviar(evento) {
    evento.preventDefault();
    setErro(null);
    const dados = { clinica: nome };
    if (clinica) dados.situacao = ativa ? 'ATIVO' : 'INATIVO';
    try {
      const r = await salvar.mutateAsync({ id: clinica?.id_clinica, dados });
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
      titulo={clinica ? 'Editar clínica' : 'Nova clínica'}
      tamanho="sm"
      rodape={(<><Button variante="secundaria" onClick={onFechar}>Cancelar</Button><Button type="submit" form="form-clinica" carregando={salvar.isPending}>Salvar</Button></>)}
    >
      <form id="form-clinica" onSubmit={enviar} className="flex flex-col gap-4">
        {erro && !erro.porCampo?.clinica && <Alert tom="perigo">{erro.message}</Alert>}
        <Field rotulo="Nome da clínica" obrigatorio erro={erro?.porCampo?.clinica} ajuda="Ex.: Voz, Linguagem Infantil, Motricidade Orofacial.">
          <Input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={50} autoFocus />
        </Field>
        {clinica && (
          <Checkbox rotulo="Ativa (aparece ao agendar)" checked={ativa} onChange={(e) => setAtiva(e.target.checked)} />
        )}
      </form>
    </Modal>
  );
}

/** Cadastro de clínicas (RF49). Inativar tira a clínica da agenda; atendimentos antigos continuam com ela. */
export default function ClinicasPage() {
  const consulta = useClinicas();
  const [editando, setEditando] = useState(null); // null | 'nova' | clínica
  const lista = consulta.data || [];

  return (
    <Page>
      <PageHeader
        titulo="Clínicas"
        descricao="As clínicas (exames) que podem ser escolhidas ao agendar um atendimento."
        acoes={<Button onClick={() => setEditando('nova')}>Nova clínica</Button>}
      />
      {consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo" titulo="Não foi possível carregar">{consulta.error.message}</Alert>}
      {consulta.isSuccess && lista.length === 0 && <Card><EmptyState titulo="Nenhuma clínica cadastrada" /></Card>}
      {lista.length > 0 && (
        <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {lista.map((c) => {
            const s = SITUACAO_CADASTRO[c.situacao];
            return (
              <li key={c.id_clinica}>
                <button
                  type="button"
                  onClick={() => setEditando(c)}
                  className="flex w-full items-start justify-between gap-3 rounded-xl border border-borda bg-superficie p-4 text-left hover:border-primaria/50"
                >
                  <span className="min-w-0">
                    <span className="block font-medium">{c.clinica}</span>
                    <span className="mt-0.5 block text-sm text-texto-suave">{plural(c.atendimentos, 'atendimento')}</span>
                  </span>
                  <Badge tom={s?.tom}>{s?.rotulo}</Badge>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {editando && <FormClinica clinica={editando === 'nova' ? null : editando} onFechar={() => setEditando(null)} />}
    </Page>
  );
}
