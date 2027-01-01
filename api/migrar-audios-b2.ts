// TEMPORÁRIO — migração de todos os áudios em uso para o Backblaze B2
// usando a chave que já está nas variáveis da Vercel (nenhum segredo
// passa pela conversa, pelo GitHub ou por esta resposta). Um arquivo
// por pedido, só do manifesto exato (42 Rádio/Podcast/Pregação/músicas
// + 576 cenas dos cursos + 3 da História), conferindo tamanho + MD5 na
// origem e no destino quando o manifesto os conhece. Protegido por
// B2_MIGRACAO_TOKEN (variável da Vercel); sem ela, responde 404.
// APAGAR este arquivo e o manifesto depois da migração conferida e da
// ativação provada ao vivo, em etapa própria aprovada.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { ITENS_MIGRACAO_B2 } from './_lib/audioB2Manifesto.ts';

const ENDPOINT = process.env.B2_ENDPOINT || 's3.us-east-005.backblazeb2.com';
const BUCKET = process.env.B2_BUCKET || 'dalet-estudos-audio-genildo1175';
const ORIGEM = 'https://dalet-estudos.vercel.app';

function assinar(metodo: string, chaveObjeto: string, corpoHash: string, consulta = '') {
  const keyId = (process.env.B2_KEY_ID_LEITURA ?? '').trim();
  const appKey = (process.env.B2_APP_KEY_LEITURA ?? '').trim();
  const regiao = ENDPOINT.split('.')[1] ?? 'us-east-005';
  const agora = new Date();
  const data = agora.toISOString().slice(0, 10).replace(/-/g, '');
  const carimbo = `${data}T${agora.toISOString().slice(11, 19).replace(/:/g, '')}Z`;
  const escopo = `${data}/${regiao}/s3/aws4_request`;
  const caminho = chaveObjeto ? `/${BUCKET}/${chaveObjeto.split('/').map(encodeURIComponent).join('/')}` : `/${BUCKET}`;
  const canonico = [
    metodo,
    caminho,
    consulta,
    `host:${ENDPOINT}\nx-amz-content-sha256:${corpoHash}\nx-amz-date:${carimbo}\n`,
    'host;x-amz-content-sha256;x-amz-date',
    corpoHash,
  ].join('\n');
  const paraAssinar = [
    'AWS4-HMAC-SHA256',
    carimbo,
    escopo,
    createHash('sha256').update(canonico).digest('hex'),
  ].join('\n');
  const h = (k: Buffer | string, t: string) => createHmac('sha256', k).update(t).digest();
  const assinatura = createHmac(
    'sha256',
    h(h(h(h(`AWS4${appKey}`, data), regiao), 's3'), 'aws4_request'),
  )
    .update(paraAssinar)
    .digest('hex');
  return {
    url: `https://${ENDPOINT}${caminho}${consulta ? `?${consulta}` : ''}`,
    cabecalhos: {
      Authorization: `AWS4-HMAC-SHA256 Credential=${keyId}/${escopo}, SignedHeaders=host;x-amz-content-sha256;x-amz-date, Signature=${assinatura}`,
      'x-amz-content-sha256': corpoHash,
      'x-amz-date': carimbo,
    },
  };
}

const HASH_VAZIO = createHash('sha256').update('').digest('hex');

async function cabeca(chaveObjeto: string) {
  const { url, cabecalhos } = assinar('HEAD', chaveObjeto, HASH_VAZIO);
  const r = await fetch(url, { method: 'HEAD', headers: cabecalhos });
  // S3/B2 responde 403 (não 404) para objeto ausente quando a chave
  // não tem permissão de listar o bucket; tratar como ausente e deixar
  // o PUT revelar o erro real, se houver.
  if (r.status === 404 || r.status === 403) return null;
  if (!r.ok) throw new Error(`HEAD ${chaveObjeto}: HTTP ${r.status}`);
  return {
    bytes: Number(r.headers.get('content-length')),
    etag: (r.headers.get('etag') ?? '').replace(/"/g, ''),
  };
}


const CORS_XML =
  '<CORSConfiguration><CORSRule>' +
  '<AllowedOrigin>https://dalet-estudos.vercel.app</AllowedOrigin>' +
  '<AllowedMethod>GET</AllowedMethod><AllowedMethod>HEAD</AllowedMethod>' +
  '<AllowedHeader>Range</AllowedHeader>' +
  '<ExposeHeader>Content-Range</ExposeHeader><ExposeHeader>Content-Length</ExposeHeader>' +
  '<ExposeHeader>Accept-Ranges</ExposeHeader><ExposeHeader>ETag</ExposeHeader>' +
  '<MaxAgeSeconds>3600</MaxAgeSeconds></CORSRule></CORSConfiguration>';

async function corsBucket(aplicar: boolean) {
  if (aplicar) {
    const corpo = Buffer.from(CORS_XML, 'utf8');
    const hash = createHash('sha256').update(corpo).digest('hex');
    const md5 = createHash('md5').update(corpo).digest('base64');
    const { url, cabecalhos } = assinar('PUT', '', hash, 'cors=');
    const r = await fetch(url, {
      method: 'PUT',
      headers: { ...cabecalhos, 'Content-MD5': md5, 'Content-Type': 'application/xml' },
      body: corpo,
    });
    if (!r.ok) throw new Error(`PUT cors HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
  }
  const { url, cabecalhos } = assinar('GET', '', HASH_VAZIO, 'cors=');
  const r = await fetch(url, { headers: cabecalhos });
  const texto = await r.text();
  if (!r.ok) throw new Error(`GET cors HTTP ${r.status} ${texto.slice(0, 200)}`);
  return texto;
}

function tokenConfere(recebido: string | string[] | undefined): boolean {
  const esperado = process.env.B2_MIGRACAO_TOKEN2 ?? process.env.B2_MIGRACAO_TOKEN ?? '';
  if (!esperado || typeof recebido !== 'string') return false;
  const a = Buffer.from(recebido);
  const b = Buffer.from(esperado);
  return a.length === b.length && timingSafeEqual(a, b);
}

export default async function handler(
  req: {
    method?: string;
    query?: Record<string, string | string[] | undefined>;
    headers?: Record<string, string | string[] | undefined>;
  },
  res: {
    status: (codigo: number) => { json: (corpo: unknown) => void; end: () => void };
    setHeader: (nome: string, valor: string) => void;
  },
): Promise<void> {
  res.setHeader('Cache-Control', 'no-store');
  if (!tokenConfere(req.headers?.['x-dalet-migracao'])) {
    res.status(404).end();
    return;
  }
  if (req.method !== 'POST') {
    res.status(405).end();
    return;
  }
  if (!process.env.B2_KEY_ID_LEITURA || !process.env.B2_APP_KEY_LEITURA) {
    res.status(503).json({ erro: 'chave B2 ausente nas variáveis' });
    return;
  }
  if (req.query?.cors === 'aplicar' || req.query?.cors === 'ler') {
    try {
      const xml = await corsBucket(req.query.cors === 'aplicar');
      res.status(200).json({ cors: req.query.cors, xml: xml.slice(0, 1000) });
    } catch (erro) {
      res.status(502).json({ cors: req.query.cors, erro: String(erro).slice(0, 300) });
    }
    return;
  }
  const bruto = req.query?.f;
  const f = Array.isArray(bruto) ? bruto[0] : bruto;
  const item = ITENS_MIGRACAO_B2.find((a) => a.origem === f);
  if (!item) {
    res.status(404).json({ erro: 'fora do manifesto exato da migração' });
    return;
  }
  const destino = `audio/${item.origem}`;
  try {
    const atual = await cabeca(destino);
    if (atual && item.bytes && item.md5 && atual.bytes === item.bytes && atual.etag === item.md5) {
      res.status(200).json({ arquivo: item.origem, estado: 'ja-estava', bytes: item.bytes });
      return;
    }
    const urlOrigem = item.fonteUrl ?? `${ORIGEM}/${item.fonteSite ?? item.origem}`;
    const origem = await fetch(urlOrigem);
    if (!origem.ok) throw new Error(`origem HTTP ${origem.status}`);
    let corpo = Buffer.from(await origem.arrayBuffer());
    // Voz dos cursos: a origem atual é MP3 codificado em texto.
    if (item.fonteSite?.endsWith('.mp3.b64.txt'))
      corpo = Buffer.from(corpo.toString('utf8').trim(), 'base64');
    const bytes = corpo.length;
    const md5 = createHash('md5').update(corpo).digest('hex');
    if (item.bytes && bytes !== item.bytes) throw new Error('tamanho da origem diverge do manifesto');
    if (item.md5 && md5 !== item.md5)
      throw new Error('MD5 da origem diverge do manifesto');
    const corpoHash = createHash('sha256').update(corpo).digest('hex');
    const { url, cabecalhos } = assinar('PUT', destino, corpoHash);
    const envio = await fetch(url, {
      method: 'PUT',
      headers: {
        ...cabecalhos,
        'Content-Type': item.origem.endsWith('.ogg') ? 'audio/ogg' : 'audio/mpeg',
        'Content-Length': String(bytes),
      },
      body: corpo,
    });
    if (!envio.ok)
      throw new Error(`PUT HTTP ${envio.status} ${(await envio.text()).slice(0, 160)}`);
    const depois = await cabeca(destino);
    if (!depois || depois.bytes !== bytes || depois.etag !== md5)
      throw new Error('conferência no destino falhou');
    res.status(200).json({ arquivo: item.origem, estado: 'enviado-e-conferido', bytes, md5 });
  } catch (erro) {
    res.status(502).json({ arquivo: item.origem, erro: String(erro).slice(0, 240) });
  }
}
