import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {AvisosInstalavel, registrarInstalavel} from './instalavel.tsx';
import './index.css';

// Depois de uma publicação, uma página aberta há tempos pode pedir
// um pedaço preguiçoso (chunk) da versão anterior, que já não
// existe no servidor — a leitura então “não monta”. Ao detectar
// essa falha de carregamento, recarrega uma vez para pegar a
// versão atual; a trava por tempo evita laço de recarregamento.
window.addEventListener('vite:preloadError', (evento) => {
  const chave = 'dalet-recarregou-por-chunk';
  const ultima = Number(sessionStorage.getItem(chave) ?? 0);
  if (Date.now() - ultima > 30_000) {
    evento.preventDefault();
    sessionStorage.setItem(chave, String(Date.now()));
    window.location.reload();
  }
});

createRoot(document.getElementById('root')!).render(
  <>
    <App />
    <AvisosInstalavel />
  </>,
);

// Instalável e sem internet para o que já foi aberto (21 dez 2026).
registrarInstalavel();
