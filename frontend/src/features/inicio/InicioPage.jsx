import { Badge, Card, CardBody, CardHeader, Page, PageHeader } from '../../components/ui';
import { useSaudeApi } from './api';

// Tela provisória: confirma a ligação com a API e o banco. Vira o painel por perfil na etapa 8.9.
export default function InicioPage() {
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
    <Page>
      <PageHeader titulo="Início" descricao="Clínica-Escola de Fonoaudiologia · UNIVALE" />
      <Card className="max-w-md">
        <CardHeader titulo="Situação do sistema" />
        <CardBody className="flex flex-col gap-3">
          <div className="flex items-center justify-between"><span className="text-texto-suave">API</span>{estadoApi}</div>
          <div className="flex items-center justify-between"><span className="text-texto-suave">Banco de dados</span>{estadoBanco}</div>
        </CardBody>
      </Card>
    </Page>
  );
}
