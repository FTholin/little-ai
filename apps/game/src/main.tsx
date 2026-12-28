import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const root = document.getElementById('root');
if (!root) throw new Error('Element #root not found');

createRoot(root).render(
  <StrictMode>
    <main>
      <h1>Little AI</h1>
      <p>Le jeu est en construction.</p>
    </main>
  </StrictMode>,
);
