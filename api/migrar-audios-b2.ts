// TEMPORÁRIO — migração dos 37 áudios para o Backblaze B2 usando a
// chave que já está nas variáveis da Vercel (nenhum segredo passa pela
// conversa, pelo GitHub ou por esta resposta). Um arquivo por pedido,
// só da lista exata abaixo, conferindo tamanho + MD5 na origem e no
// destino. Protegido por B2_MIGRACAO_TOKEN (variável da Vercel); sem
// ela, responde 404. APAGAR este arquivo depois da migração conferida
// 37/37, na mesma etapa que ligar B2_AUDIO_ATIVO=1.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const ENDPOINT = process.env.B2_ENDPOINT || 's3.us-east-005.backblazeb2.com';
const BUCKET = process.env.B2_BUCKET || 'dalet-estudos-audio-genildo1175';
const ORIGEM = 'https://dalet-estudos.vercel.app';

const ARQUIVOS: Array<{ origem: string; bytes: number; md5: string }> = [
  { origem: 'musicas/gymnopedie-no-1.mp3', bytes: 2246180, md5: '249a3a201b3abeb3d0b62f4a18fb18fa' },
  { origem: 'musicas/meditation-impromptu-01.mp3', bytes: 2554690, md5: '47080a13eb996b48546496756d3176bf' },
  { origem: 'musicas/meditation-impromptu-02.mp3', bytes: 2990099, md5: '4aa858bb4d17fdb40aee734ea1d57132' },
  { origem: 'musicas/meditation-impromptu-03.mp3', bytes: 3063764, md5: '0ffb0518add8954681a0ae3ef4623322' },
  { origem: 'musicas/morning.mp3', bytes: 1840879, md5: '819decef61ddde591bd9541a4e555abe' },
  { origem: 'musicas/piano-emocional.mp3', bytes: 2806509, md5: '8a0f483524926d310c3c16b9f6532251' },
  { origem: 'podcast/moody-bencao-pecados-perdoados.mp3', bytes: 5007087, md5: '14328d0d862c009e044dbfce1742385e' },
  { origem: 'podcast/murray-grande-amor-de-deus.mp3', bytes: 5585967, md5: '9198bfd51233e002859b869ba9e2a2c8' },
  { origem: 'pregacao/edwards-pecadores-maos-deus-irado-v2.mp3', bytes: 22165503, md5: '82833f5d9d131911e2607a98d93ade4d' },
  { origem: 'pregacao/spurgeon-luz-natural-espiritual-v2.mp3', bytes: 23773767, md5: '72fbbe7d016f6875903a8e9216333d9d' },
  { origem: 'radio/amazing-grace-usaf-band.mp3', bytes: 2000396, md5: '393377de06377bc325dbed0af83c7851' },
  { origem: 'radio/kevin-macleod-angels-we-have-heard-piano.mp3', bytes: 5961054, md5: 'fdeb897b2ecbf9f34afcc0b3544a3d03' },
  { origem: 'radio/kevin-macleod-brandenburg-no4-1-bwv1049.mp3', bytes: 14156353, md5: '9eeefd279b9c91f3e0af793bb94401a9' },
  { origem: 'radio/kevin-macleod-evening-fall-piano.mp3', bytes: 5397796, md5: '378f29bee7b9dcaf32d4fd488728b622' },
  { origem: 'radio/kevin-macleod-relent.mp3', bytes: 2804837, md5: '92aa214c3cdcfb79202eee7f5f872fa2' },
  { origem: 'radio/kevin-macleod-virtutes-instrumenti.mp3', bytes: 10486513, md5: 'ba666a3318735e2af888545fb0cea6c0' },
  { origem: 'radio/kevin-macleod-windswept.mp3', bytes: 3333706, md5: '493932ad3e7912aa3d629228070a90e5' },
  { origem: 'radio/lee-wastler-dusty-streets.mp3', bytes: 11684093, md5: '9979525525f75807b865f6b423dc46a0' },
  { origem: 'radio/lee-wastler-glory-to-the-king.mp3', bytes: 4960557, md5: '484147faf585ab6b733380e6c307ce0d' },
  { origem: 'radio/lee-wastler-grace-abound.mp3', bytes: 8002917, md5: 'a1a787ab573133086a9e1fdcfc5860b4' },
  { origem: 'radio/lee-wastler-i-wish.mp3', bytes: 9785513, md5: '2416fa74f759f9901af86fc67e20871b' },
  { origem: 'radio/lee-wastler-i-worship-thee.mp3', bytes: 7582868, md5: 'e6ef76498f6f858749837b248d7677ac' },
  { origem: 'radio/sascha-ende-a-solis-ortus-cardine.mp3', bytes: 12299776, md5: 'b5e939989302bdd2109ed37e3588caed' },
  { origem: 'radio/sascha-ende-amazing-grace.mp3', bytes: 14450240, md5: 'd70861485057de0cca5a36f5da1c1165' },
  { origem: 'radio/sascha-ende-childhood.mp3', bytes: 7706706, md5: '28610bb466a73a0e018b97ffe1e2d0d0' },
  { origem: 'radio/sascha-ende-emotional-piano.mp3', bytes: 3958960, md5: 'ea6ba2469acc2ae0ae592b594a001efa' },
  { origem: 'radio/sascha-ende-flying-angels-2025.mp3', bytes: 8267840, md5: '4b83db48a443f1a607eb50ed8cbf2b8b' },
  { origem: 'radio/sascha-ende-hallelujah.mp3', bytes: 5422912, md5: '78df7d611b7d8dbc6828733431a8ef8a' },
  { origem: 'radio/sascha-ende-hymnus-a-patre-unigenite.mp3', bytes: 8679360, md5: '53e9178771a4464aeef29002bc023b06' },
  { origem: 'radio/sascha-ende-lift-me-up-sweet-jesus.mp3', bytes: 8308416, md5: '3bf3707cbb7fba8dda0e4dcabafca0cb' },
  { origem: 'radio/sascha-ende-like-the-deer-instrumental.mp3', bytes: 9120453, md5: '0df1abaae01f81bc6b2acdea38878ae0' },
  { origem: 'radio/sascha-ende-peace.mp3', bytes: 9255808, md5: '25d062f69bfdd9d314f59a16007fcaa1' },
  { origem: 'radio/sascha-ende-ride-on-shining-glory.mp3', bytes: 12431936, md5: 'f79f6fbff62f84e878955ca34bd21f5e' },
  { origem: 'radio/sascha-ende-those-left-behind.mp3', bytes: 4978048, md5: '3ebd5208b183426e6290fdf9c3d472b4' },
  { origem: 'radio/sascha-ende-wake-up.mp3', bytes: 4233520, md5: '18c3f1987873e8a2243465dad4aa61b0' },
  { origem: 'radio/scott-buckley-hymn.mp3', bytes: 4855797, md5: 'fd3285743247f21b151109aecddf3c4a' },
  { origem: 'radio/scott-buckley-o-come-all-ye-faithful.mp3', bytes: 5827577, md5: 'ad19f855f9aec2e04ee598e61b4563f2' },
];

function assinar(metodo: string, chaveObjeto: string, corpoHash: string) {
  const keyId = (process.env.B2_KEY_ID_LEITURA ?? '').trim();
  const appKey = (process.env.B2_APP_KEY_LEITURA ?? '').trim();
  const regiao = ENDPOINT.split('.')[1] ?? 'us-east-005';
  const agora = new Date();
  const data = agora.toISOString().slice(0, 10).replace(/-/g, '');
  const carimbo = `${data}T${agora.toISOString().slice(11, 19).replace(/:/g, '')}Z`;
  const escopo = `${data}/${regiao}/s3/aws4_request`;
  const caminho = `/${BUCKET}/${chaveObjeto.split('/').map(encodeURIComponent).join('/')}`;
  const canonico = [
    metodo,
    caminho,
    '',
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
    url: `https://${ENDPOINT}${caminho}`,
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

function tokenConfere(recebido: string | string[] | undefined): boolean {
  const esperado = process.env.B2_MIGRACAO_TOKEN ?? '';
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
  const bruto = req.query?.f;
  const f = Array.isArray(bruto) ? bruto[0] : bruto;
  const item = ARQUIVOS.find((a) => a.origem === f);
  if (!item) {
    res.status(404).json({ erro: 'fora da lista exata dos 37' });
    return;
  }
  const destino = `audio/${item.origem}`;
  try {
    const atual = await cabeca(destino);
    if (atual && atual.bytes === item.bytes && atual.etag === item.md5) {
      res.status(200).json({ arquivo: item.origem, estado: 'ja-estava', bytes: item.bytes });
      return;
    }
    const origem = await fetch(`${ORIGEM}/${item.origem}`);
    if (!origem.ok) throw new Error(`origem HTTP ${origem.status}`);
    const corpo = Buffer.from(await origem.arrayBuffer());
    if (corpo.length !== item.bytes) throw new Error('tamanho da origem diverge do manifesto');
    if (createHash('md5').update(corpo).digest('hex') !== item.md5)
      throw new Error('MD5 da origem diverge do manifesto');
    const corpoHash = createHash('sha256').update(corpo).digest('hex');
    const { url, cabecalhos } = assinar('PUT', destino, corpoHash);
    const envio = await fetch(url, {
      method: 'PUT',
      headers: {
        ...cabecalhos,
        'Content-Type': 'audio/mpeg',
        'Content-Length': String(item.bytes),
      },
      body: corpo,
    });
    if (!envio.ok)
      throw new Error(`PUT HTTP ${envio.status} ${(await envio.text()).slice(0, 160)}`);
    const depois = await cabeca(destino);
    if (!depois || depois.bytes !== item.bytes || depois.etag !== item.md5)
      throw new Error('conferência no destino falhou');
    res.status(200).json({ arquivo: item.origem, estado: 'enviado-e-conferido', bytes: item.bytes });
  } catch (erro) {
    res.status(502).json({ arquivo: item.origem, erro: String(erro).slice(0, 240) });
  }
}
