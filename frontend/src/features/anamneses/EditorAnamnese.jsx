import { useState } from 'react';
import { Alert, Button, Field, Input, useToast } from '../../components/ui';
import { hojeISO, idade } from '../../lib/format';
import { useSessao } from '../auth/sessao';
import { useSalvarAnamnese } from './api';
import { obterEsquema, versaoAtual } from './esquemas';
import { FormularioAnamnese, limparResposta, preencherDoCadastro } from './FormularioAnamnese';

/**
 * Preenchimento de uma anamnese (nova ou existente), usado dentro da ficha do paciente (12.15) e na página própria.
 * paciente: ficha completa (com responsáveis, para o preenchimento automático — RF36).
 * anamnese: registro salvo (com resposta) ou null para nova do `tipo`. onCriada(registro) depois do primeiro salvamento.
 */
export function EditorAnamnese({ paciente, anamnese = null, tipo, onCriada, fixarAcoes = false }) {
  const { usuario, pode } = useSessao();
  const toast = useToast();
  const salvar = useSalvarAnamnese();
  const tipoFinal = anamnese?.tipo_formulario || tipo;
  const versao = anamnese?.versao_formulario || versaoAtual(tipoFinal);
  const esquema = tipoFinal && versao ? obterEsquema(tipoFinal, versao) : null;

  const [resposta, setResposta] = useState(() => {
    if (anamnese) return anamnese.resposta || {};
    return esquema ? preencherDoCadastro(esquema, paciente, {}, idade(paciente.data_nascimento)) : {};
  });
  const [dataAvaliacao, setDataAvaliacao] = useState(anamnese?.data_avaliacao || hojeISO());
  const [erro, setErro] = useState(null);

  if (!esquema) {
    return <Alert tom="alerta" titulo="Formulário indisponível">Este formulário (ou esta versão) ainda não está no sistema.</Alert>;
  }

  const situacao = anamnese?.situacao;
  const inativa = situacao === 'INATIVO';
  const podeEditar = (pode('DOCUMENTO_EDITAR') || pode('DOCUMENTO_APROVAR')) && !inativa;
  const podeAprovar = pode('DOCUMENTO_APROVAR') && usuario.perfil === 'PROFESSOR';
  const emRascunho = !anamnese || situacao === 'RASCUNHO';
  const porCampo = erro?.porCampo || {};

  async function executar(acao) {
    setErro(null);
    try {
      const dados = { data_avaliacao: dataAvaliacao, resposta: limparResposta(resposta), acao };
      const r = anamnese
        ? await salvar.mutateAsync({ id: anamnese.id_anamnese, dados })
        : await salvar.mutateAsync({ idPaciente: paciente.id_paciente, dados: { ...dados, tipo_formulario: tipoFinal } });
      toast.sucesso(r.message);
      if (!anamnese) onCriada?.(r.data);
    } catch (e) {
      setErro(e);
      if (e.porCampo && Object.keys(e.porCampo).length) toast.erro(e.message);
    }
  }

  const carregando = (acao) => salvar.isPending && salvar.variables?.dados?.acao === acao;

  return (
    <div className="flex flex-col gap-4">
      {erro && !Object.keys(porCampo).length && <Alert tom="perigo">{erro.message}</Alert>}
      <Field rotulo="Data da avaliação" obrigatorio erro={porCampo.data_avaliacao} className="max-w-xs">
        <Input type="date" value={dataAvaliacao} onChange={(e) => setDataAvaliacao(e.target.value)} readOnly={!podeEditar} />
      </Field>

      <FormularioAnamnese esquema={esquema} resposta={resposta} onMudar={setResposta} erros={porCampo} somenteLeitura={!podeEditar} />

      {podeEditar && (
        <div
          className={
            fixarAcoes
              ? 'sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 flex flex-col gap-2 rounded-xl border border-borda bg-superficie/95 p-3 backdrop-blur sm:flex-row sm:justify-end lg:bottom-4'
              : 'flex flex-col gap-2 border-t border-borda pt-4 sm:flex-row sm:justify-end'
          }
        >
          {emRascunho && <Button variante="secundaria" onClick={() => executar('SALVAR_RASCUNHO')} carregando={carregando('SALVAR_RASCUNHO')}>Salvar rascunho</Button>}
          <Button variante={podeAprovar ? 'secundaria' : 'primaria'} onClick={() => executar('ENVIAR')} carregando={carregando('ENVIAR')}>
            {podeAprovar ? 'Salvar sem aprovar' : 'Enviar para aprovação'}
          </Button>
          {podeAprovar && <Button onClick={() => executar('APROVAR')} carregando={carregando('APROVAR')}>Aprovar</Button>}
        </div>
      )}
    </div>
  );
}
