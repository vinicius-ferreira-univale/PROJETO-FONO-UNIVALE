import { Badge, Button, Card, CardBody } from '../../components/ui';
import { useTema } from '../../lib/tema';
import { useSaudeApi } from './api';

// Tela provisória: confirma tema e ligação com a API. Vira o painel inicial na etapa 8.9.
export default function InicioPage() {
  const { tema, alternar } = useTema();
  const saude = useSaudeApi();

  const estadoApi = saude.isPending
    ? <Badge>verificando…</Badge>
    : saude.isError
      ? <Badge tom="perigo">fora do ar</Badge>
      : <Badge tom="sucesso">no ar</Badge>;
  const estadoBanco = saude.data?.banco === 'ok'
    ? <Badge tom="sucesso">ok</Badge>
    : saude.data ? <Badge tom="perigo">indisponível</Badge> : <Badge>—</Badge>;

  return (
    <main className="mx-auto flex min-h-tela max-w-xl flex-col justify-center gap-6 px-4 py-10">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-primaria">Clínica-Escola de Fonoaudiologia · UNIVALE</p>
        <h1 className="mt-1 text-3xl font-semibold">APP FONO</h1>
        <p className="mt-2 text-texto-suave">Agenda, prontuário e documentos clínicos com aprovação do professor.</p>
      </div>

      <Card>
        <CardBody className="flex flex-col gap-3">
          <div className="flex items-center justify-between"><span className="text-texto-suave">API</span>{estadoApi}</div>
          <div className="flex items-center justify-between"><span className="text-texto-suave">Banco de dados</span>{estadoBanco}</div>
          <div className="flex items-center justify-between">
            <span className="text-texto-suave">Tema: {tema}</span>
            <Button variante="secundaria" tamanho="sm" onClick={alternar}>Alternar tema</Button>
          </div>
        </CardBody>
      </Card>
    </main>
  );
}
