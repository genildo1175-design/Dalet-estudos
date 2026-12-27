import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {AvisosInstalavel, registrarInstalavel} from './instalavel.tsx';
import './index.css';

// Quem adiou a atualização pode abrir uma tela nunca aberta cuja
// parte preguiçosa (chunk) da versão guardada já não existe no
// servidor. Em vez de recarregar calado ou quebrar a leitura,
// mostra o aviso de atualização para a pessoa decidir (26 dez
// 2026: atualizar nunca é forçado).
window.addEventListener('vite:preloadError', (evento) => {
  evento.preventDefault();
  window.dispatchEvent(new Event('dalet-nova-versao'));
});

createRoot(document.getElementById('root')!).render(
  <>
    <App />
    <AvisosInstalavel />
  </>,
);

// Instalável e sem internet para o que já foi aberto (21 dez 2026).
registrarInstalavel();
