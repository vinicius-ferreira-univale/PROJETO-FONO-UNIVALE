import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { Alert, BadgeSituacao, Button, Field, Input, LoadingState, Page, PageHeader, useToast } from '../../components/ui';
import { TIPO_FORMULARIO, rotulo } from '../../lib/dominio';
import { dataHora, hojeISO, idade, nomeCurto } from '../../lib/format';
import { useSessao } from '../auth/sessao';
import { usePaciente } from '../pacientes/api';
import { useAnamnese, useSalvarAnamnese } from './api';
import { obterEsquema, versaoAtual } from './esquemas';
import { FormularioAnamnese, limparResposta, preencherDoCadastro } from './FormularioAnamnese';

/** Nova anamnese (/pacientes/:idPaciente/anamneses/nova?tipo=X) ou existente (/anamneses/:id). */
export default function AnamnesePage() {
  const { id, idPaciente: idPacienteRota } = useParams();
  const [params] = useSearchParams();
  const navegar = useNavigate();
  const { usuario, pode } = useSessao();
  const toast = useToast();
  const existente = useAnamnese(id);
  const anamnese = existente.data;
  const idPaciente = idPacienteRota || anamnese?.id_paciente;
  const paciente = usePaciente(idPaciente);

  const tipo = anamnese?.tipo_formulario || params.get('tipo');
  const versao = anamnese?.versao_formulario || versaoAtual(tipo);
  const esquema = tipo && versao ? obterEsquema(tipo, versao) : null;

  const [resposta, setResposta] = useState({});
  const [dataAvaliacao, setDataAvaliacao] = useState(hojeISO());
  const [carregado, setCarregado] = useState(false);
  const [erro, setErro] = useState(null);
  const salvar = useSalvarAnamnese();

  useEffect(() => {
    if (carregado || !esquema || !paciente.data || (id && !anamnese)) return;
    const base = anamnese ? anamnese.resposta : {};
    setResposta(anamnese ? base : preencherDoCadastro(esquema, paciente.data, base, idade(paciente.data.data_nascimento)));
    if (anamnese) setDataAvaliacao(anamnese.data_avaliacao);
    setCarregado(true);
  }, [carregado, esquema, paciente.data, anamnese, id]);

  if ((id && existente.isPending) || paciente.isPending) return <Page><LoadingState /></Page>;
  if (existente.isError || paciente.isError) {
    return <Page><Alert tom="perigo" titulo="Não foi possível abrir">{(existente.error || paciente.error).message}</Alert></Page>;
  }
  if (!esquema) {
    return <Page><Alert tom="alerta" titulo="Formulário indisponível">Este formulário (ou esta versão) ainda não está no sistema.</Alert></Page>;
  }

  const podeEditar = pode('DOCUMENTO_EDITAR') || pode('DOCUMENTO_APROVAR');
  const podeAprovar = pode('DOCUMENTO_APROVAR') && usuario.perfil === 'PROFESSOR';
  const situacao = anamnese?.situacao;
  const emRascunho = !anamnese || situacao === 'RASCUNHO';
  const porCampo = erro?.porCampo || {};

  async function executar(acao) {
    setErro(null);
    try {
      const dados = { data_avaliacao: dataAvaliacao, resposta: limparResposta(resposta), acao };
      const r = anamnese
        ? await salvar.mutateAsync({ id: anamnese.id_anamnese, dados })
        : await salvar.mutateAsync({ idPaciente, dados: { ...dados, tipo_formulario: tipo } });
      toast.sucesso(r.message);
      if (!anamnese) navegar(`/anamneses/${r.data.id_anamnese}`, { replace: true });
    } catch (e) {
      setErro(e);
      if (e.porCampo && Object.keys(e.porCampo).length) toast.erro(e.message);
    }
  }

  return (
    <Page>
      <PageHeader
        titulo={rotulo(TIPO_FORMULARIO, tipo)}
        descricao={`${paciente.data.nome_completo} · pront. ${paciente.data.cod_prontuario} · versão ${versao}${anamnese ? ` · criada por ${nomeCurto(anamnese.criado_por)} em ${dataHora(anamnese.data_hora_criacao)}` : ''}`}
        voltar={`/pacientes/${idPaciente}`}
        acoes={situacao && (
          <>
            <BadgeSituacao situacao={situacao} />
            <Button variante="secundaria" onClick={() => navegar(`/imprimir/anamneses/${anamnese.id_anamnese}`)}>Imprimir</Button>
          </>
        )}
      />
      {erro && !Object.keys(porCampo).length && <Alert tom="perigo" className="mb-4">{erro.message}</Alert>}

      <Field rotulo="Data da avaliação" obrigatorio erro={porCampo.data_avaliacao} className="mb-4 max-w-xs">
        <Input type="date" value={dataAvaliacao} onChange={(e) => setDataAvaliacao(e.target.value)} readOnly={!podeEditar} />
      </Field>

      <FormularioAnamnese esquema={esquema} resposta={resposta} onMudar={setResposta} erros={porCampo} somenteLeitura={!podeEditar} />

      {podeEditar && (
        <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 mt-4 flex flex-col gap-2 rounded-xl border border-borda bg-superficie/95 p-3 backdrop-blur sm:flex-row sm:justify-end lg:bottom-4">
          {emRascunho && <Button variante="secundaria" onClick={() => executar('SALVAR_RASCUNHO')} carregando={salvar.isPending && salvar.variables?.dados?.acao === 'SALVAR_RASCUNHO'}>Salvar rascunho</Button>}
          <Button variante={podeAprovar ? 'secundaria' : 'primaria'} onClick={() => executar('ENVIAR')} carregando={salvar.isPending && salvar.variables?.dados?.acao === 'ENVIAR'}>
            {podeAprovar ? 'Salvar sem aprovar' : 'Enviar para aprovação'}
          </Button>
          {podeAprovar && <Button onClick={() => executar('APROVAR')} carregando={salvar.isPending && salvar.variables?.dados?.acao === 'APROVAR'}>Aprovar</Button>}
        </div>
      )}
    </Page>
  );
}
