import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Alert, Badge, BadgeSituacao, Button, Card, CardHeader, Confirmar, EmptyState, Field, Icone, LoadingState, Modal, Textarea, useToast,
} from '../../components/ui';
import { cn } from '../../lib/cn';
import { TIPO_FORMULARIO, rotulo } from '../../lib/dominio';
import { data, dataHora, nomeCurto, texto } from '../../lib/format';
import { useSessao } from '../auth/sessao';
import { useAnamnese, useAnamnesesDoPaciente, useInativarAnamnese } from './api';
import { EditorAnamnese } from './EditorAnamnese';
import { tiposDisponiveis } from './esquemas';

/** Cabeçalho clicável de cada anamnese (abre e fecha o questionário). */
function Cabecalho({ aberto, onAlternar, titulo, detalhe, selo, acoes }) {
  return (
    <div className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <button type="button" onClick={onAlternar} aria-expanded={aberto} className="flex min-w-0 flex-1 items-start gap-3 text-left">
        <Icone nome="seta-baixo" className={cn('mt-0.5 h-5 w-5 shrink-0 text-texto-suave transition-transform', !aberto && '-rotate-90')} />
        <span className="min-w-0">
          <span className="block font-semibold">{titulo}</span>
          {detalhe && <span className="block text-sm text-texto-suave">{detalhe}</span>}
        </span>
      </button>
      <div className="flex flex-wrap items-center gap-2 pl-8 sm:pl-0">{selo}{acoes}</div>
    </div>
  );
}

function Inativar({ anamnese, onFechar }) {
  const [motivo, setMotivo] = useState('');
  const [erro, setErro] = useState(null);
  const inativar = useInativarAnamnese();
  const toast = useToast();
  async function confirmar() {
    setErro(null);
    try {
      const r = await inativar.mutateAsync({ id: anamnese.id_anamnese, motivo });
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
      titulo="Inativar anamnese?"
      descricao={`${rotulo(TIPO_FORMULARIO, anamnese.tipo_formulario)} · ${data(anamnese.data_avaliacao)}`}
      tamanho="sm"
      rodape={(
        <>
          <Button variante="secundaria" onClick={onFechar}>Cancelar</Button>
          <Button variante="perigo" onClick={confirmar} carregando={inativar.isPending} disabled={!motivo.trim()}>Inativar</Button>
        </>
      )}
    >
      <div className="flex flex-col gap-4">
        <p className="text-sm text-texto-suave">Ela não é apagada: continua no histórico do paciente, só para consulta, com o motivo, quem inativou e quando.</p>
        {erro && !erro.porCampo?.motivo && <Alert tom="perigo">{erro.message}</Alert>}
        <Field rotulo="Motivo" obrigatorio erro={erro?.porCampo?.motivo} ajuda="Ex.: preenchida no paciente errado; substituída por reavaliação.">
          <Textarea rows={3} value={motivo} onChange={(e) => setMotivo(e.target.value)} maxLength={500} autoFocus />
        </Field>
      </div>
    </Modal>
  );
}

/** Anamnese já salva: fechada mostra o resumo; aberta carrega e mostra o questionário (abrir grava VIEW, LGPD). */
function AnamneseSalva({ paciente, item, abertaInicial }) {
  const [aberta, setAberta] = useState(abertaInicial);
  const [inativando, setInativando] = useState(false);
  const { usuario, pode } = useSessao();
  const navegar = useNavigate();
  const consulta = useAnamnese(aberta ? item.id_anamnese : null);
  const inativa = item.situacao === 'INATIVO';
  const podeAprovar = pode('DOCUMENTO_APROVAR') && usuario.perfil === 'PROFESSOR';
  const podeInativar = !inativa && (pode('DOCUMENTO_EDITAR') || pode('DOCUMENTO_APROVAR')) && (item.situacao !== 'APROVADO' || podeAprovar);

  return (
    <li className={cn(inativa && 'bg-superficie-2/60')}>
      <Cabecalho
        aberto={aberta}
        onAlternar={() => setAberta((v) => !v)}
        titulo={rotulo(TIPO_FORMULARIO, item.tipo_formulario)}
        detalhe={`${data(item.data_avaliacao)} · versão ${item.versao_formulario} · ${nomeCurto(item.criado_por)}${item.queixa_principal ? ` · ${texto(item.queixa_principal)}` : ''}`}
        selo={<BadgeSituacao situacao={item.situacao} />}
        acoes={(
          <>
            <Button tamanho="sm" variante="fantasma" onClick={() => navegar(`/imprimir/anamneses/${item.id_anamnese}`)}>Imprimir</Button>
            {podeInativar && <Button tamanho="sm" variante="fantasma" className="text-perigo" onClick={() => setInativando(true)}>Inativar</Button>}
          </>
        )}
      />
      {aberta && (
        <div className="border-t border-borda px-4 py-4">
          {consulta.isPending && <LoadingState />}
          {consulta.isError && <Alert tom="perigo">{consulta.error.message}</Alert>}
          {consulta.data && (
            <>
              {consulta.data.situacao === 'INATIVO' && (
                <Alert tom="alerta" titulo="Anamnese inativada" className="mb-4">
                  {consulta.data.motivo_inativacao} — {nomeCurto(consulta.data.inativado_por)} em {dataHora(consulta.data.data_hora_inativacao)}.
                </Alert>
              )}
              <EditorAnamnese key={`${consulta.data.id_anamnese}-${consulta.data.situacao}`} paciente={paciente} anamnese={consulta.data} />
            </>
          )}
        </div>
      )}
      {inativando && <Inativar anamnese={item} onFechar={() => setInativando(false)} />}
    </li>
  );
}

/** Anamnese nova, ainda não salva: só existe na tela; "Descartar" tira da tela (nada vai para o banco). */
function AnamneseNova({ paciente, nova, onDescartar, onCriada }) {
  const [aberta, setAberta] = useState(true);
  const [confirmando, setConfirmando] = useState(false);
  return (
    <li className="bg-primaria-suave/40">
      <Cabecalho
        aberto={aberta}
        onAlternar={() => setAberta((v) => !v)}
        titulo={rotulo(TIPO_FORMULARIO, nova.tipo)}
        detalhe="Nova — ainda não salva"
        selo={<Badge tom="info">Não salva</Badge>}
        acoes={<Button tamanho="sm" variante="fantasma" className="text-perigo" onClick={() => setConfirmando(true)}><Icone nome="excluir" /> Descartar</Button>}
      />
      {aberta && (
        <div className="border-t border-borda px-4 py-4">
          <EditorAnamnese paciente={paciente} tipo={nova.tipo} onCriada={onCriada} />
        </div>
      )}
      {confirmando && (
        <Confirmar
          titulo="Descartar esta anamnese?"
          mensagem="Ela ainda não foi salva: o que foi preenchido some da tela e nada fica registrado."
          rotuloConfirmar="Descartar"
          perigo
          onConfirmar={onDescartar}
          onFechar={() => setConfirmando(false)}
        />
      )}
    </li>
  );
}

/**
 * Seção "Anamneses" da ficha (12.15): escolher o tipo (etiquetas) → "Começar" acrescenta o questionário aqui mesmo.
 * Cada anamnese é uma seção que abre e fecha. Nova não salva pode ser descartada; salva só pode ser inativada.
 */
export function AnamnesesDoPaciente({ paciente, className }) {
  const { pode } = useSessao();
  const podeLer = pode('DOCUMENTO_LER');
  const consulta = useAnamnesesDoPaciente(paciente.id_paciente, podeLer);
  const [tipoEscolhido, setTipoEscolhido] = useState(null);
  const [novas, setNovas] = useState([]); // [{ chave, tipo }]
  const [recemCriadas, setRecemCriadas] = useState([]); // ids que acabaram de ser salvos (ficam abertos)
  if (!podeLer) return null;
  const disponiveis = tiposDisponiveis();
  const podeCriar = (pode('DOCUMENTO_EDITAR') || pode('DOCUMENTO_APROVAR')) && disponiveis.length > 0;
  const lista = consulta.data || [];

  function comecar() {
    setNovas((n) => [{ chave: `${tipoEscolhido}-${Date.now()}`, tipo: tipoEscolhido }, ...n]);
    setTipoEscolhido(null);
  }

  return (
    <Card className={className}>
      <CardHeader
        titulo="Anamneses"
        descricao={disponiveis.length ? 'Pode haver mais de uma por paciente (reavaliação). Clique numa anamnese para abrir ou fechar.' : 'Os formulários entram no sistema nas etapas 7.9 a 7.13.'}
      />
      {podeCriar && (
        <div className="flex flex-col gap-3 border-b border-borda px-4 py-3 lg:flex-row lg:items-center">
          <div className="flex flex-1 flex-wrap gap-2" role="radiogroup" aria-label="Tipo de anamnese">
            {disponiveis.map(({ tipo }) => {
              const ligado = tipoEscolhido === tipo;
              return (
                <button
                  key={tipo}
                  type="button"
                  role="radio"
                  aria-checked={ligado}
                  onClick={() => setTipoEscolhido(ligado ? null : tipo)}
                  className={cn(
                    'rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
                    ligado ? 'border-primaria bg-primaria text-primaria-texto shadow-cartao' : 'border-borda bg-superficie text-texto hover:border-primaria hover:text-primaria',
                  )}
                >
                  {rotulo(TIPO_FORMULARIO, tipo)}
                </button>
              );
            })}
          </div>
          <Button onClick={comecar} disabled={!tipoEscolhido} className="shrink-0 self-start lg:self-auto">
            <Icone nome="adicionar" /> {lista.length || novas.length ? 'Começar nova' : 'Começar a primeira'}
          </Button>
        </div>
      )}
      {consulta.isPending && <LoadingState />}
      {consulta.isError && <div className="p-4"><Alert tom="perigo">{consulta.error.message}</Alert></div>}
      {consulta.isSuccess && lista.length === 0 && novas.length === 0 && (
        <EmptyState titulo="Nenhuma anamnese registrada" descricao={podeCriar ? 'Escolha o tipo acima e clique em "Começar a primeira".' : undefined} />
      )}
      {(novas.length > 0 || lista.length > 0) && (
        <ul className="divide-y divide-borda">
          {novas.map((n) => (
            <AnamneseNova
              key={n.chave}
              paciente={paciente}
              nova={n}
              onDescartar={() => setNovas((lista2) => lista2.filter((x) => x.chave !== n.chave))}
              onCriada={(registro) => {
                setRecemCriadas((ids) => [...ids, registro.id_anamnese]);
                setNovas((lista2) => lista2.filter((x) => x.chave !== n.chave));
              }}
            />
          ))}
          {lista.map((a) => (
            <AnamneseSalva key={a.id_anamnese} paciente={paciente} item={a} abertaInicial={recemCriadas.includes(a.id_anamnese)} />
          ))}
        </ul>
      )}
    </Card>
  );
}
