/**
 * Fontes sob demanda (corte lote 3, 29 dez 2026): a abertura só
 * pede Cormorant Garamond + Plus Jakarta Sans (index.html). Lora
 * (estilo confortável) e JetBrains Mono (estudo/números) só entram
 * quando uma tela/escolha que as usa aparece — mesma família e
 * mesmos pesos de antes, sem mudar o visual de quem as usa.
 */
const carregadas = new Set<string>();

function garantir(chave: string, href: string): void {
  if (typeof document === 'undefined' || carregadas.has(chave)) return;
  carregadas.add(chave);
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  document.head.appendChild(link);
}

export function garantirFonteLora(): void {
  garantir(
    'lora',
    'https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,500;0,600;1,400&display=swap',
  );
}

export function garantirFonteMono(): void {
  garantir(
    'jetbrains-mono',
    'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap',
  );
}
