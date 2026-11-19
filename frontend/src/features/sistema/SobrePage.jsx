import { Link } from 'react-router';
import {
  Alert, Button, Card, CardBody, CardHeader, EmptyState, Icone, LoadingState, Page, PageHeader,
} from '../../components/ui';
import { useSessao } from '../auth/sessao';
import {
  Logomarca, linhas, linkChamado, linkWhatsApp, telefoneSuporte, useNomes,
} from './identidade';
import { useConfiguracoesPublicas } from './api';

const APRESENTACAO_PADRAO = 'Sistema desenvolvido como projeto de extensão do curso de Sistemas de Informação da UNIVALE para a Clínica-Escola de Fonoaudiologia.';

function ListaNomes({ titulo, texto }) {
  const nomes = linhas(texto);
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-texto-suave">{titulo}</h3>
      {nomes.length === 0
        ? <p className="text-sm italic text-texto-suave">Ainda não informado em Configurações.</p>
        : <ul className="flex flex-col gap-1">{nomes.map((n) => <li key={n}>{n}</li>)}</ul>}
    </div>
  );
}

/** Sobre o sistema (13.10): marcas, créditos do desenvolvimento e canal de suporte. Todos os usuários logados. */
export default function SobrePage() {
  const { usuario, pode } = useSessao();
  // Suporte e créditos só para quem entrou (configurações públicas); logos e nomes vêm da identidade.
  const consulta = useConfiguracoesPublicas();
  const nomes = useNomes();
  const d = consulta.data || {};
  const chamado = linkChamado(d.suporte_email, usuario);
  const whatsapp = linkWhatsApp(d.suporte_telefone);
  const temSuporte = d.suporte_email || d.suporte_telefone;

  return (
    <Page>
      <PageHeader
        titulo="Sobre o sistema e suporte"
        descricao={`${nomes.aplicacao} · ${nomes.clinica}`}
      />
      {consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo" titulo="Não foi possível carregar">{consulta.error.message}</Alert>}
      {consulta.isSuccess && (
        <div className="flex flex-col gap-4">
          <Card>
            <CardBody>
              <div className="flex flex-col items-center justify-center gap-6 py-2 sm:flex-row sm:gap-12">
                <Logomarca tipo="instituicao" className="h-16 max-w-[12rem]" />
                <Logomarca tipo="curso" className="h-16 max-w-[12rem]" />
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader titulo="Suporte técnico" descricao="Problema no sistema, dúvida de uso ou acesso bloqueado: fale com o responsável técnico." />
            <CardBody>
              {!temSuporte ? (
                <EmptyState titulo="Canal de suporte ainda não configurado" descricao="Peça à coordenação para informar em Configurações → Suporte técnico." />
              ) : (
                <div className="flex flex-col gap-4">
                  <dl className="grid gap-4 sm:grid-cols-3">
                    <div><dt className="text-xs font-medium uppercase tracking-wide text-texto-suave">Responsável</dt><dd className="mt-0.5 font-medium">{d.suporte_responsavel || '—'}</dd></div>
                    <div><dt className="text-xs font-medium uppercase tracking-wide text-texto-suave">E-mail</dt><dd className="mt-0.5 break-all">{d.suporte_email || '—'}</dd></div>
                    <div><dt className="text-xs font-medium uppercase tracking-wide text-texto-suave">Telefone / WhatsApp</dt><dd className="mt-0.5 tabular-nums">{telefoneSuporte(d.suporte_telefone) || '—'}</dd></div>
                  </dl>
                  {d.suporte_horario && <p className="text-sm text-texto-suave">Atendimento: {d.suporte_horario}</p>}
                  <div className="flex flex-wrap gap-2">
                    {chamado && <Button como="a" href={chamado}><Icone nome="notificacoes" /> Abrir chamado por e-mail</Button>}
                    {whatsapp && <Button como="a" variante="secundaria" href={whatsapp} target="_blank" rel="noreferrer">WhatsApp</Button>}
                    {d.suporte_telefone && <Button como="a" variante="secundaria" href={`tel:+55${d.suporte_telefone}`}>Ligar</Button>}
                  </div>
                  <Alert tom="info">O e-mail já vem com seu nome e a tela em que você está. Não escreva nome, CPF ou dados clínicos de pacientes (LGPD): informe só o número do atendimento, se precisar.</Alert>
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader titulo="Créditos do desenvolvimento" />
            <CardBody>
              <p className="mb-5 whitespace-pre-line">{d.creditos_apresentacao || APRESENTACAO_PADRAO}</p>
              <div className="grid gap-6 sm:grid-cols-2">
                <ListaNomes titulo="Professores orientadores" texto={d.creditos_professores} />
                <ListaNomes titulo="Alunos desenvolvedores" texto={d.creditos_alunos} />
              </div>
              {pode('CONFIGURACAO_GERENCIAR') && (
                <p className="mt-5 text-sm text-texto-suave">
                  Para alterar logomarcas, suporte e créditos: <Link to="/sistema/configuracoes" className="font-medium text-primaria hover:underline">Configurações</Link>.
                </p>
              )}
            </CardBody>
          </Card>
        </div>
      )}
    </Page>
  );
}
