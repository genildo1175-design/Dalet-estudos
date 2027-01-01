// Áudio do Dalet servido do Backblaze B2 (bucket privado) por endereço
// assinado de curta duração. A troca dos 37 áudios antigos só liga com
// B2_AUDIO_ATIVO=1 na Vercel, depois da migração conferida arquivo a
// arquivo; sem a variável, sem chave ou com qualquer falta de
// configuração, volta para o arquivo local em public/ — publicar antes
// da hora não quebra nada, e desligar a variável é o caminho de volta.
// O áudio hebraico (929 capítulos, 1 jan 2027) só existe no B2, então
// a pasta hebraico serve do B2 sempre que a chave está presente, sem
// depender de B2_AUDIO_ATIVO e sem mexer nos outros áudios. Endpoint e
// bucket não são segredo; a chave fica só nas variáveis da Vercel.
import { createHash, createHmac } from 'node:crypto';

const PASTAS = ['radio', 'podcast', 'pregacao', 'musicas', 'hebraico'];
const VALIDADE_SEGUNDOS = 3600;
const ENDPOINT_PADRAO = 's3.us-east-005.backblazeb2.com';
const BUCKET_PADRAO = 'dalet-estudos-audio-genildo1175';

export function caminhoAudioValido(f: string): boolean {
  if (f.includes('..') || f.includes('\\') || f.startsWith('/')) return false;
  const partes = f.split('/');
  return (
    partes.length === 2 &&
    PASTAS.includes(partes[0]) &&
    /^[a-z0-9][a-z0-9-]*\.(mp3|opus|ogg|m4a)$/.test(partes[1])
  );
}

function hmac(chave: Buffer | string, texto: string): Buffer {
  return createHmac('sha256', chave).update(texto, 'utf8').digest();
}

// Endereço assinado S3 (SigV4) para leitura de um objeto do B2.
export function enderecoAssinadoB2(opcoes: {
  endpoint: string;
  bucket: string;
  chaveObjeto: string;
  keyId: string;
  appKey: string;
  agora?: Date;
}): string {
  const { endpoint, bucket, chaveObjeto, keyId, appKey } = opcoes;
  const agora = opcoes.agora ?? new Date();
  const regiao = endpoint.split('.')[1] ?? 'us-east-005';
  const data = agora.toISOString().slice(0, 10).replace(/-/g, '');
  const carimbo = `${data}T${agora.toISOString().slice(11, 19).replace(/:/g, '')}Z`;
  const escopo = `${data}/${regiao}/s3/aws4_request`;
  const caminho = `/${bucket}/${chaveObjeto.split('/').map(encodeURIComponent).join('/')}`;
  const consulta = new URLSearchParams({
    'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
    'X-Amz-Credential': `${keyId}/${escopo}`,
    'X-Amz-Date': carimbo,
    'X-Amz-Expires': String(VALIDADE_SEGUNDOS),
    'X-Amz-SignedHeaders': 'host',
  });
  const consultaOrdenada = [...consulta.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');
  const pedidoCanonico = [
    'GET',
    caminho,
    consultaOrdenada,
    `host:${endpoint}\n`,
    'host',
    'UNSIGNED-PAYLOAD',
  ].join('\n');
  const hashPedido = createHash('sha256').update(pedidoCanonico, 'utf8').digest('hex');
  const paraAssinar = ['AWS4-HMAC-SHA256', carimbo, escopo, hashPedido].join('\n');
  const kData = hmac(`AWS4${appKey}`, data);
  const kRegiao = hmac(kData, regiao);
  const kServico = hmac(kRegiao, 's3');
  const kAssinatura = hmac(kServico, 'aws4_request');
  const assinatura = createHmac('sha256', kAssinatura).update(paraAssinar, 'utf8').digest('hex');
  return `https://${endpoint}${caminho}?${consultaOrdenada}&X-Amz-Signature=${assinatura}`;
}

export default function handler(
  req: { query?: Record<string, string | string[] | undefined> },
  res: {
    status: (codigo: number) => { end: () => void };
    setHeader: (nome: string, valor: string) => void;
    end: () => void;
  },
): void {
  const bruto = req.query?.f;
  const f = Array.isArray(bruto) ? bruto[0] : bruto;
  if (!f || !caminhoAudioValido(f)) {
    res.status(404).end();
    return;
  }
  const keyId = process.env.B2_KEY_ID_LEITURA?.trim();
  const appKey = process.env.B2_APP_KEY_LEITURA?.trim();
  const ativo =
    process.env.B2_AUDIO_ATIVO === '1' || f.startsWith('hebraico/');
  const destino =
    ativo && keyId && appKey
      ? enderecoAssinadoB2({
          endpoint: process.env.B2_ENDPOINT || ENDPOINT_PADRAO,
          bucket: process.env.B2_BUCKET || BUCKET_PADRAO,
          chaveObjeto: `audio/${f}`,
          keyId,
          appKey,
        })
      : `/${f}`;
  res.status(302);
  res.setHeader('Location', destino);
  res.setHeader('Cache-Control', 'no-store');
  res.end();
}
