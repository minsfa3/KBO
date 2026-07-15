import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { KBOStandingsPage } from './components/KBOStandingsPage';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <KBOStandingsPage />
  </StrictMode>,
);
