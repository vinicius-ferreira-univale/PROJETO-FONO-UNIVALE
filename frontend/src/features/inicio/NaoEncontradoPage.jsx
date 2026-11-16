import { Link } from 'react-router';
import { Card, EmptyState, Page } from '../../components/ui';

export default function NaoEncontradoPage() {
  return (
    <Page>
      <Card className="mt-6">
        <EmptyState
          titulo="Página não encontrada"
          descricao="O endereço não existe ou foi alterado."
          acao={<Link to="/" className="font-medium text-primaria hover:underline">Voltar ao início</Link>}
        />
      </Card>
    </Page>
  );
}
