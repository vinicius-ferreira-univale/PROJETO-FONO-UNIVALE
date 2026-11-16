import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Alert, BadgeSituacao, Button, Card, CardBody, CardHeader, Field, Input, LoadingState, TextoNumerado, useToast,
} from '../../components/ui';
import { dataHora, nomeCurto } from '../../lib/format';
import { useSessao } from '../auth/sessao';
import { usePtg, useSalvarPtg } from './api';

const CAMPOS = ['data_avaliacao', 'hipotese_diagnostica', 'alteracao', 'objetivo_especifico', 'estrategia'];

/** PTG do paciente (um por paciente), na ficha. */
export function PtgEditor({ paciente, className }) {
  const { usuario, pode } = useSessao();
  const navegar = useNavigate();
  const consulta = usePtg(paciente.id_paciente, pode('DOCUMENTO_LER'));
  const salvar = useSalvarPtg(paciente.id_paciente);
  const toast = useToast();
  const [dados, setDados] = useState(Object.fromEntries(CAMPOS.map((c) => [c, ''])));
  const [erro, setErro] = useState(null);
  const ptg = consulta.data;

  useEffect(() => {
    if (consulta.isSuccess) setDados(Object.fromEntries(CAMPOS.map((c) => [c, ptg?.[c] ?? ''])));
  }, [consulta.isSuccess, ptg]);

  if (!pode('DOCUMENTO_LER')) return null;
  if (consulta.isPending) return <Card className={className}><LoadingState /></Card>;
  if (consulta.isError) return <Alert tom="perigo" className={className} titulo="Não foi possível carregar o PTG">{consulta.error.message}</Alert>;

  const podeEditar = pode('DOCUMENTO_EDITAR') || pode('DOCUMENTO_APROVAR');
  const podeAprovar = pode('DOCUMENTO_APROVAR') && usuario.perfil === 'PROFESSOR';
  const situacao = ptg?.situacao;
  const emRascunho = !ptg || situacao === 'RASCUNHO';
  const alterado = CAMPOS.some((c) => (dados[c] || '') !== (ptg?.[c] || ''));
  const temConteudo = CAMPOS.some((c) => String(dados[c] || '').trim());
  const porCampo = erro?.porCampo || {};
  const campo = (nome) => ({ value: dados[nome], onChange: (e) => setDados((d) => ({ ...d, [nome]: e.target.value })), readOnly: !podeEditar });

  async function executar(acao) {
    setErro(null);
    try {
      const r = await salvar.mutateAsync({ ...dados, acao });
      toast.sucesso(r.message);
    } catch (e) {
      setErro(e);
    }
  }

  return (
    <Card className={className}>
      <CardHeader
        titulo="PTG — Planejamento Terapêutico Geral"
        descricao={ptg
          ? [`Criado por ${nomeCurto(ptg.criado_por)}`, ptg.aprovado_por && `supervisor: ${nomeCurto(ptg.aprovado_por)} (aprovado em ${dataHora(ptg.data_hora_aprovacao)})`].filter(Boolean).join(' · ')
          : 'Um por paciente, feito a partir dos PTDs.'}
        acoes={situacao && (
          <>
            <BadgeSituacao situacao={situacao} />
            <Button variante="fantasma" tamanho="sm" onClick={() => navegar(`/imprimir/pacientes/${paciente.id_paciente}/ptg`)}>Imprimir</Button>
          </>
        )}
      />
      <CardBody className="flex flex-col gap-4">
        {erro && !Object.keys(porCampo).length && <Alert tom="perigo">{erro.message}</Alert>}
        <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
          <Field rotulo="Data da avaliação" erro={porCampo.data_avaliacao}><Input type="date" {...campo('data_avaliacao')} /></Field>
          <Field rotulo="Hipótese diagnóstica" erro={porCampo.hipotese_diagnostica}><Input {...campo('hipotese_diagnostica')} /></Field>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <Field rotulo="Alteração" erro={porCampo.alteracao} ajuda="Enter cria o próximo número."><TextoNumerado rows={6} {...campo('alteracao')} /></Field>
          <Field rotulo="Objetivo específico" erro={porCampo.objetivo_especifico}><TextoNumerado rows={6} {...campo('objetivo_especifico')} /></Field>
          <Field rotulo="Estratégia" erro={porCampo.estrategia}><TextoNumerado rows={6} {...campo('estrategia')} /></Field>
        </div>
        {podeEditar && (
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            {emRascunho && (
              <Button variante="secundaria" onClick={() => executar('SALVAR_RASCUNHO')} disabled={!temConteudo} carregando={salvar.isPending && salvar.variables?.acao === 'SALVAR_RASCUNHO'}>Salvar rascunho</Button>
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
              <Button onClick={() => executar('APROVAR')} disabled={!temConteudo || (!alterado && situacao === 'APROVADO')} carregando={salvar.isPending && salvar.variables?.acao === 'APROVAR'}>
                {situacao === 'APROVADO' ? 'Salvar e manter aprovado' : 'Aprovar'}
              </Button>
            )}
          </div>
        )}
      </CardBody>
    </Card>
  );
}
