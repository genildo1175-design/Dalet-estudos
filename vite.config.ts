import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
import {createHash} from 'node:crypto';
import {readdirSync, readFileSync, statSync} from 'node:fs';


// Versão do aplicativo por conteúdo (26 dez 2026): cada publicação
// gera um código curto a partir dos arquivos gerados e dos arquivos
// públicos. O código vai na página (meta dalet-versao) e num
// versao.json ao lado. Ao abrir, o Dalet compara o código dele com
// o do site: se forem diferentes, pergunta se quer atualizar — no
// PC instalado e no pacote do pendrive, sem atualizar calado.
// Mesmo conteúdo gera o mesmo código, então pacote copiado da
// mesma publicação não pede atualização à toa.
function versaoDalet(): Plugin {
  const codigo = (arquivos: string[]) => {
    const hash = createHash('sha256');
    for (const nome of arquivos.filter((n) => n !== 'index.html' && n !== 'versao.json').sort()) {
      hash.update(nome);
    }
    const andar = (pasta: string) => {
      for (const item of readdirSync(pasta).sort()) {
        const caminho = path.join(pasta, item);
        if (statSync(caminho).isDirectory()) andar(caminho);
        else {
          hash.update(caminho);
          hash.update(readFileSync(caminho));
        }
      }
    };
    andar(path.resolve(__dirname, 'public'));
    return hash.digest('hex').slice(0, 16);
  };
  return {
    name: 'versao-dalet',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        const versao = codigo(Object.keys(ctx.bundle));
        return html.replace(
          '</head>',
          `<meta name="dalet-versao" content="${versao}" /></head>`,
        );
      },
    },
    generateBundle(_opcoes, bundle) {
      const versao = codigo(Object.keys(bundle));
      this.emitFile({
        type: 'asset',
        fileName: 'versao.json',
        source: JSON.stringify({versao}),
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      versaoDalet(),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
      dedupe: ['react', 'react-dom'],
    },
    build: {
      rollupOptions: {
        output: {
          // React e ícones em pedaços próprios (20 dez 2026): os
          // arquivos têm nome com hash e cache imutável no
          // servidor, então uma publicação nova do aplicativo não
          // obriga o aparelho a baixar React/ícones de novo — só o
          // pedaço do aplicativo que mudou. Medido: a primeira
          // abertura soma ~3,4 KB gzip a mais (mais pedidos
          // pequenos em paralelo); voltar depois de publicar baixa
          // ~71 KB gzip a menos.
          codeSplitting: {
            groups: [
              {
                name: 'vendor-react',
                test: /node_modules\/(react|react-dom|scheduler)\//,
              },
              {
                name: 'vendor-icones',
                test: /node_modules\/lucide-react\//,
              },
            ],
          },
        },
      },
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'lucide-react',
      ],
    },
    server: {
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
