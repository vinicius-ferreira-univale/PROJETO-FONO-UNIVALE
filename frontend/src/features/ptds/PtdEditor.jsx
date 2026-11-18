import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Alert, BadgeSituacao, Button, Card, CardBody, CardHeader, Field, Input, LoadingState, TextoNumerado, Textarea, useToast,
} from '../../components/ui';
import { data, dataHora, nomeCurto } from '../../lib/format';
import { useSessao } from '../auth/sessao';
import { inserirNaEvolucao } from '../evolucoes/eventos';
import { usePtd, useSalvarPtd } from './api';

const CAMPOS = ['diagnostico_fonoaudiologico', 'alteracao', 'objetivo_especifico', 'estrategia', 'resultado', 'referencia'];
const vazio = Object.fromEntries(CAMPOS.map((c) => [c, '']));

/** PTD do atendimento: planejamento (aprovação 1) e resultado depois da sessão (aprovação 2). */
export function PtdEditor({ idAtendimento }) {
  const { usuario, pode } = useSessao();
  const navegar = useNavigate();
  const consulta = usePtd(idAtendimento);
  const salvar = useSalvarPtd(idAtendimento);
  const toast = useToast();
  const [dados, setDados] = useState(vazio);
  const [erro, setErro] = useState(null);

  const ptd = consulta.data?.ptd;
  useEffect(() => {
    if (!consulta.data) return;
    setDados(Object.fromEntries(CAMPOS.map((c) => [c, ptd?.[c] ?? ''])));
  }, [consulta.data]); // eslint-disable-line react-hooks/exhaustive-deps

  if (consulta.isPending) return <Card><LoadingState /></Card>;
  if (consulta.isError) return <Alert tom="perigo" titulo="Não foi possível carregar o PTD">{consulta.error.message}</Alert>;

  const { equipe, data_avaliacao_ptg: dataAvaliacao, resultado_liberado: resultadoLiberado } = consulta.data;
  const podeEditar = pode('DOCUMENTO_EDITAR') || pode('DOCUMENTO_APROVAR');
  const podeAprovar = pode('DOCUMENTO_APROVAR') && usuario.perfil === 'PROFESSOR';
  const situacao = ptd?.situacao;
  const emRascunho = !ptd || situacao === 'RASCUNHO';
  const alterado = CAMPOS.some((c) => (dados[c] || '') !== (ptd?.[c] || ''));
  const temConteudo = CAMPOS.some((c) => dados[c]?.trim());
  const estagiarios = equipe.filter((p) => p.id_aluno).map((p) => nomeCurto(p.nome)).join(', ') || '—';
  const supervisor = equipe.find((p) => p.tipo_participacao === 'SUPERVISIONOU');
  const porCampo = erro?.porCampo || {};

  const campo = (nome) => ({
    value: dados[nome],
    onChange: (e) => setDados((d) => ({ ...d, [nome]: e.target.value })),
    readOnly: !podeEditar,
  });

  async function executar(acao) {
    setErro(null);
    try {
      const r = await salvar.mutateAsync({ ...dados, acao });
      toast.sucesso(r.message);
    } catch (e) {
      setErro(e);
    }
  }

  const rotuloAprovar = dados.resultado?.trim() ? 'Concluir (aprovar resultado)' : 'Aprovar planejamento';

  return (
    <Card retratil chave="atendimento-ptd">
      <CardHeader
        titulo="PTD — Planejamento Terapêutico Diário"
        descricao={ptd
          ? [`Criado por ${nomeCurto(ptd.criado_por)}`, ptd.aprovado_por && `aprovado por ${nomeCurto(ptd.aprovado_por)} em ${dataHora(ptd.data_hora_aprovacao)}`].filter(Boolean).join(' · ')
          : 'Não bloqueia o atendimento: sem PTD aprovado, ele aparece como pendente.'}
        acoes={situacao && (
          <>
            <BadgeSituacao situacao={situacao} />
            <Button variante="fantasma" tamanho="sm" onClick={() => navegar(`/imprimir/atendimentos/${idAtendimento}/ptd`)}>Imprimir</Button>
          </>
        )}
      />
      <CardBody className="flex flex-col gap-4">
        {erro && !Object.keys(porCampo).length && <Alert tom="perigo">{erro.message}</Alert>}

        <dl className="grid gap-2 rounded-lg bg-superficie-2 p-3 text-sm sm:grid-cols-3">
          <div><dt className="text-texto-suave">Data da avaliação (PTG)</dt><dd>{data(dataAvaliacao)}</dd></div>
          <div><dt className="text-texto-suave">Estagiários</dt><dd>{estagiarios}</dd></div>
          <div><dt className="text-texto-suave">Supervisor</dt><dd>{supervisor ? nomeCurto(supervisor.nome) : '—'}</dd></div>
        </dl>

        <Field rotulo="Diagnóstico fonoaudiológico" erro={porCampo.diagnostico_fonoaudiologico}>
          <Input {...campo('diagnostico_fonoaudiologico')} />
        </Field>

        <div className="grid gap-4 lg:grid-cols-3">
          <Field rotulo="Alteração(ões)" erro={porCampo.alteracao} ajuda="Enter cria o próximo número.">
            <TextoNumerado rows={6} {...campo('alteracao')} />
          </Field>
          <Field rotulo="Objetivo específico" erro={porCampo.objetivo_especifico}>
            <TextoNumerado rows={6} {...campo('objetivo_especifico')} />
          </Field>
          <Field rotulo="Estratégia" erro={porCampo.estrategia} ajuda='Ex.: "1 e 2. Fotobiomodulação".'>
            <TextoNumerado rows={6} {...campo('estrategia')} />
          </Field>
        </div>

        <Field
          rotulo="Resultado (depois do atendimento)"
          erro={porCampo.resultado}
          ajuda={resultadoLiberado ? 'Ao preencher, o PTD volta para aprovação; aprovado, fica concluído.' : 'Liberado depois que o planejamento for aprovado.'}
        >
          <Textarea rows={4} {...campo('resultado')} readOnly={!podeEditar || !resultadoLiberado} />
        </Field>

        <Field rotulo="Referências" erro={porCampo.referencia}>
          <Textarea rows={2} {...campo('referencia')} />
        </Field>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:justify-between">
          {dados.resultado?.trim() && podeEditar ? (
            <Button variante="secundaria" onClick={() => { inserirNaEvolucao(dados.resultado); toast.info('Resultado levado para a evolução. Revise e salve.'); }}>
              Usar na evolução
            </Button>
          ) : <span />}
          {podeEditar && (
            <div className="flex flex-col gap-2 sm:flex-row">
              {emRascunho && (
                <Button variante="secundaria" onClick={() => executar('SALVAR_RASCUNHO')} disabled={!temConteudo} carregando={salvar.isPending && salvar.variables?.acao === 'SALVAR_RASCUNHO'}>
                  Salvar rascunho
                </Button>
              )}
              {(!podeAprovar || alterado || emRascunho) && (
                <Button
                  variante={podeAprovar ? 'secundaria' : 'primaria'}
                  onClick={() => executar('ENVIAR')}
                  disabled={!temConteudo || (!alterado && situacao === 'AGUARDANDO_APROVACAO')}
                  carregando={salvar.isPending && salvar.variables?.acao === 'ENVIAR'}
                >
                  {podeAprovar ? 'Salvar sem aprovar' : 'Enviar para aprovação'}
                </Button>
              )}
              {podeAprovar && (
                <Button
                  onClick={() => executar('APROVAR')}
                  disabled={!temConteudo || (!alterado && ['APROVADO', 'CONCLUIDO'].includes(situacao) && (situacao === 'CONCLUIDO') === Boolean(dados.resultado?.trim()))}
                  carregando={salvar.isPending && salvar.variables?.acao === 'APROVAR'}
                >
                  {rotuloAprovar}
                </Button>
              )}
            </div>
          )}
        </div>
      </CardBody>
    </Card>
  );
}
