import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { ToastProvider } from './components/ui';
import { roteador } from './rotas';
import './index.css';

createRoot(document.getElementById('raiz')).render(
  <StrictMode>
    <ToastProvider>
      <RouterProvider router={roteador} />
    </ToastProvider>
  </StrictMode>,
);
