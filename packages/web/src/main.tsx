import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { WebApp } from './WebApp';
import './web.css';

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <WebApp />
    </StrictMode>
  );
}
