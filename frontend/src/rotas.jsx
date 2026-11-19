import { createBrowserRouter } from 'react-router';
import LayoutComSessao from './features/auth/LayoutComSessao';
import LoginPage from './features/auth/LoginPage';
import MinhaContaPage from './features/auth/MinhaContaPage';
import InicioPage from './features/inicio/InicioPage';
import PacientesPage from './features/pacientes/PacientesPage';
import FichaPacientePage from './features/pacientes/FichaPacientePage';
import AgendaPage from './features/agenda/AgendaPage';
import AtendimentoPage from './features/agenda/AtendimentoPage';
import RelatorioImpressao from './features/relatorios/RelatorioImpressao';
import AtendimentosPage from './features/agenda/AtendimentosPage';
import ModelosTextoPage from './features/sistema/ModelosTextoPage';
import ConfiguracoesPage from './features/sistema/ConfiguracoesPage';
import SobrePage from './features/sistema/SobrePage';
import TecnicoPage from './features/sistema/TecnicoPage';
import PermissoesPage from './features/sistema/PermissoesPage';
import ExamesPage from './features/sistema/ExamesPage';
import ResponsaveisPage from './features/pacientes/ResponsaveisPage';
import ClinicasPage from './features/sistema/ClinicasPage';
import AcademicoPage from './features/academico/AcademicoPage';
import EquipePage from './features/equipe/EquipePage';
import AnamnesePage from './features/anamneses/AnamnesePage';
import PendenciasPage from './features/painel/PendenciasPage';
import RelatoriosPage from './features/relatorios/RelatoriosPage';
import NotificacoesPage from './features/notificacoes/NotificacoesPage';
import VitrineFormularioPage from './features/dev/VitrineFormularioPage';
import VitrineImpressaoPage from './features/dev/VitrineImpressaoPage';
import { LayoutImpressao } from './components/impressao/Impressao';
import FolhaEvolucaoImpressao from './features/evolucoes/FolhaEvolucaoImpressao';
import PtdImpressao from './features/ptds/PtdImpressao';
import PtgImpressao from './features/ptgs/PtgImpressao';
import AnamneseImpressao from './features/anamneses/AnamneseImpressao';
import NaoEncontradoPage from './features/inicio/NaoEncontradoPage';
import VitrinePage from './features/dev/VitrinePage';

// Telas ainda não feitas: rota já existe e mostra a etapa do roadmap que a entrega.

export const roteador = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    // Impressões oficiais (RNF09): login, sem menu.
    path: '/imprimir',
    element: <LayoutImpressao />,
    children: [
      { path: 'pacientes/:id/evolucoes', element: <FolhaEvolucaoImpressao /> },
      { path: 'atendimentos/:id/ptd', element: <PtdImpressao /> },
      { path: 'pacientes/:id/ptg', element: <PtgImpressao /> },
      { path: 'anamneses/:id', element: <AnamneseImpressao /> },
      { path: 'relatorios', element: <RelatorioImpressao /> },
    ],
  },
  {
    // Tudo aqui dentro exige login; o menu mostra só o que o perfil pode abrir.
    element: <LayoutComSessao />,
    children: [
      { index: true, element: <InicioPage /> },
      { path: 'minha-conta', element: <MinhaContaPage /> },
      { path: 'agenda', element: <AgendaPage /> },
      { path: 'atendimentos', element: <AtendimentosPage /> },
      { path: 'atendimentos/:id', element: <AtendimentoPage /> },
      { path: 'pacientes/:idPaciente/anamneses/nova', element: <AnamnesePage /> },
      { path: 'anamneses/:id', element: <AnamnesePage /> },
      { path: 'pacientes', element: <PacientesPage /> },
      { path: 'pacientes/:id', element: <FichaPacientePage /> },
      { path: 'documentos', element: <PendenciasPage /> },
      { path: 'notificacoes', element: <NotificacoesPage /> },
      { path: 'relatorios', element: <RelatoriosPage /> },
      { path: 'cadastros/equipe', element: <EquipePage /> },
      { path: 'cadastros/academico', element: <AcademicoPage /> },
      { path: 'cadastros/clinicas', element: <ClinicasPage /> },
      { path: 'cadastros/exames', element: <ExamesPage /> },
      { path: 'cadastros/responsaveis', element: <ResponsaveisPage /> },
      { path: 'sistema/modelos-texto', element: <ModelosTextoPage /> },
      { path: 'sistema/configuracoes', element: <ConfiguracoesPage /> },
      { path: 'sobre', element: <SobrePage /> },
      { path: 'sistema/tecnico', element: <TecnicoPage /> },
      { path: 'sistema/permissoes', element: <PermissoesPage /> },
      { path: '*', element: <NaoEncontradoPage /> },
    ],
  },
  // Só em desenvolvimento: vitrine dos componentes base (sem login).
  ...(import.meta.env.DEV ? [
    { path: '/vitrine', element: <VitrinePage /> },
    { path: '/vitrine/formulario', element: <VitrineFormularioPage /> },
    { path: '/vitrine/impressao', element: <VitrineImpressaoPage /> },
  ] : []),
]);
