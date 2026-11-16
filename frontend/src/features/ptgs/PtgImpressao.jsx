import { useParams } from 'react-router';
import { Assinaturas, CabecalhoClinica, CampoLinha, Folha } from '../../components/impressao/Impressao';
import { Alert, LoadingState } from '../../components/ui';
import { data, idade } from '../../lib/format';
import { usePaciente } from '../pacientes/api';
import { usePtg } from './api';

const celula = 'border border-tinta px-2 py-1.5 align-top whitespace-pre-wrap';

/**
 * PTG no layout do modelo_ptg.pdf (RF33): folha paisagem; Paciente/Idade, Hipótese diagnóstica/Data da avaliação,
 * Estagiários/Supervisor; tabela ALTERAÇÃO · OBJETIVO ESPECÍFICO · ESTRATÉGIA; assinaturas.
 */
export default function PtgImpressao() {
  const { id } = useParams();
  const ptgConsulta = usePtg(id);
  const paciente = usePaciente(id);

  const erro = ptgConsulta.error || paciente.error;
  if (erro) return <Alert tom="perigo" titulo="Não foi possível montar o PTG" className="mx-auto max-w-xl">{erro.message}</Alert>;
  if (ptgConsulta.isPending || paciente.isPending) return <LoadingState />;

  const ptg = ptgConsulta.data;
  if (!ptg) return <Alert tom="info" className="mx-auto max-w-xl">Este paciente ainda não tem PTG.</Alert>;
  const p = paciente.data;
  // Estagiário: o aluno responsável atual; sem ele, quem escreveu o PTG.
  const estagiario = p.aluno_responsavel || ptg.criado_por;

  return (
    <>
      {ptg.situacao !== 'APROVADO' && (
        <Alert tom="alerta" className="mx-auto mb-4 max-w-[297mm] print:hidden">Este PTG ainda não foi aprovado pelo professor.</Alert>
      )}
      <Folha orientacao="paisagem">
        <CabecalhoClinica subtitulo="Planejamento terapêutico - geral" />
        <div className="mb-2 grid grid-cols-[1fr_70mm] gap-x-6 gap-y-1">
          <CampoLinha rotulo="Paciente" valor={p.nome_completo} />
          <CampoLinha rotulo="Idade" valor={idade(p.data_nascimento, ptg.data_avaliacao || undefined)} />
          <CampoLinha rotulo="Hipótese Diagnóstico Fonoaudiológico" valor={ptg.hipotese_diagnostica} />
          <CampoLinha rotulo="Data Avaliação" valor={ptg.data_avaliacao ? data(ptg.data_avaliacao) : ''} />
          <CampoLinha rotulo="Estagiários" valor={estagiario} />
          <CampoLinha rotulo="Supervisor" valor={ptg.aprovado_por} />
        </div>
        <table className="w-full table-fixed border-collapse">
          <thead className="table-header-group">
            <tr className="text-center">
              <th className={celula}>ALTERAÇÃO</th>
              <th className={celula}>OBJETIVO ESPECÍFICO</th>
              <th className={celula}>ESTRATÉGIA</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className={`${celula} h-[60mm]`}>{ptg.alteracao}</td>
              <td className={celula}>{ptg.objetivo_especifico}</td>
              <td className={celula}>{ptg.estrategia}</td>
            </tr>
          </tbody>
        </table>
        <Assinaturas aluno={ptg.criado_por} supervisor={ptg.aprovado_por} />
      </Folha>
    </>
  );
}
