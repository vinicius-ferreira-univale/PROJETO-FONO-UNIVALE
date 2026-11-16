import { useParams } from 'react-router';
import { Assinaturas, CabecalhoClinica, CampoLinha, Folha } from '../../components/impressao/Impressao';
import { Alert, LoadingState } from '../../components/ui';
import { data, idade } from '../../lib/format';
import { useAtendimento } from '../agenda/api';
import { usePaciente } from '../pacientes/api';
import { usePtd } from './api';

const celula = 'border border-tinta px-2 py-1.5 align-top whitespace-pre-wrap';

/** "dd/mm" da data do atendimento, como na coluna DATA do modelo. */
const diaMes = (valor) => data(valor).slice(0, 5);

/**
 * PTD no layout do modelo_ptd.pdf (RF30): folha paisagem, cabeçalho com paciente/idade/data da avaliação,
 * diagnóstico, estagiários e supervisor; tabela DATA · ALTERAÇÃO(ÕES) · OBJETIVO ESPECÍFICO · ESTRATÉGIA · RESULTADO;
 * referências e assinaturas (quem criou e quem aprovou).
 */
export default function PtdImpressao() {
  const { id } = useParams();
  const ptdConsulta = usePtd(id);
  const atendimento = useAtendimento(id);
  const paciente = usePaciente(atendimento.data?.id_paciente);

  const consultas = [ptdConsulta, atendimento, paciente];
  const erro = consultas.find((c) => c.isError)?.error;
  if (erro) return <Alert tom="perigo" titulo="Não foi possível montar o PTD" className="mx-auto max-w-xl">{erro.message}</Alert>;
  if (consultas.some((c) => !c.data)) return <LoadingState />;

  const { ptd, equipe, data_avaliacao_ptg: dataAvaliacao } = ptdConsulta.data;
  if (!ptd) return <Alert tom="info" className="mx-auto max-w-xl">Este atendimento ainda não tem PTD.</Alert>;

  const dataAtendimento = atendimento.data.data_hora_atendimento || atendimento.data.data_hora_agendada;
  const estagiarios = equipe.filter((p) => p.id_aluno).map((p) => p.nome).join(', ');
  const supervisor = equipe.find((p) => p.tipo_participacao === 'SUPERVISIONOU')?.nome;

  return (
    <>
      {ptd.situacao !== 'APROVADO' && ptd.situacao !== 'CONCLUIDO' && (
        <Alert tom="alerta" className="mx-auto mb-4 max-w-[297mm] print:hidden">Este PTD ainda não foi aprovado pelo professor.</Alert>
      )}
      <Folha orientacao="paisagem">
        <CabecalhoClinica subtitulo="Planejamento terapêutico - diário" />
        <div className="mb-2 flex flex-col gap-1">
          <div className="grid grid-cols-[1fr_40mm_55mm] gap-4">
            <CampoLinha rotulo="Paciente" valor={paciente.data.nome_completo} />
            <CampoLinha rotulo="Idade" valor={idade(paciente.data.data_nascimento, dataAtendimento)} />
            <CampoLinha rotulo="Data Avaliação" valor={dataAvaliacao ? data(dataAvaliacao) : ''} />
          </div>
          <CampoLinha rotulo="Diagnóstico Fonoaudiológico" valor={ptd.diagnostico_fonoaudiologico} className="max-w-[150mm]" />
          <div className="grid grid-cols-[1fr_75mm] gap-4">
            <CampoLinha rotulo="Estagiários" valor={estagiarios} />
            <CampoLinha rotulo="Supervisor" valor={supervisor} />
          </div>
        </div>
        <table className="w-full table-fixed border-collapse">
          <thead className="table-header-group">
            <tr className="text-center">
              <th className={`${celula} w-[20mm]`}>DATA</th>
              <th className={`${celula} w-[45mm]`}>ALTERAÇÃO(ÕES)</th>
              <th className={`${celula} w-[55mm]`}>OBJETIVO ESPECÍFICO</th>
              <th className={celula}>ESTRATÉGIA</th>
              <th className={`${celula} w-[55mm]`}>RESULTADO</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className={celula}>{diaMes(dataAtendimento)}</td>
              <td className={celula}>{ptd.alteracao}</td>
              <td className={celula}>{ptd.objetivo_especifico}</td>
              <td className={celula}>{ptd.estrategia}</td>
              <td className={celula}>{ptd.resultado}</td>
            </tr>
          </tbody>
        </table>
        {ptd.referencia && (
          <div className="mt-1 break-inside-avoid text-[11px]">
            <p>Referências:</p>
            <p className="whitespace-pre-wrap">{ptd.referencia}</p>
          </div>
        )}
        <Assinaturas aluno={ptd.criado_por} supervisor={ptd.aprovado_por || supervisor} />
      </Folha>
    </>
  );
}
