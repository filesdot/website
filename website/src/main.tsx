import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { NeonAuthUIProvider } from '@neondatabase/neon-js/auth/react';
import { App } from './App';
import { authClient } from './lib/auth';
import '@neondatabase/neon-js/ui/css';
import './index.css';

type AuthUIClient = Parameters<typeof NeonAuthUIProvider>[0]['authClient'];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <NeonAuthUIProvider authClient={authClient as unknown as AuthUIClient}>
        <App />
      </NeonAuthUIProvider>
    </BrowserRouter>
  </StrictMode>
);
