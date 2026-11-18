import { useNavigate, useParams, useSearchParams } from 'react-router';
import { Alert, BadgeSituacao, Button, LoadingState, Page, PageHeader } from '../../components/ui';
import { TIPO_FORMULARIO, rotulo } from '../../lib/dominio';
import { dataHora, nomeCurto, prontuario } from '../../lib/format';
import { usePaciente } from '../pacientes/api';
import { useAnamnese } from './api';
import { EditorAnamnese } from './EditorAnamnese';
import { versaoAtual } from './esquemas';

/**
 * Página própria de uma anamnese (/anamneses/:id) ou nova (/pacientes/:idPaciente/anamneses/nova?tipo=X).
 * O caminho principal é a ficha do paciente (seção Anamneses, 12.15); esta página atende links de avisos e pendências.
 */
export default function AnamnesePage() {
  const { id, idPaciente: idPacienteRota } = useParams();
  const [params] = useSearchParams();
  const navegar = useNavigate();
  const existente = useAnamnese(id);
  const anamnese = existente.data;
  const idPaciente = idPacienteRota || anamnese?.id_paciente;
  const paciente = usePaciente(idPaciente);

  if ((id && existente.isPending) || paciente.isPending) return <Page><LoadingState /></Page>;
  if (existente.isError || paciente.isError) {
    return <Page><Alert tom="perigo" titulo="Não foi possível abrir">{(existente.error || paciente.error).message}</Alert></Page>;
  }

  const tipo = anamnese?.tipo_formulario || params.get('tipo');
  const versao = anamnese?.versao_formulario || versaoAtual(tipo);

  return (
    <Page>
      <PageHeader
        titulo={rotulo(TIPO_FORMULARIO, tipo)}
        descricao={`${paciente.data.nome_completo} · pront. ${prontuario(paciente.data.cod_prontuario)} · versão ${versao}${anamnese ? ` · criada por ${nomeCurto(anamnese.criado_por)} em ${dataHora(anamnese.data_hora_criacao)}` : ''}`}
        voltar={`/pacientes/${idPaciente}`}
        acoes={anamnese && (
          <>
            <BadgeSituacao situacao={anamnese.situacao} />
            <Button variante="secundaria" onClick={() => navegar(`/imprimir/anamneses/${anamnese.id_anamnese}`)}>Imprimir</Button>
          </>
        )}
      />
      {anamnese?.situacao === 'INATIVO' && (
        <Alert tom="alerta" titulo="Anamnese inativada" className="mb-4">
          {anamnese.motivo_inativacao} — {nomeCurto(anamnese.inativado_por)} em {dataHora(anamnese.data_hora_inativacao)}.
        </Alert>
      )}
      <EditorAnamnese
        key={anamnese?.id_anamnese || 'nova'}
        paciente={paciente.data}
        anamnese={anamnese || null}
        tipo={tipo}
        fixarAcoes
        onCriada={(nova) => navegar(`/anamneses/${nova.id_anamnese}`, { replace: true })}
      />
    </Page>
  );
}
