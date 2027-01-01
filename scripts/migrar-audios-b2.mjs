// Roda a migração temporária um arquivo por pedido, retomável.
// Uso (só depois de aprovação e com a função publicada):
//   B2_MIGRACAO_TOKEN=... node scripts/migrar-audios-b2.mjs [--so-faltantes]
// O token vem do ambiente de quem roda; nunca fica neste arquivo.
// Sem --so-faltantes, confere também os 37 que já estavam no B2
// (a função responde "ja-estava" sem reenviar).
import { readFileSync } from 'node:fs';

const token = process.env.B2_MIGRACAO_TOKEN;
if (!token) {
  console.error('Falta B2_MIGRACAO_TOKEN no ambiente.');
  process.exit(1);
}
const manifesto = JSON.parse(readFileSync(new URL('../manifesto-audios-b2.json', import.meta.url), 'utf8'));
const soFaltantes = process.argv.includes('--so-faltantes');
const itens = manifesto.arquivos.filter((i) => !soFaltantes || !i.estado.startsWith('ja-no-b2'));
let feitos = 0;
const falhas = [];
for (const item of itens) {
  const url = `https://dalet-estudos.vercel.app/api/migrar-audios-b2?f=${encodeURIComponent(item.origem)}`;
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'x-dalet-migracao': token } });
    const corpo = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`HTTP ${r.status} ${JSON.stringify(corpo).slice(0, 200)}`);
    feitos += 1;
    if (feitos % 25 === 0 || feitos === itens.length)
      console.log(`${feitos}/${itens.length} conferidos`);
  } catch (erro) {
    falhas.push(`${item.origem}: ${String(erro).slice(0, 240)}`);
    console.error('FALHA', falhas[falhas.length - 1]);
  }
}
console.log(`migrar-audios-b2: ${feitos}/${itens.length} ok, ${falhas.length} falha(s).`);
if (falhas.length) process.exit(1);
