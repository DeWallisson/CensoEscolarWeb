import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import 'bootstrap/dist/css/bootstrap.min.css';

// Ponto de entrada do React na aplicação. Inicializa React dentro de <StrictMode>, habilita o roteamento via <BrowserRouter>, importa o CSS do Bootstrap e renderiza <App/> dentro de root.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    
      <App />
    
  </StrictMode>,
);