import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { roteador } from './rotas';
import './index.css';

createRoot(document.getElementById('raiz')).render(
  <StrictMode>
    <RouterProvider router={roteador} />
  </StrictMode>,
);
