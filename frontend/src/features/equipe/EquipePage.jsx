import { useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  AcoesLinha, Alert, AlternarVisao, Badge, BarraFiltros, Button, Card, Cartoes, Confirmar, EmptyState, Field, Icone, Input, LoadingState, Modal, Page, PageHeader,
  Paginacao, ResumoLista, Select, Tabela, useToast, useVisaoLista,
} from '../../components/ui';
import { PERFIL, SITUACAO_USUARIO, opcoes, rotulo } from '../../lib/dominio';
import { cpf, dataHora, telefone, texto } from '../../lib/format';
import { useAtrasado } from '../../lib/useAtrasado';
import { useSessao } from '../auth/sessao';
import { useEquipe, useMembro, useRedefinirSenha, useSituacaoMembro } from './api';
import { MembroForm } from './MembroForm';

const TIPOS = ['PROFESSOR', 'ALUNO', 'FUNCIONARIO'];
// Atalhos do menu (Alunos, Professores, Secretaria) abrem esta tela já filtrada.
const TITULOS = {
  ALUNO: { titulo: 'Alunos', descricao: 'Alunos extensionistas com acesso ao sistema.', novo: 'Novo aluno' },
  PROFESSOR: { titulo: 'Professores', descricao: 'Professores supervisores e coordenação.', novo: 'Novo professor' },
  FUNCIONARIO: { titulo: 'Secretaria', descricao: 'Secretaria e demais colaboradores.', novo: 'Novo funcionário' },
};
const IDENTIFICADOR = { PROFESSOR: 'CRFa', ALUNO: 'RA', FUNCIONARIO: 'Cargo' };

function Situacao({ valor }) {
  const s = SITUACAO_USUARIO[valor];
  return <Badge tom={s?.tom}>{s?.rotulo ?? valor}</Badge>;
}

function RedefinirSenha({ membro, onFechar }) {
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState(null);
  const redefinir = useRedefinirSenha();
  const toast = useToast();
  async function enviar(evento) {
    evento.preventDefault();
    setErro(null);
    try {
      const r = await redefinir.mutateAsync({ tipo: membro.tipo, id: membro.id, senha });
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
      titulo="Redefinir senha"
      descricao={membro.nome_completo}
      tamanho="sm"
      rodape={(<><Button variante="secundaria" onClick={onFechar}>Cancelar</Button><Button type="submit" form="form-senha" carregando={redefinir.isPending}>Redefinir</Button></>)}
    >
      <form id="form-senha" onSubmit={enviar}>
        {erro && !erro.porCampo?.senha && <Alert tom="perigo" className="mb-3">{erro.message}</Alert>}
        <Field rotulo="Nova senha" obrigatorio erro={erro?.porCampo?.senha} ajuda="Pelo menos 8 caracteres. Entregue à pessoa e peça para trocar em Minha conta.">
          <Input type="text" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="new-password" autoFocus />
        </Field>
      </form>
    </Modal>
  );
}

/** Ficha do membro: dados, acesso (ativar/inativar/bloquear) e senha (RF03, RF05). */
function FichaMembro({ item, inicial = null, onFechar }) {
  const { usuario, pode } = useSessao();
  const podeGerenciar = pode('USUARIO_GERENCIAR'); // quem só consulta (EQUIPE_VER) vê os dados, sem botões
  const consulta = useMembro(item.tipo, item.id);
  const situacao = useSituacaoMembro();
  const toast = useToast();
  const [janela, setJanela] = useState(inicial); // 'editar' | 'senha'
  const m = consulta.data;
  const proprio = m?.id_pessoa === usuario.id_pessoa;

  async function mudar(nova) {
    try {
      const r = await situacao.mutateAsync({ tipo: m.tipo, id: m.id, situacao: nova });
      toast.sucesso(r.message);
    } catch (e) {
      toast.erro(e.message);
    }
  }

  if (janela === 'editar') {
    if (!m) return <Modal aberto onFechar={onFechar} titulo={item.nome_completo}><LoadingState /></Modal>;
    // Aberta pelo lápis da lista: ao fechar o formulário, volta para a lista.
    return <MembroForm membro={m} onFechar={inicial === 'editar' ? onFechar : () => setJanela(null)} />;
  }
  if (janela === 'senha') return <RedefinirSenha membro={m} onFechar={() => setJanela(null)} />;

  return (
    <Modal aberto onFechar={onFechar} titulo={item.nome_completo} descricao={rotulo(PERFIL, item.tipo)}>
      {consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo">{consulta.error.message}</Alert>}
      {m && (
        <div className="flex flex-col gap-4">
          <dl className="grid gap-3 text-[15px] sm:grid-cols-2">
            <div><dt className="text-xs uppercase text-texto-suave">Acesso</dt><dd><Situacao valor={m.situacao} />{Boolean(m.coordenador) && <Badge tom="primaria" className="ml-1">Coordenação</Badge>}</dd></div>
            <div><dt className="text-xs uppercase text-texto-suave">{IDENTIFICADOR[m.tipo]}</dt><dd>{texto(m.ra || m.registro_crfa || m.cargo)}</dd></div>
            <div><dt className="text-xs uppercase text-texto-suave">E-mail de login</dt><dd className="break-all">{m.email_login}</dd></div>
            <div><dt className="text-xs uppercase text-texto-suave">Último acesso</dt><dd>{m.ultimo_acesso ? dataHora(m.ultimo_acesso) : 'Nunca entrou'}</dd></div>
            <div><dt className="text-xs uppercase text-texto-suave">CPF</dt><dd>{cpf(m.cpf)}</dd></div>
            <div><dt className="text-xs uppercase text-texto-suave">Telefone</dt><dd>{telefone(m.telefone)}</dd></div>
          </dl>
          {podeGerenciar && (
          <div className="flex flex-wrap gap-2 border-t border-borda pt-4">
            <Button variante="secundaria" onClick={() => setJanela('editar')}>Editar</Button>
            <Button variante="secundaria" onClick={() => setJanela('senha')}>Redefinir senha</Button>
            {!proprio && m.situacao !== 'ATIVO' && <Button variante="secundaria" onClick={() => mudar('ATIVO')} carregando={situacao.isPending}>Reativar acesso</Button>}
            {!proprio && m.situacao === 'ATIVO' && <Button variante="fantasma" onClick={() => mudar('INATIVO')} carregando={situacao.isPending}>Inativar</Button>}
            {!proprio && m.situacao !== 'BLOQUEADO' && <Button variante="perigo" onClick={() => mudar('BLOQUEADO')} carregando={situacao.isPending}>Bloquear</Button>}
          </div>
          )}
          {podeGerenciar && proprio && <p className="text-sm text-texto-suave">Este é o seu cadastro: você não pode inativar ou bloquear o próprio acesso.</p>}
        </div>
      )}
    </Modal>
  );
}

/** Lixeira da lista = inativar o acesso (ADR-19); seta circular = reativar. */
function MudarAcesso({ membro, onFechar }) {
  const situacao = useSituacaoMembro();
  const toast = useToast();
  const inativar = membro.situacao === 'ATIVO';
  async function confirmar() {
    try {
      const r = await situacao.mutateAsync({ tipo: membro.tipo, id: membro.id, situacao: inativar ? 'INATIVO' : 'ATIVO' });
      toast.sucesso(r.message);
      onFechar();
    } catch (e) {
      toast.erro(e.message);
    }
  }
  return (
    <Confirmar
      titulo={inativar ? `Inativar o acesso de ${membro.nome_completo}?` : `Reativar o acesso de ${membro.nome_completo}?`}
      mensagem={inativar
        ? 'A pessoa não consegue mais entrar no sistema. O histórico (atendimentos, documentos) continua, e você pode reativar quando quiser.'
        : 'A pessoa volta a entrar no sistema com a senha atual.'}
      rotuloConfirmar={inativar ? 'Inativar' : 'Reativar'}
      perigo={inativar}
      carregando={situacao.isPending}
      onConfirmar={confirmar}
      onFechar={onFechar}
    />
  );
}

/** Equipe (RF06): professores, alunos e funcionários com login. */
export default function EquipePage() {
  const [params, setParams] = useSearchParams();
  const [busca, setBusca] = useState(params.get('busca') || '');
  const buscaAtrasada = useAtrasado(busca.trim());
  const tipo = params.get('tipo') || '';
  const situacao = params.get('situacao') || '';
  const pagina = Number(params.get('pagina')) || 1;
  const [visao, setVisao] = useVisaoLista('equipe');
  const { usuario, pode } = useSessao();
  const podeGerenciar = pode('USUARIO_GERENCIAR'); // professores só consultam (EQUIPE_VER, ADR-22)
  // ?novo=1 (botão "Novo aluno" do dashboard) já abre o cadastro.
  const [janela, setJanela] = useState(() => (params.get('novo') && pode('USUARIO_GERENCIAR') ? { tipo: 'novo' } : null)); // { tipo: 'ver' | 'editar' | 'acesso', membro } | { tipo: 'novo' }
  const fechar = () => setJanela(null);
  const abrir = (m) => setJanela({ tipo: 'ver', membro: m });

  const consulta = useEquipe({ busca: buscaAtrasada || undefined, tipo: tipo || undefined, situacao: situacao || undefined, pagina, porPagina: 20 });
  const lista = consulta.data?.data || [];
  const meta = consulta.data?.meta;
  const temFiltro = Boolean(busca || tipo || situacao);

  function mudar(chave, valor) {
    const novos = new URLSearchParams(params);
    if (valor) novos.set(chave, valor); else novos.delete(chave);
    if (chave !== 'pagina') novos.delete('pagina');
    setParams(novos, { replace: true });
  }

  const acoes = (m) => {
    const proprio = m.id_pessoa === usuario.id_pessoa; // ninguém inativa o próprio acesso
    return (
      <AcoesLinha
        nome={m.nome_completo}
        onVer={() => abrir(m)}
        onEditar={podeGerenciar ? () => setJanela({ tipo: 'editar', membro: m }) : undefined}
        onInativar={podeGerenciar && !proprio && m.situacao === 'ATIVO' ? () => setJanela({ tipo: 'acesso', membro: m }) : undefined}
        onReativar={podeGerenciar && !proprio && m.situacao !== 'ATIVO' ? () => setJanela({ tipo: 'acesso', membro: m }) : undefined}
      />
    );
  };
  const colunas = [
    { titulo: 'Nome', render: (m) => <span className="font-medium">{m.nome_completo}</span> },
    { titulo: 'Tipo', render: (m) => <>{rotulo(PERFIL, m.tipo)}{m.coordenador && <Badge tom="primaria" className="ml-1">Coord.</Badge>}</> },
    { titulo: 'RA / CRFa / Cargo', render: (m) => texto(m.identificador) },
    { titulo: 'E-mail de login', render: (m) => m.email_login, className: 'hidden xl:table-cell' },
    { titulo: 'Acesso', render: (m) => <Situacao valor={m.situacao} /> },
    { titulo: 'Ações', render: (m) => acoes(m), direita: true, className: 'w-36' },
  ];
  const cartao = (m) => (
    <>
      <span className="flex items-start justify-between gap-2">
        <span className="font-medium">{m.nome_completo}</span>
        <Situacao valor={m.situacao} />
      </span>
      <span className="mt-1 block text-sm text-texto-suave">{rotulo(PERFIL, m.tipo)} · {texto(m.identificador)}</span>
    </>
  );

  return (
    <Page largura="larga">
      <PageHeader
        titulo={TITULOS[tipo]?.titulo || 'Toda a equipe'}
        descricao={TITULOS[tipo]?.descricao || 'Professores, alunos e secretaria com acesso ao sistema.'}
        acoes={podeGerenciar && <Button onClick={() => setJanela({ tipo: 'novo' })}><Icone nome="adicionar" /> {TITULOS[tipo]?.novo || 'Novo cadastro'}</Button>}
      />
      <BarraFiltros
        busca={busca}
        onBusca={(v) => { setBusca(v); mudar('busca', v.trim()); }}
        placeholder="Nome, e-mail, RA ou CPF"
        temFiltro={temFiltro}
        onLimpar={() => { setBusca(''); setParams({}, { replace: true }); }}
      >
        <Select aria-label="Tipo" vazio="Todos os tipos" opcoes={TIPOS.map((t) => ({ valor: t, rotulo: PERFIL[t].rotulo }))} value={tipo} onChange={(e) => mudar('tipo', e.target.value)} className="sm:w-48" />
        <Select aria-label="Acesso" vazio="Qualquer acesso" opcoes={opcoes(SITUACAO_USUARIO)} value={situacao} onChange={(e) => mudar('situacao', e.target.value)} className="sm:w-48" />
      </BarraFiltros>
      <ResumoLista total={meta?.total} singular="cadastro" plural="cadastros" carregando={consulta.isFetching}>
        <AlternarVisao visao={visao} onMudar={setVisao} />
      </ResumoLista>
      {consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo" titulo="Não foi possível carregar">{consulta.error.message}</Alert>}
      {consulta.isSuccess && lista.length === 0 && <Card><EmptyState titulo={temFiltro ? 'Ninguém encontrado' : 'Nenhum cadastro'} /></Card>}
      {lista.length > 0 && (
        <>
          <div className={visao === 'lista' ? 'hidden lg:block' : 'hidden'}>
            <Tabela colunas={colunas} linhas={lista.map((m) => ({ ...m, chave: `${m.tipo}-${m.id}` }))} chave="chave" onLinha={abrir} />
          </div>
          <div className={visao === 'lista' ? 'lg:hidden' : ''}>
            <Cartoes linhas={lista.map((m) => ({ ...m, chave: `${m.tipo}-${m.id}` }))} chave="chave" onLinha={abrir} acoes={acoes} render={cartao} />
          </div>
          <Paginacao meta={meta} onPagina={(p) => mudar('pagina', String(p))} />
        </>
      )}
      {janela?.tipo === 'ver' && <FichaMembro item={janela.membro} onFechar={fechar} />}
      {janela?.tipo === 'editar' && <FichaMembro item={janela.membro} inicial="editar" onFechar={fechar} />}
      {janela?.tipo === 'acesso' && <MudarAcesso membro={janela.membro} onFechar={fechar} />}
      {janela?.tipo === 'novo' && <MembroForm tipoInicial={tipo || undefined} onFechar={fechar} />}
    </Page>
  );
}
