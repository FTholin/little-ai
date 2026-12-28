import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PlayScreen } from './PlayScreen';
import './style.css';

const root = document.getElementById('root');
if (!root) throw new Error('Element #root not found');

createRoot(root).render(
  <StrictMode>
    <PlayScreen />
  </StrictMode>,
);
