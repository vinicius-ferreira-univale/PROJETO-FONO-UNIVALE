import { Assinaturas, BotaoImprimir, CabecalhoClinica, CampoLinha, Folha } from '../../components/impressao/Impressao';

// Só em desenvolvimento (/vitrine/impressao): confere a base de impressão com dados fictícios, retrato e paisagem.
export default function VitrineImpressaoPage() {
  return (
    <div className="min-h-tela bg-superficie-2 p-4 print:bg-papel print:p-0">
      <div className="mb-4 flex justify-end print:hidden"><BotaoImprimir /></div>
      <Folha>
        <CabecalhoClinica clinica univale />
        <div className="mb-3 grid grid-cols-[1fr_55mm] gap-4">
          <CampoLinha rotulo="PACIENTE" valor="Paciente Fictício da Silva" />
          <CampoLinha rotulo="Nº PRONT." valor="2026-0001" />
        </div>
        <p>Folha retrato (folha de evolução, anamneses).</p>
      </Folha>
      <Folha orientacao="paisagem">
        <CabecalhoClinica subtitulo="Planejamento terapêutico - diário" />
        <div className="grid grid-cols-[1fr_40mm_50mm] gap-4">
          <CampoLinha rotulo="Paciente" valor="Paciente Fictício da Silva" />
          <CampoLinha rotulo="Idade" valor="7 anos" />
          <CampoLinha rotulo="Data Avaliação" valor="05/11/2026" />
        </div>
        <p className="mt-3">Folha paisagem (PTD, PTG).</p>
        <Assinaturas aluno="Aluna Fictícia" supervisor="Professora Fictícia" />
      </Folha>
    </div>
  );
}
