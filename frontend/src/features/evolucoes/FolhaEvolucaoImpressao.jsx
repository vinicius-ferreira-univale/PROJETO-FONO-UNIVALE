import { useParams } from 'react-router';
import { CabecalhoClinica, CampoLinha, Folha } from '../../components/impressao/Impressao';
import { Alert, LoadingState } from '../../components/ui';
import { TIPO_PARTICIPACAO, rotulo } from '../../lib/dominio';
import { dataHora } from '../../lib/format';
import { useFolhaEvolucao } from './api';

const celula = 'border border-tinta px-2 py-1.5 align-top';

/** Cabeçalho do modelo oficial, repetido em cada folha: logos + "PACIENTE ____ Nº PRONT. ____". */
function Topo({ paciente }) {
  return (
    <>
      <CabecalhoClinica clinica univale />
      <div className="mb-3 grid grid-cols-[1fr_55mm] gap-4">
        <CampoLinha rotulo="PACIENTE" valor={paciente.nome_completo} />
        <CampoLinha rotulo="Nº PRONT." valor={paciente.cod_prontuario} />
      </div>
    </>
  );
}

/** Agrupa os participantes por atendimento (C4b), mantendo a ordem cronológica. */
function porAtendimento(participantes) {
  const grupos = [];
  for (const p of participantes) {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo?.id_atendimento === p.id_atendimento) ultimo.pessoas.push(p);
    else grupos.push({ id_atendimento: p.id_atendimento, data_hora: p.data_hora, pessoas: [p] });
  }
  return grupos;
}

/**
 * Folha de evolução (RF25, folha_evolucao.pdf): tabela DATA/HORA × EVOLUÇÃO com as evoluções aprovadas,
 * em ordem cronológica, e a página final de participantes para assinatura (C4b).
 */
export default function FolhaEvolucaoImpressao() {
  const { id } = useParams();
  const consulta = useFolhaEvolucao(id);

  if (consulta.isPending) return <LoadingState />;
  if (consulta.isError) return <Alert tom="perigo" titulo="Não foi possível montar a folha" className="mx-auto max-w-xl">{consulta.error.message}</Alert>;

  const { paciente, evolucoes, participantes, nao_aprovadas: naoAprovadas } = consulta.data;

  return (
    <>
      {naoAprovadas > 0 && (
        <Alert tom="alerta" className="mx-auto mb-4 max-w-[210mm] print:hidden">
          {naoAprovadas === 1 ? '1 evolução ainda não aprovada ficou' : `${naoAprovadas} evoluções ainda não aprovadas ficaram`} fora da folha.
        </Alert>
      )}
      <Folha>
        <Topo paciente={paciente} />
        <table className="w-full border-collapse">
          <thead className="table-header-group">
            <tr>
              <th className={`${celula} w-[28mm] text-center`}>DATA/HORA</th>
              <th className={`${celula} text-center`}>EVOLUÇÃO</th>
            </tr>
          </thead>
          <tbody>
            {evolucoes.map((e) => (
              <tr key={e.id_evolucao} className="break-inside-avoid">
                <td className={`${celula} whitespace-nowrap`}>{dataHora(e.data_hora)}</td>
                <td className={`${celula} whitespace-pre-wrap`}>{e.texto}</td>
              </tr>
            ))}
            {evolucoes.length === 0 && (
              <tr><td colSpan={2} className={`${celula} py-6 text-center text-tinta-suave`}>Nenhuma evolução aprovada.</td></tr>
            )}
          </tbody>
        </table>
      </Folha>

      {participantes.length > 0 && (
        <Folha>
          <Topo paciente={paciente} />
          <p className="mb-2 text-center text-[13px] font-bold">PARTICIPANTES DOS ATENDIMENTOS</p>
          <table className="w-full border-collapse">
            <thead className="table-header-group">
              <tr>
                <th className={`${celula} w-[28mm]`}>DATA/HORA</th>
                <th className={celula}>NOME</th>
                <th className={`${celula} w-[28mm]`}>PARTICIPAÇÃO</th>
                <th className={`${celula} w-[24mm]`}>RA / CRFa</th>
                <th className={`${celula} w-[45mm]`}>ASSINATURA</th>
              </tr>
            </thead>
            <tbody>
              {porAtendimento(participantes).map((g) => g.pessoas.map((p, i) => (
                <tr key={`${g.id_atendimento}-${p.nome_completo}`} className="break-inside-avoid">
                  {i === 0 && <td rowSpan={g.pessoas.length} className={`${celula} whitespace-nowrap`}>{dataHora(g.data_hora)}</td>}
                  <td className={celula}>{p.nome_completo}{p.autor_evolucao ? ' *' : ''}</td>
                  <td className={celula}>{rotulo(TIPO_PARTICIPACAO, p.tipo_participacao)}</td>
                  <td className={celula}>{p.identificacao || ''}</td>
                  <td className={`${celula} h-[9mm]`} />
                </tr>
              )))}
            </tbody>
          </table>
          <p className="mt-2 text-[11px] text-tinta-suave">* Autor(a) da evolução.</p>
        </Folha>
      )}
    </>
  );
}
