import { useState } from 'react';
import {
  Alert, Button, Card, CardHeader, EmptyState, Field, Input, LoadingState, Modal, Textarea, useToast,
} from '../../components/ui';
import { cn } from '../../lib/cn';
import { cpf, telefone, texto } from '../../lib/format';
import { useAtrasado } from '../../lib/useAtrasado';
import { useSessao } from '../auth/sessao';
import { useResponsaveis, useVinculosResponsavel } from './api';

const PARENTESCOS = ['Mãe', 'Pai', 'Avó', 'Avô', 'Tia', 'Tio', 'Irmã', 'Irmão', 'Tutor(a) legal', 'Cônjuge'];

function CampoParentesco({ valor, onMudar, erro }) {
  return (
    <Field rotulo="Grau de parentesco" erro={erro}>
      <Input list="parentescos" value={valor} onChange={(e) => onMudar(e.target.value)} placeholder="Ex.: Mãe" />
    </Field>
  );
}

/** Janela: escolher responsável já cadastrado OU cadastrar um novo, e ligar ao paciente. */
function VincularResponsavel({ idPaciente, onFechar }) {
  const [modo, setModo] = useState('existente');
  const [busca, setBusca] = useState('');
  const buscaAtrasada = useAtrasado(busca.trim());
  const [escolhido, setEscolhido] = useState(null);
  const [novo, setNovo] = useState({ nome_completo: '', cpf: '', whatsapp: '', telefone: '', email: '' });
  const [parentesco, setParentesco] = useState('');
  const [observacao, setObservacao] = useState('');
  const [erro, setErro] = useState(null);
  const encontrados = useResponsaveis(modo === 'existente' ? buscaAtrasada : '');
  const { vincular } = useVinculosResponsavel(idPaciente);
  const toast = useToast();
  const porCampo = erro?.porCampo || {};

  async function salvar() {
    setErro(null);
    const dados = { grau_parentesco: parentesco, observacao, ...(modo === 'novo' ? { novo } : { id_responsavel: escolhido?.id_responsavel }) };
    try {
      const r = await vincular.mutateAsync(dados);
      toast.sucesso(r.message);
      onFechar();
    } catch (e) {
      setErro(e);
    }
  }

  const aba = (valor, rotulo) => (
    <button
      type="button"
      onClick={() => { setModo(valor); setErro(null); }}
      aria-pressed={modo === valor}
      className={cn('h-10 flex-1 rounded-md text-sm font-medium', modo === valor ? 'bg-superficie shadow-sm' : 'text-texto-suave')}
    >
      {rotulo}
    </button>
  );

  return (
    <Modal
      aberto
      onFechar={onFechar}
      titulo="Adicionar responsável"
      rodape={(
        <>
          <Button variante="secundaria" onClick={onFechar}>Cancelar</Button>
          <Button onClick={salvar} carregando={vincular.isPending} disabled={modo === 'existente' && !escolhido}>Adicionar</Button>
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
          <div className="flex flex-col gap-2">
            <Field rotulo="Buscar responsável" ajuda="Nome, CPF ou telefone (mínimo 2 letras).">
              <Input type="search" value={busca} onChange={(e) => { setBusca(e.target.value); setEscolhido(null); }} />
            </Field>
            {encontrados.isFetching && <LoadingState className="py-3" texto="Buscando…" />}
            {encontrados.data && (
              <ul className="flex max-h-56 flex-col gap-1 overflow-y-auto">
                {encontrados.data.data.length === 0 && <li className="py-2 text-sm text-texto-suave">Ninguém encontrado. Use "Novo cadastro".</li>}
                {encontrados.data.data.map((r) => (
                  <li key={r.id_responsavel}>
                    <button
                      type="button"
                      onClick={() => setEscolhido(r)}
                      className={cn(
                        'w-full rounded-lg border px-3 py-2 text-left',
                        escolhido?.id_responsavel === r.id_responsavel ? 'border-primaria bg-primaria-suave' : 'border-borda hover:bg-superficie-2',
                      )}
                    >
                      <p className="font-medium">{r.nome_completo}</p>
                      <p className="text-sm text-texto-suave">{[r.cpf && cpf(r.cpf), r.whatsapp && telefone(r.whatsapp)].filter(Boolean).join(' · ') || 'Sem CPF e telefone'}</p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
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
        )}

        <CampoParentesco valor={parentesco} onMudar={setParentesco} erro={porCampo.grau_parentesco} />
        <Field rotulo="Observação" erro={porCampo.observacao}>
          <Textarea rows={2} value={observacao} onChange={(e) => setObservacao(e.target.value)} />
        </Field>
      </div>
    </Modal>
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
                <p className="text-sm text-texto-suave">
                  {[r.whatsapp && `WhatsApp ${telefone(r.whatsapp)}`, r.telefone && `Tel. ${telefone(r.telefone)}`, r.cpf && `CPF ${cpf(r.cpf)}`].filter(Boolean).join(' · ') || 'Sem contato cadastrado'}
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

      <datalist id="parentescos">{PARENTESCOS.map((p) => <option key={p} value={p} />)}</datalist>
      {janela?.tipo === 'novo' && <VincularResponsavel idPaciente={paciente.id_paciente} onFechar={fechar} />}
      {janela?.tipo === 'editar' && <EditarVinculo idPaciente={paciente.id_paciente} vinculo={janela.vinculo} onFechar={fechar} />}
      {janela?.tipo === 'remover' && <ConfirmarRemocao idPaciente={paciente.id_paciente} vinculo={janela.vinculo} onFechar={fechar} />}
    </Card>
  );
}
