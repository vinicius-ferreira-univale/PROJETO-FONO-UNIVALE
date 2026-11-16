import { useParams } from 'react-router';
import { Assinaturas, CabecalhoClinica, CampoLinha, Folha } from '../../components/impressao/Impressao';
import { Alert, LoadingState } from '../../components/ui';
import { data } from '../../lib/format';
import { useAnamnese } from './api';
import { obterEsquema } from './esquemas';

// Impressão de qualquer anamnese a partir do esquema da versão em que foi preenchida (RF37, regra 4 do M09).
// Reproduz o papel: "( X )" no que foi marcado e "( )" no resto; campo vazio sai com linha em branco para preencher à mão.

const rotuloOpcao = (o, campo) => campo.rotulos?.[o] ?? String(o).replace(/_/g, ' ');
const vazio = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);

function Marca({ marcado, children }) {
  return (
    <span className="mr-3 inline-block whitespace-nowrap">
      <span className="font-mono">({marcado ? 'X' : ' '})</span> {children}
    </span>
  );
}

/** Opções de escolha única/múltipla, inclusive o "outro" com o texto escrito. */
function Opcoes({ campo, valor }) {
  const lista = Array.isArray(valor) ? valor : [valor];
  const marcadas = new Set(lista.filter((v) => typeof v === 'string'));
  const outro = Array.isArray(valor)
    ? lista.find((v) => v && typeof v === 'object')?.outro
    : valor && typeof valor === 'object' && valor.valor === 'outro' ? valor.texto : undefined;
  return (
    <span className="leading-relaxed">
      {campo.opcoes.map((o) => <Marca key={o} marcado={marcadas.has(o)}>{rotuloOpcao(o, campo)}</Marca>)}
      {campo.outro && (
        <Marca marcado={outro !== undefined}>
          Outro: <span className="inline-block min-w-[30mm] border-b border-tinta px-1">{outro || ''}</span>
        </Marca>
      )}
    </span>
  );
}

function Campo({ campo, valor }) {
  const rotulo = <span className="font-bold">{campo.rotulo}: </span>;
  switch (campo.tipo) {
    case 'texto_longo':
      return (
        <div className="break-inside-avoid">
          {rotulo}
          {vazio(valor)
            ? <><span className="block h-[6mm] border-b border-tinta" /><span className="block h-[6mm] border-b border-tinta" /></>
            : <p className="whitespace-pre-wrap border-b border-tinta pb-1">{valor}</p>}
        </div>
      );
    case 'texto':
    case 'assinatura':
    case 'numero':
    case 'escala':
      return <CampoLinha rotulo={campo.rotulo} valor={vazio(valor) ? '' : String(valor)} className="break-inside-avoid" />;
    case 'data':
      return <CampoLinha rotulo={campo.rotulo} valor={vazio(valor) ? '' : data(valor)} className="break-inside-avoid" />;
    case 'sim_nao':
      return <p className="break-inside-avoid">{rotulo}<Marca marcado={valor === true}>Sim</Marca><Marca marcado={valor === false}>Não</Marca></p>;
    case 'escolha_unica':
    case 'multipla_escolha':
      return <p className="break-inside-avoid">{rotulo}<Opcoes campo={campo} valor={valor} /></p>;
    case 'lista_itens': {
      const respostas = valor && typeof valor === 'object' ? valor : {};
      const celula = 'border border-tinta px-1.5 py-0.5';
      return (
        <div>
          {rotulo}
          <table className="mt-1 w-full border-collapse text-[11px]">
            <thead className="table-header-group">
              <tr>
                <th className={`${celula} text-left`}>Item</th>
                {campo.opcoes.map((o) => <th key={o} className={`${celula} w-[22mm] capitalize`}>{rotuloOpcao(o, campo)}</th>)}
              </tr>
            </thead>
            <tbody>
              {campo.itens.map((item) => (
                <tr key={item} className="break-inside-avoid">
                  <td className={`${celula} capitalize`}>{item}</td>
                  {campo.opcoes.map((o) => <td key={o} className={`${celula} text-center`}>{respostas[item] === o ? 'X' : ''}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    default:
      return <CampoLinha rotulo={campo.rotulo} valor={vazio(valor) ? '' : JSON.stringify(valor)} />;
  }
}

export default function AnamneseImpressao() {
  const { id } = useParams();
  const consulta = useAnamnese(id);

  if (consulta.isPending) return <LoadingState />;
  if (consulta.isError) return <Alert tom="perigo" titulo="Não foi possível montar a anamnese" className="mx-auto max-w-xl">{consulta.error.message}</Alert>;

  const anamnese = consulta.data;
  const esquema = obterEsquema(anamnese.tipo_formulario, anamnese.versao_formulario);
  if (!esquema) {
    return <Alert tom="perigo" className="mx-auto max-w-xl">Formulário {anamnese.tipo_formulario} versão {anamnese.versao_formulario} não encontrado.</Alert>;
  }
  const resposta = anamnese.resposta || {};

  return (
    <>
      {anamnese.situacao !== 'APROVADO' && (
        <Alert tom="alerta" className="mx-auto mb-4 max-w-[210mm] print:hidden">Esta anamnese ainda não foi aprovada pelo professor.</Alert>
      )}
      <Folha>
        <CabecalhoClinica clinica univale />
        <p className="mb-3 text-center text-[14px] font-bold uppercase">{esquema.titulo}</p>
        <div className="mb-4 grid grid-cols-[1fr_45mm] gap-4">
          <CampoLinha rotulo="Data da avaliação" valor={data(anamnese.data_avaliacao)} />
          <CampoLinha rotulo="Versão do formulário" valor={anamnese.versao_formulario} />
        </div>
        <div className="flex flex-col gap-4">
          {esquema.secoes.map((secao) => (
            <section key={secao.id}>
              <h2 className="mb-2 border-b-2 border-tinta pb-0.5 text-[13px] font-bold uppercase break-after-avoid">{secao.titulo}</h2>
              <div className="flex flex-col gap-1.5">
                {secao.campos.map((campo) => <Campo key={campo.id} campo={campo} valor={resposta[campo.id]} />)}
              </div>
            </section>
          ))}
        </div>
        <Assinaturas aluno={anamnese.criado_por} supervisor={anamnese.aprovado_por} />
      </Folha>
    </>
  );
}
