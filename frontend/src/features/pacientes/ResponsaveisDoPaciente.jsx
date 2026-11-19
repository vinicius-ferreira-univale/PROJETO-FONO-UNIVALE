import { useState } from 'react';
import {
  Alert, Button, Card, CardHeader, EmptyState, Field, Icone, Input, Modal, SeletorRegistros, Select, Textarea, useToast,
} from '../../components/ui';
import { cn } from '../../lib/cn';
import { GRAUS_PARENTESCO } from '../../lib/dominio';
import { cpf, telefone, texto } from '../../lib/format';
import { useAtrasado } from '../../lib/useAtrasado';
import { useSessao } from '../auth/sessao';
import { useListaResponsaveis, useVinculosResponsavel } from './api';
import { BotaoWhatsApp } from '../sistema/whatsapp';

/** Opções do select; um valor antigo fora da lista (texto livre de antes da 12.15) continua aparecendo. */
const opcoesParentesco = (atual) => [...GRAUS_PARENTESCO, ...(atual && !GRAUS_PARENTESCO.includes(atual) ? [atual] : [])]
  .map((g) => ({ valor: g, rotulo: g }));

function SelectParentesco({ valor, onMudar, invalido, ...props }) {
  return (
    <Select value={valor} onChange={(e) => onMudar(e.target.value)} vazio="Escolha…" opcoes={opcoesParentesco(valor)} invalido={invalido} {...props} />
  );
}

function CampoParentesco({ valor, onMudar, erro }) {
  return (
    <Field rotulo="Grau de parentesco" erro={erro}>
      <SelectParentesco valor={valor} onMudar={onMudar} invalido={Boolean(erro)} />
    </Field>
  );
}

const contato = (r) => [r.cpf && `CPF ${cpf(r.cpf)}`, r.whatsapp && telefone(r.whatsapp)].filter(Boolean).join(' · ') || 'Sem CPF e telefone';

/** Janela de listagem dos responsáveis cadastrados (filtro por nome); clicar adiciona e fecha. */
function EscolherResponsavel({ bloqueados, onEscolher, onNovo, onFechar }) {
  const [busca, setBusca] = useState('');
  const termo = useAtrasado(busca.trim());
  const consulta = useListaResponsaveis({ busca: termo || undefined, porPagina: 100 });
  const itens = (consulta.data?.data || []).filter((r) => r.situacao === 'ATIVO');
  const total = consulta.data?.meta?.total;
  return (
    <SeletorRegistros
      titulo="Escolher responsável"
      descricao="Clique no responsável para adicioná-lo. Pode adicionar mais de um."
      busca={busca}
      onBusca={setBusca}
      placeholder="Filtrar por nome, CPF ou telefone…"
      itens={itens}
      carregando={consulta.isFetching}
      erro={consulta.isError ? consulta.error.message : null}
      chave="id_responsavel"
      principal={(r) => r.nome_completo}
      detalhe={contato}
      jaEscolhido={(r) => bloqueados.includes(r.id_responsavel)}
      vazio={termo ? 'Ninguém encontrado com esse nome.' : 'Nenhum responsável cadastrado.'}
      aviso={total > 100 ? `Mostrando 100 de ${total}. Digite parte do nome para achar os outros.` : undefined}
      acaoExtra={<Button variante="fantasma" onClick={onNovo}><Icone nome="adicionar" /> Cadastrar novo</Button>}
      onEscolher={onEscolher}
      onFechar={onFechar}
    />
  );
}

/** Janela: escolher responsáveis já cadastrados (um ou mais) OU cadastrar um novo, e ligar ao paciente. */
function VincularResponsavel({ paciente, onFechar }) {
  const [modo, setModo] = useState('existente');
  const [escolhendo, setEscolhendo] = useState(false);
  const [escolhidos, setEscolhidos] = useState([]); // [{ responsavel, grau_parentesco, erro? }]
  const [novo, setNovo] = useState({ nome_completo: '', cpf: '', whatsapp: '', telefone: '', email: '' });
  const [parentesco, setParentesco] = useState('');
  const [observacao, setObservacao] = useState('');
  const [erro, setErro] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const { vincular } = useVinculosResponsavel(paciente.id_paciente);
  const toast = useToast();
  const porCampo = erro?.porCampo || {};
  const jaVinculados = (paciente.responsaveis || []).map((r) => r.id_responsavel);
  const bloqueados = [...jaVinculados, ...escolhidos.map((e) => e.responsavel.id_responsavel)];

  async function salvar() {
    setErro(null);
    setSalvando(true);
    if (modo === 'novo') {
      try {
        const r = await vincular.mutateAsync({ grau_parentesco: parentesco, observacao, novo });
        toast.sucesso(r.message);
        onFechar();
      } catch (e) {
        setErro(e);
      } finally {
        setSalvando(false);
      }
      return;
    }
    // Um vínculo por responsável escolhido; os que deram certo saem da lista, os com erro ficam para corrigir.
    const restantes = [];
    let feitos = 0;
    for (const item of escolhidos) {
      try {
        await vincular.mutateAsync({ id_responsavel: item.responsavel.id_responsavel, grau_parentesco: item.grau_parentesco });
        feitos += 1;
      } catch (e) {
        restantes.push({ ...item, erro: e.porCampo?.grau_parentesco || e.message });
      }
    }
    setSalvando(false);
    if (feitos) toast.sucesso(feitos === 1 ? 'Responsável adicionado.' : `${feitos} responsáveis adicionados.`);
    if (!restantes.length) onFechar();
    else setEscolhidos(restantes);
  }

  const aba = (valor, rotulo) => (
    <button
      type="button"
      onClick={() => { setModo(valor); setErro(null); }}
      aria-pressed={modo === valor}
      className={cn('h-10 flex-1 rounded-md text-sm font-medium', modo === valor ? 'bg-primaria text-primaria-texto shadow-cartao' : 'text-texto-suave hover:text-texto')}
    >
      {rotulo}
    </button>
  );

  const mudarEscolhido = (id, mudanca) => setEscolhidos((lista) => lista.map((e) => (e.responsavel.id_responsavel === id ? { ...e, ...mudanca, erro: undefined } : e)));

  return (
    <>
      <Modal
        aberto
        onFechar={onFechar}
        titulo="Adicionar responsável"
        descricao={paciente.nome_completo}
        tamanho="lg"
        rodape={(
          <>
            <Button variante="secundaria" onClick={onFechar}>Cancelar</Button>
            <Button onClick={salvar} carregando={salvando} disabled={modo === 'existente' && !escolhidos.length}>
              {modo === 'existente' && escolhidos.length > 1 ? `Adicionar ${escolhidos.length}` : 'Adicionar'}
            </Button>
          </>
        )}
      >
        <div className="flex flex-col gap-4">
          <div className="flex rounded-lg bg-superficie-2 p-1">
            {aba('existente', 'Já cadastrado')}
            {aba('novo', 'Novo cadastro')}
          </div>

          {erro && !Object.keys(porCampo).length && <Alert tom="perigo">{erro.message}</Alert>}

          {modo === 'existente' ? (
            <div className="flex flex-col gap-3">
              {escolhidos.length === 0 && (
                <p className="text-sm text-texto-suave">Escolha na lista um ou mais responsáveis já cadastrados e informe o parentesco de cada um.</p>
              )}
              {escolhidos.length > 0 && (
                <ul className="flex flex-col gap-2">
                  {escolhidos.map((e) => (
                    <li key={e.responsavel.id_responsavel} className="rounded-xl border border-borda p-3">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">{e.responsavel.nome_completo}</p>
                          <p className="truncate text-sm text-texto-suave">{contato(e.responsavel)}</p>
                        </div>
                        <SelectParentesco
                          valor={e.grau_parentesco}
                          onMudar={(v) => mudarEscolhido(e.responsavel.id_responsavel, { grau_parentesco: v })}
                          invalido={Boolean(e.erro)}
                          aria-label={`Parentesco de ${e.responsavel.nome_completo}`}
                          className="sm:w-48"
                        />
                        <Button
                          variante="fantasma"
                          tamanho="icone"
                          aria-label={`Tirar ${e.responsavel.nome_completo}`}
                          onClick={() => setEscolhidos((lista) => lista.filter((x) => x !== e))}
                          className="self-end text-perigo sm:self-auto"
                        >
                          <Icone nome="excluir" />
                        </Button>
                      </div>
                      {e.erro && <p className="mt-2 text-sm text-perigo">{e.erro}</p>}
                    </li>
                  ))}
                </ul>
              )}
              <Button variante="secundaria" onClick={() => setEscolhendo(true)} className="self-start">
                <Icone nome="adicionar" /> {escolhidos.length ? 'Escolher outro responsável' : 'Escolher responsável'}
              </Button>
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field rotulo="Nome completo" obrigatorio erro={porCampo['novo.nome_completo']} className="sm:col-span-2">
                  <Input value={novo.nome_completo} onChange={(e) => setNovo({ ...novo, nome_completo: e.target.value })} />
                </Field>
                <Field rotulo="WhatsApp" erro={porCampo['novo.whatsapp']}>
                  <Input type="tel" inputMode="tel" value={novo.whatsapp} onChange={(e) => setNovo({ ...novo, whatsapp: e.target.value })} />
                </Field>
                <Field rotulo="Telefone" erro={porCampo['novo.telefone']}>
                  <Input type="tel" inputMode="tel" value={novo.telefone} onChange={(e) => setNovo({ ...novo, telefone: e.target.value })} />
                </Field>
                <Field rotulo="CPF" erro={porCampo['novo.cpf']}>
                  <Input inputMode="numeric" value={novo.cpf} onChange={(e) => setNovo({ ...novo, cpf: e.target.value })} />
                </Field>
                <Field rotulo="E-mail" erro={porCampo['novo.email']}>
                  <Input type="email" value={novo.email} onChange={(e) => setNovo({ ...novo, email: e.target.value })} />
                </Field>
              </div>
              <CampoParentesco valor={parentesco} onMudar={setParentesco} erro={porCampo.grau_parentesco} />
              <Field rotulo="Observação" erro={porCampo.observacao}>
                <Textarea rows={2} value={observacao} onChange={(e) => setObservacao(e.target.value)} />
              </Field>
            </>
          )}
        </div>
      </Modal>
      {escolhendo && (
        <EscolherResponsavel
          bloqueados={bloqueados}
          onEscolher={(r) => { setEscolhidos((lista) => [...lista, { responsavel: r, grau_parentesco: '' }]); setEscolhendo(false); }}
          onNovo={() => { setEscolhendo(false); setModo('novo'); }}
          onFechar={() => setEscolhendo(false)}
        />
      )}
    </>
  );
}

function EditarVinculo({ idPaciente, vinculo, onFechar }) {
  const [parentesco, setParentesco] = useState(vinculo.grau_parentesco || '');
  const [observacao, setObservacao] = useState(vinculo.observacao || '');
  const { editar } = useVinculosResponsavel(idPaciente);
  const toast = useToast();

  async function salvar() {
    try {
      const r = await editar.mutateAsync({ idVinculo: vinculo.id_responsavel_paciente, dados: { grau_parentesco: parentesco, observacao } });
      toast.sucesso(r.message);
      onFechar();
    } catch (e) {
      toast.erro(e.message);
    }
  }

  return (
    <Modal
      aberto
      onFechar={onFechar}
      titulo={vinculo.nome_completo}
      tamanho="sm"
      rodape={(
        <>
          <Button variante="secundaria" onClick={onFechar}>Cancelar</Button>
          <Button onClick={salvar} carregando={editar.isPending}>Salvar</Button>
        </>
      )}
    >
      <div className="flex flex-col gap-4">
        <CampoParentesco valor={parentesco} onMudar={setParentesco} />
        <Field rotulo="Observação"><Textarea rows={2} value={observacao} onChange={(e) => setObservacao(e.target.value)} /></Field>
      </div>
    </Modal>
  );
}

function ConfirmarRemocao({ idPaciente, vinculo, onFechar }) {
  const { desfazer } = useVinculosResponsavel(idPaciente);
  const toast = useToast();
  async function remover() {
    try {
      const r = await desfazer.mutateAsync(vinculo.id_responsavel_paciente);
      toast.sucesso(r.message);
      onFechar();
    } catch (e) {
      toast.erro(e.message);
    }
  }
  return (
    <Modal
      aberto
      onFechar={onFechar}
      titulo="Remover responsável?"
      tamanho="sm"
      rodape={(
        <>
          <Button variante="secundaria" onClick={onFechar}>Cancelar</Button>
          <Button variante="perigo" onClick={remover} carregando={desfazer.isPending}>Remover</Button>
        </>
      )}
    >
      <p><strong>{vinculo.nome_completo}</strong> deixa de aparecer como responsável deste paciente. O cadastro dele(a) continua no sistema.</p>
    </Modal>
  );
}

/** Seção "Responsáveis" da ficha do paciente. */
export function ResponsaveisDoPaciente({ paciente, className }) {
  const { pode } = useSessao();
  const podeEditar = pode('RESPONSAVEL_CADASTRAR');
  const [janela, setJanela] = useState(null); // { tipo: 'novo'|'editar'|'remover', vinculo? }
  const lista = paciente.responsaveis || [];
  const fechar = () => setJanela(null);

  return (
    <Card className={className}>
      <CardHeader
        titulo="Responsáveis"
        descricao="Mãe, pai ou outro responsável. Paciente adulto pode não ter."
        acoes={podeEditar && <Button tamanho="sm" variante="secundaria" onClick={() => setJanela({ tipo: 'novo' })}>Adicionar</Button>}
      />
      {lista.length === 0 ? (
        <EmptyState titulo="Nenhum responsável cadastrado" />
      ) : (
        <ul className="divide-y divide-borda">
          {lista.map((r) => (
            <li key={r.id_responsavel_paciente} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-medium">
                  {r.nome_completo}
                  {r.grau_parentesco && <span className="font-normal text-texto-suave"> · {r.grau_parentesco}</span>}
                </p>
                <p className="flex flex-wrap items-center gap-x-2 text-sm text-texto-suave">
                  {r.whatsapp && <BotaoWhatsApp numero={r.whatsapp} destinatario={r.nome_completo} paciente={paciente.nome_completo} idPaciente={paciente.id_paciente} className="text-sm" />}
                  <span>{[r.telefone && `Tel. ${telefone(r.telefone)}`, r.cpf && `CPF ${cpf(r.cpf)}`].filter(Boolean).join(' · ') || (r.whatsapp ? '' : 'Sem contato cadastrado')}</span>
                </p>
                {r.observacao && <p className="text-sm text-texto-suave">{texto(r.observacao)}</p>}
              </div>
              {podeEditar && (
                <div className="flex gap-2">
                  <Button tamanho="sm" variante="fantasma" onClick={() => setJanela({ tipo: 'editar', vinculo: r })}>Editar</Button>
                  <Button tamanho="sm" variante="fantasma" className="text-perigo" onClick={() => setJanela({ tipo: 'remover', vinculo: r })}>Remover</Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {janela?.tipo === 'novo' && <VincularResponsavel paciente={paciente} onFechar={fechar} />}
      {janela?.tipo === 'editar' && <EditarVinculo idPaciente={paciente.id_paciente} vinculo={janela.vinculo} onFechar={fechar} />}
      {janela?.tipo === 'remover' && <ConfirmarRemocao idPaciente={paciente.id_paciente} vinculo={janela.vinculo} onFechar={fechar} />}
    </Card>
  );
}
