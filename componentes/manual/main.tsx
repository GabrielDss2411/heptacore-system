import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../src/estilos/base.css';
import './manual.css';
import { Manual } from './Manual';

createRoot(document.getElementById('manual')!).render(
  <StrictMode>
    <Manual />
  </StrictMode>,
);
