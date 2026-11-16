import { useState } from 'react';
import {
  Alert, Button, Card, CardBody, EmptyState, Field, Input, LoadingState, Page, PageHeader, useToast,
} from '../../components/ui';
import { dataHora } from '../../lib/format';
import { useConfiguracoes, useSalvarConfiguracao } from './api';

const AJUDA = {
  drive_pasta_raiz_id: 'Cole o link da pasta do Drive institucional (ou só o código dela). O sistema guarda o código.',
  vivver_url: 'Ex.: https://… — abre numa nova aba ao lado do botão "Copiar evolução".',
};

function ItemConfiguracao({ item }) {
  const [valor, setValor] = useState(item.valor || '');
  const [erro, setErro] = useState(null);
  const salvar = useSalvarConfiguracao();
  const toast = useToast();
  const alterado = valor.trim() !== (item.valor || '');

  async function enviar(evento) {
    evento.preventDefault();
    setErro(null);
    try {
      const r = await salvar.mutateAsync({ chave: item.chave, valor });
      setValor(r.data.valor);
      toast.sucesso(r.message);
    } catch (e) {
      setErro(e.porCampo?.valor || e.message);
    }
  }

  return (
    <Card>
      <CardBody>
        <form onSubmit={enviar} className="flex flex-col gap-3">
          <Field rotulo={item.rotulo} erro={erro} ajuda={AJUDA[item.chave] || item.descricao}>
            <Input value={valor} onChange={(e) => setValor(e.target.value)} maxLength={1000} autoComplete="off" spellCheck={false} />
          </Field>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-texto-suave">
              {item.data_hora_alteracao
                ? `Alterado por ${item.alterado_por || '—'} em ${dataHora(item.data_hora_alteracao)}`
                : 'Ainda não configurado.'}
            </p>
            <Button type="submit" carregando={salvar.isPending} disabled={!alterado || !valor.trim()}>Salvar</Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}

export default function ConfiguracoesPage() {
  const consulta = useConfiguracoes();
  const lista = consulta.data || [];

  return (
    <Page>
      <PageHeader titulo="Configurações" descricao="Ajustes gerais da clínica. Cada alteração fica registrada com quem alterou e quando." />
      {consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo" titulo="Não foi possível carregar">{consulta.error.message}</Alert>}
      {consulta.isSuccess && lista.length === 0 && <Card><EmptyState titulo="Nenhuma configuração disponível" /></Card>}
      <div className="flex flex-col gap-4">
        {lista.map((item) => <ItemConfiguracao key={item.chave} item={item} />)}
      </div>
    </Page>
  );
}
