import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from './components/ui';
import { AvisosApp } from './components/layout/AvisosApp';
import { SessaoProvider } from './features/auth/sessao';
import { clienteConsultas } from './lib/consultas';
import { roteador } from './rotas';
import './index.css';

createRoot(document.getElementById('raiz')).render(
  <StrictMode>
    <QueryClientProvider client={clienteConsultas}>
      <SessaoProvider>
        <ToastProvider>
          <AvisosApp />
          <RouterProvider router={roteador} />
        </ToastProvider>
      </SessaoProvider>
    </QueryClientProvider>
  </StrictMode>,
);
