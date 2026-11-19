import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import {
  AcoesLinha, Alert, Badge, BarraFiltros, Button, Card, Cartoes, Confirmar, Detalhes, EmptyState, Field, Icone, Input,
  LoadingState, Modal, Page, PageHeader, Paginacao, ResumoLista, Tabela, textoResumo, useToast, useVisaoLista,
} from '../../components/ui';
import { SITUACAO_CADASTRO } from '../../lib/dominio';
import { cpf, data, plural, prontuario, telefone, texto } from '../../lib/format';
import { useAtrasado } from '../../lib/useAtrasado';
import { useListaResponsaveis, useResponsavel, useSalvarResponsavel } from './api';
import { BotaoWhatsApp } from '../sistema/whatsapp';

const VAZIO = { nome_completo: '', cpf: '', data_nascimento: '', whatsapp: '', telefone: '', email: '' };

function FormResponsavel({ responsavel, onFechar }) {
  const [dados, setDados] = useState(() => Object.fromEntries(Object.keys(VAZIO).map((k) => [k, responsavel?.[k] ?? ''])));
  const [erro, setErro] = useState(null);
  const salvar = useSalvarResponsavel();
  const toast = useToast();
  const porCampo = erro?.porCampo || {};
  const campo = (nome) => ({ value: dados[nome], onChange: (e) => setDados((d) => ({ ...d, [nome]: e.target.value })) });

  async function enviar(evento) {
    evento.preventDefault();
    setErro(null);
    try {
      const r = await salvar.mutateAsync({ id: responsavel?.id_responsavel, dados });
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
      titulo={responsavel ? 'Editar responsável' : 'Novo responsável'}
      tamanho="lg"
      rodape={(<><Button variante="secundaria" onClick={onFechar}>Cancelar</Button><Button type="submit" form="form-responsavel" carregando={salvar.isPending}>Salvar</Button></>)}
    >
      <form id="form-responsavel" onSubmit={enviar} className="grid gap-4 sm:grid-cols-2">
        {erro && !Object.keys(porCampo).length && <Alert tom="perigo" className="sm:col-span-2">{erro.message}</Alert>}
        <Field rotulo="Nome completo" obrigatorio erro={porCampo.nome_completo} className="sm:col-span-2">
          <Input {...campo('nome_completo')} maxLength={100} autoFocus />
        </Field>
        <Field rotulo="WhatsApp" erro={porCampo.whatsapp} ajuda="Com DDD, só números."><Input {...campo('whatsapp')} inputMode="numeric" maxLength={11} /></Field>
        <Field rotulo="Telefone" erro={porCampo.telefone}><Input {...campo('telefone')} inputMode="numeric" maxLength={11} /></Field>
        <Field rotulo="CPF" erro={porCampo.cpf}><Input {...campo('cpf')} inputMode="numeric" maxLength={11} /></Field>
        <Field rotulo="Nascimento" erro={porCampo.data_nascimento}><Input type="date" {...campo('data_nascimento')} /></Field>
        <Field rotulo="E-mail" erro={porCampo.email} className="sm:col-span-2"><Input type="email" {...campo('email')} maxLength={100} /></Field>
        {!responsavel && (
          <p className="text-sm text-texto-suave sm:col-span-2">Para ligar o responsável a um paciente, use a ficha do paciente (seção Responsáveis).</p>
        )}
      </form>
    </Modal>
  );
}

/** Ver: dados + pacientes vinculados (com link para a ficha). Abrir grava VIEW na auditoria (LGPD). */
function VerResponsavel({ id, onEditar, onFechar }) {
  const consulta = useResponsavel(id);
  const r = consulta.data;
  return (
    <Modal
      aberto
      onFechar={onFechar}
      titulo={r?.nome_completo || 'Responsável'}
      tamanho="lg"
      rodape={(<><Button variante="secundaria" onClick={onFechar}>Fechar</Button>{r && <Button onClick={() => onEditar(r)}><Icone nome="editar" /> Editar</Button>}</>)}
    >
      {consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo">{consulta.error.message}</Alert>}
      {r && (
        <div className="flex flex-col gap-5">
          <Detalhes itens={[
            { rotulo: 'Situação', valor: <Badge tom={SITUACAO_CADASTRO[r.situacao]?.tom}>{SITUACAO_CADASTRO[r.situacao]?.rotulo}</Badge> },
            { rotulo: 'CPF', valor: cpf(r.cpf) },
            { rotulo: 'WhatsApp', valor: <BotaoWhatsApp numero={r.whatsapp} destinatario={r.nome_completo} /> },
            { rotulo: 'Telefone', valor: telefone(r.telefone) },
            { rotulo: 'E-mail', valor: texto(r.email) },
            { rotulo: 'Nascimento', valor: r.data_nascimento ? data(r.data_nascimento) : '—' },
          ]}
          />
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-texto-suave">Pacientes vinculados</p>
            {r.pacientes.length === 0 ? <p className="text-sm text-texto-suave">Nenhum paciente vinculado.</p> : (
              <ul className="divide-y divide-borda rounded-xl border border-borda">
                {r.pacientes.map((p) => (
                  <li key={p.id_responsavel_paciente} className="flex items-center justify-between gap-3 px-4 py-2.5">
                    <Link to={`/pacientes/${p.id_paciente}`} className="font-medium text-primaria hover:underline">{p.nome_completo}</Link>
                    <span className="text-sm text-texto-suave">{texto(p.grau_parentesco)} · Pront. {prontuario(p.cod_prontuario)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}

function MudarSituacao({ responsavel, onFechar }) {
  const salvar = useSalvarResponsavel();
  const toast = useToast();
  const inativar = responsavel.situacao === 'ATIVO';
  async function confirmar() {
    try {
      const r = await salvar.mutateAsync({ id: responsavel.id_responsavel, dados: { situacao: inativar ? 'INATIVO' : 'ATIVO' } });
      toast.sucesso(r.message);
      onFechar();
    } catch (e) {
      toast.erro(e.message);
    }
  }
  return (
    <Confirmar
      titulo={inativar ? `Inativar ${responsavel.nome_completo}?` : `Reativar ${responsavel.nome_completo}?`}
      mensagem={inativar ? 'O cadastro fica marcado como inativo. Os vínculos com os pacientes e o histórico continuam, e você pode reativar quando quiser.' : 'O cadastro volta a ficar ativo.'}
      rotuloConfirmar={inativar ? 'Inativar' : 'Reativar'}
      perigo={inativar}
      carregando={salvar.isPending}
      onConfirmar={confirmar}
      onFechar={onFechar}
    />
  );
}

/** Responsáveis (12.4): cadastro próprio; o vínculo com o paciente continua na ficha do paciente. */
export default function ResponsaveisPage() {
  const [params, setParams] = useSearchParams();
  const [busca, setBusca] = useState(params.get('busca') || '');
  const buscaAtrasada = useAtrasado(busca.trim());
  const pagina = Number(params.get('pagina')) || 1;
  const consulta = useListaResponsaveis({ busca: buscaAtrasada || undefined, pagina, porPagina: 20 });
  const lista = consulta.data?.data || [];
  const meta = consulta.data?.meta;
  const [visao, setVisao] = useVisaoLista('responsaveis');
  const [janela, setJanela] = useState(null); // { tipo: 'novo' | 'ver' | 'editar' | 'situacao', responsavel? }
  const fechar = () => setJanela(null);

  function mudarPagina(p) {
    const novos = new URLSearchParams(params);
    novos.set('pagina', String(p));
    setParams(novos, { replace: true });
  }

  const situacao = (r) => <Badge tom={SITUACAO_CADASTRO[r.situacao]?.tom}>{SITUACAO_CADASTRO[r.situacao]?.rotulo}</Badge>;
  const acoes = (r) => (
    <AcoesLinha
      nome={r.nome_completo}
      onVer={() => setJanela({ tipo: 'ver', responsavel: r })}
      onEditar={() => setJanela({ tipo: 'editar', responsavel: r })}
      onInativar={r.situacao === 'ATIVO' ? () => setJanela({ tipo: 'situacao', responsavel: r }) : undefined}
      onReativar={r.situacao !== 'ATIVO' ? () => setJanela({ tipo: 'situacao', responsavel: r }) : undefined}
    />
  );
  const colunas = [
    { titulo: 'Nome', render: (r) => <span className="font-medium">{r.nome_completo}</span> },
    { titulo: 'WhatsApp', render: (r) => <BotaoWhatsApp numero={r.whatsapp} destinatario={r.nome_completo} /> },
    { titulo: 'Pacientes', render: (r) => <Badge tom="primaria">{plural(r.pacientes, 'paciente')}</Badge> },
    { titulo: 'Situação', render: situacao },
    { titulo: 'Ações', render: acoes, direita: true, className: 'w-36' },
  ];

  return (
    <Page largura="larga">
      <PageHeader
        titulo="Responsáveis"
        descricao="Pais, mães e outros responsáveis pelos pacientes."
        acoes={<Button onClick={() => setJanela({ tipo: 'novo' })}><Icone nome="adicionar" /> Novo responsável</Button>}
      />
      <BarraFiltros
        busca={busca}
        onBusca={(v) => { setBusca(v); setParams(v.trim() ? { busca: v.trim() } : {}, { replace: true }); }}
        placeholder="Nome, CPF ou telefone"
        temFiltro={Boolean(busca)}
        onLimpar={() => { setBusca(''); setParams({}, { replace: true }); }}
        resumo={textoResumo(meta?.total, 'responsável', 'responsáveis', consulta.isFetching)}
        visao={visao}
        onVisao={setVisao}
      />
      {consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo" titulo="Não foi possível carregar">{consulta.error.message}</Alert>}
      {consulta.isSuccess && lista.length === 0 && <Card><EmptyState titulo={busca ? 'Ninguém encontrado' : 'Nenhum responsável cadastrado'} /></Card>}
      {lista.length > 0 && (
        <>
          <div className={visao === 'lista' ? 'hidden md:block' : 'hidden'}>
            <Tabela colunas={colunas} linhas={lista} chave="id_responsavel" onLinha={(r) => setJanela({ tipo: 'ver', responsavel: r })} />
          </div>
          <div className={visao === 'lista' ? 'md:hidden' : ''}>
            <Cartoes
              linhas={lista}
              chave="id_responsavel"
              onLinha={(r) => setJanela({ tipo: 'ver', responsavel: r })}
              acoes={acoes}
              render={(r) => (
                <>
                  <span className="flex items-start justify-between gap-2"><span className="font-medium">{r.nome_completo}</span>{situacao(r)}</span>
                  <span className="mt-1 block text-sm text-texto-suave">{telefone(r.whatsapp)} · {plural(r.pacientes, 'paciente')}</span>
                </>
              )}
            />
          </div>
          <Paginacao meta={meta} onPagina={mudarPagina} />
        </>
      )}
      {janela?.tipo === 'ver' && (
        <VerResponsavel id={janela.responsavel.id_responsavel} onEditar={(r) => setJanela({ tipo: 'editar', responsavel: r })} onFechar={fechar} />
      )}
      {(janela?.tipo === 'novo' || janela?.tipo === 'editar') && <FormResponsavel responsavel={janela.responsavel || null} onFechar={fechar} />}
      {janela?.tipo === 'situacao' && <MudarSituacao responsavel={janela.responsavel} onFechar={fechar} />}
    </Page>
  );
}
