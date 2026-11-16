import { useState } from 'react';
import { useTema } from '../../lib/tema';
import { SITUACAO_DOCUMENTO } from '../../lib/dominio';
import {
  Badge, BadgeSituacao, Button, Card, CardBody, CardHeader, Checkbox, Field, Input, Select, Textarea,
} from '../../components/ui';

// Vitrine dos componentes base (só em desenvolvimento: /vitrine). Serve para conferir visual e tema.
export default function VitrinePage() {
  const { tema, alternar } = useTema();
  const [nome, setNome] = useState('');

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Vitrine de componentes</h1>
        <Button variante="secundaria" tamanho="sm" onClick={alternar}>Tema: {tema}</Button>
      </div>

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
    </main>
  );
}
