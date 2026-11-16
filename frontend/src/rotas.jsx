import { createBrowserRouter } from 'react-router';
import InicioPage from './features/inicio/InicioPage';
import NaoEncontradoPage from './features/inicio/NaoEncontradoPage';
import VitrinePage from './features/dev/VitrinePage';

// Uma rota por tela. O layout com menu (app shell) entra na etapa 3.5; rotas protegidas na 4.3.
export const roteador = createBrowserRouter([
  { path: '/', element: <InicioPage /> },
  // Só em desenvolvimento: vitrine dos componentes base.
  ...(import.meta.env.DEV ? [{ path: '/vitrine', element: <VitrinePage /> }] : []),
  { path: '*', element: <NaoEncontradoPage /> },
]);
