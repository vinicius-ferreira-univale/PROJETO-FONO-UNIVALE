import { Link } from 'react-router';
import {
  Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, LoadingState, Page, PageHeader,
} from '../../components/ui';
import { useSessao } from '../auth/sessao';
import { useConfiguracoes, useTestarDrive } from './api';
import { ItemConfiguracao } from './ConfiguracoesPage';

/** Passo a passo resumido de cada forma de acesso (detalhes em docs/modulos/m10-midias-drive.md). */
function Roteiro() {
  return (
    <div className="grid gap-4 text-sm md:grid-cols-2">
      <div>
        <p className="mb-1 font-semibold">Conta de serviço (Drive compartilhado)</p>
        <ol className="list-decimal space-y-1 pl-5 text-texto-suave">
          <li>Google Cloud → projeto → ativar a <strong>Google Drive API</strong>.</li>
          <li>Credenciais → Conta de serviço → Chaves → Adicionar chave → <strong>JSON</strong>.</li>
          <li>Num <strong>Drive compartilhado</strong>, dar acesso de Gerente de conteúdo ao e-mail da conta de serviço.</li>
          <li>Aqui: forma = conta de serviço; colar o e-mail e o <strong>JSON inteiro</strong> na chave privada.</li>
        </ol>
      </div>
      <div>
        <p className="mb-1 font-semibold">OAuth (pasta no "Meu Drive" institucional)</p>
        <ol className="list-decimal space-y-1 pl-5 text-texto-suave">
          <li>Google Cloud → ativar a Drive API → tela de consentimento <strong>Interno</strong>.</li>
          <li>ID do cliente OAuth (Aplicativo da Web) com redirecionamento <code className="text-xs">https://developers.google.com/oauthplayground</code>.</li>
          <li>No OAuth Playground (com as suas credenciais), escopo <code className="text-xs">https://www.googleapis.com/auth/drive</code> → gerar o <strong>refresh token</strong>.</li>
          <li>Aqui: forma = OAuth; colar ID, chave secreta e refresh token.</li>
        </ol>
      </div>
    </div>
  );
}

/** Tela Técnico (13.14, ADR-32): credenciais do Google (cifradas no banco), trava de envio real e teste de conexão. */
export default function TecnicoPage() {
  const { pode } = useSessao();
  const consulta = useConfiguracoes();
  const testar = useTestarDrive();
  const itens = (consulta.data || []).filter((i) => i.tecnico);
  const resultado = testar.data?.data;

  return (
    <Page>
      <PageHeader
        titulo="Técnico — Google Drive"
        descricao="Credenciais de acesso ao Google e envio real das mídias. Só o responsável técnico vê esta tela. Mudanças valem na hora, sem reiniciar."
      />
      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader
            titulo="Testar conexão"
            descricao="Usa as credenciais salvas para ler a pasta raiz. Não grava nada no Drive (funciona também no modo de teste)."
            acoes={<Button onClick={() => testar.mutate()} carregando={testar.isPending}>Testar conexão</Button>}
          />
          <CardBody className="flex flex-col gap-3">
            {testar.isError && (
              <Alert tom="perigo" titulo="A conexão falhou">
                {testar.error.message}
                {typeof testar.error.details === 'string' && <span className="mt-1 block font-mono text-xs">{testar.error.details}</span>}
              </Alert>
            )}
            {resultado && (
              <>
                <Alert tom={resultado.avisos.length ? 'alerta' : 'sucesso'} titulo={`Conectado à pasta "${resultado.pasta.nome}"`}>
                  {resultado.pasta.drive_compartilhado ? 'A pasta está num Drive compartilhado.' : 'A pasta está num "Meu Drive".'}
                  {resultado.avisos.map((a) => <span key={a} className="mt-1 block">⚠ {a}</span>)}
                </Alert>
                <p className="flex flex-wrap items-center gap-2 text-sm">
                  Forma de acesso: <Badge tom="primaria">{resultado.modo === 'oauth' ? 'OAuth' : 'Conta de serviço'}</Badge>
                  Envio real: <Badge tom={resultado.escrita_habilitada ? 'sucesso' : 'alerta'}>{resultado.escrita_habilitada ? 'Ligado' : 'Desligado (modo de teste)'}</Badge>
                </p>
              </>
            )}
            {!resultado && !testar.isError && (
              <p className="text-sm text-texto-suave">
                A pasta raiz fica em{' '}
                {pode('CONFIGURACAO_GERENCIAR') ? <Link to="/sistema/configuracoes" className="font-medium text-primaria hover:underline">Configurações → Integrações</Link> : 'Configurações → Integrações'}.
                Ligue o envio real só depois de o teste dar certo.
              </p>
            )}
          </CardBody>
        </Card>

        {consulta.isPending && <LoadingState />}
        {consulta.isError && <Alert tom="perigo" titulo="Não foi possível carregar">{consulta.error.message}</Alert>}
        {consulta.isSuccess && itens.length === 0 && (
          <Card><EmptyState titulo="Configurações técnicas indisponíveis" descricao="A migração 009 ainda não foi executada no banco." /></Card>
        )}
        {itens.length > 0 && (
          <Card>
            <CardHeader titulo="Credenciais e envio real" descricao="Segredos ficam cifrados no banco e nunca aparecem de volta. O que não for preenchido aqui vem do .env do servidor." />
            <CardBody>
              {itens.map((item) => <ItemConfiguracao key={item.chave} item={item} />)}
            </CardBody>
          </Card>
        )}

        <Card retratil chave="tecnico-roteiro" abertoInicial={false}>
          <CardHeader titulo="Como conseguir as credenciais" />
          <CardBody><Roteiro /></CardBody>
        </Card>
      </div>
    </Page>
  );
}
