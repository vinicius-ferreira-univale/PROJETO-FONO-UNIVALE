import { Card, EmptyState, Page, PageHeader } from '../../components/ui';

/** Tela que ainda não foi feita: diz em qual etapa do roadmap ela entra. */
export default function EmConstrucaoPage({ titulo, etapa }) {
  return (
    <Page>
      <PageHeader titulo={titulo} />
      <Card>
        <EmptyState titulo="Tela em construção" descricao={`Esta tela entra na etapa ${etapa} do roadmap.`} />
      </Card>
    </Page>
  );
}
