import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { AuthProvider, AdTrackingProvider } from './components/Providers.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <AdTrackingProvider>
        <App />
      </AdTrackingProvider>
    </AuthProvider>
  </StrictMode>,
);
