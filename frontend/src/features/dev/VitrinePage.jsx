import { useState } from 'react';
import { useTema } from '../../lib/tema';
import { SITUACAO_DOCUMENTO } from '../../lib/dominio';
import {
  Alert, Badge, BadgeSituacao, Button, Card, CardBody, CardHeader, Checkbox, EmptyState, Field, Input,
  LoadingState, Modal, PageHeader, Select, Textarea, useToast,
} from '../../components/ui';

// Vitrine dos componentes base (só em desenvolvimento: /vitrine). Serve para conferir visual e tema.
export default function VitrinePage() {
  const { tema, alternar } = useTema();
  const [nome, setNome] = useState('');
  const [modalAberto, setModalAberto] = useState(false);
  const toast = useToast();

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8">
      <PageHeader
        titulo="Vitrine de componentes"
        descricao="Só em desenvolvimento. Confira no claro, no escuro e em 360 px."
        acoes={<Button variante="secundaria" tamanho="sm" onClick={alternar}>Tema: {tema}</Button>}
      />

      <Card>
        <CardHeader titulo="Botões" descricao="Variantes e tamanhos" />
        <CardBody className="flex flex-wrap gap-2">
          <Button>Primária</Button>
          <Button variante="secundaria">Secundária</Button>
          <Button variante="fantasma">Fantasma</Button>
          <Button variante="perigo">Perigo</Button>
          <Button carregando>Salvando</Button>
          <Button disabled>Desabilitado</Button>
          <Button tamanho="sm">Pequeno</Button>
          <Button tamanho="lg">Grande</Button>
          <Button bloco className="sm:w-auto">Bloco no celular</Button>
        </CardBody>
      </Card>

      <Card>
        <CardHeader titulo="Campos" acoes={<Badge tom="info">Formulário</Badge>} />
        <CardBody className="grid gap-4 sm:grid-cols-2">
          <Field rotulo="Nome completo" obrigatorio ajuda="Como está no documento.">
            <Input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Maria da Silva" />
          </Field>
          <Field rotulo="CPF" erro="CPF deve ter 11 dígitos.">
            <Input inputMode="numeric" defaultValue="123" />
          </Field>
          <Field rotulo="Clínica">
            <Select vazio="Selecione…" opcoes={[{ valor: 1, rotulo: 'Voz' }, { valor: 2, rotulo: 'Linguagem Infantil' }]} />
          </Field>
          <Field rotulo="Desabilitado">
            <Input disabled value="Somente leitura" readOnly />
          </Field>
          <Field rotulo="Evolução" className="sm:col-span-2">
            <Textarea placeholder="Relato do atendimento…" />
          </Field>
          <Checkbox rotulo="Falta justificada" />
        </CardBody>
      </Card>

      <Card>
        <CardHeader titulo="Etiquetas" />
        <CardBody className="flex flex-wrap gap-2">
          {['neutro', 'primaria', 'sucesso', 'alerta', 'perigo', 'info'].map((tom) => (
            <Badge key={tom} tom={tom}>{tom}</Badge>
          ))}
          {Object.keys(SITUACAO_DOCUMENTO).map((s) => (
            <BadgeSituacao key={s} situacao={s} />
          ))}
        </CardBody>
      </Card>

      <Card>
        <CardHeader titulo="Avisos e estados" />
        <CardBody className="flex flex-col gap-3">
          <Alert tom="alerta" titulo="2 faltas não justificadas neste semestre">O limite interno é 3; a decisão é da clínica.</Alert>
          <Alert tom="perigo" titulo="Não foi possível salvar">Este paciente já tem um aluno responsável atual.</Alert>
          <Alert tom="sucesso">Evolução aprovada.</Alert>
          <LoadingState />
          <EmptyState titulo="Nenhum paciente encontrado" descricao="Confira a busca ou cadastre um paciente novo." acao={<Button tamanho="sm">Novo paciente</Button>} />
        </CardBody>
      </Card>

      <Card>
        <CardHeader titulo="Janela e mensagens" />
        <CardBody className="flex flex-wrap gap-2">
          <Button onClick={() => setModalAberto(true)}>Abrir janela</Button>
          <Button variante="secundaria" onClick={() => toast.sucesso('Paciente salvo.')}>Mensagem de sucesso</Button>
          <Button variante="secundaria" onClick={() => toast.erro('Não foi possível salvar. Tente de novo.')}>Mensagem de erro</Button>
        </CardBody>
      </Card>

      <Modal
        aberto={modalAberto}
        onFechar={() => setModalAberto(false)}
        titulo="Registrar falta"
        descricao="Atendimento de 12/11 às 15:00"
        rodape={(
          <>
            <Button variante="secundaria" onClick={() => setModalAberto(false)}>Cancelar</Button>
            <Button onClick={() => { setModalAberto(false); toast.sucesso('Falta registrada.'); }}>Registrar</Button>
          </>
        )}
      >
        <div className="flex flex-col gap-4">
          <Checkbox rotulo="Falta justificada (ex.: atestado)" />
          <Field rotulo="Justificativa"><Textarea rows={3} /></Field>
        </div>
      </Modal>
    </main>
  );
}
