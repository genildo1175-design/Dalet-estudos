// Parte pública do ADM do Dalet Estudos (GET, sem login).
// Arquivo com "_" na frente: não vira função própria na Vercel
// (limite de 12 do Hobby). Quem recebe a chamada é
// api/adm/dashboard.ts?so=publico, que repassa para cá.
// Devolve só o que o aplicativo precisa para se desenhar:
// quais módulos estão desligados e o aviso ativo, se houver.
// Nenhum dado pessoal: nada de nome, e-mail, acesso ou conteúdo.
// Módulo protegido nunca entra na lista de desligados, mesmo se
// alguém mexer no banco na mão.
// Tolerante pré-013: sem as colunas/tabelas novas (ou sem
// configuração no servidor), devolve listas vazias e o aplicativo
// abre normal, com tudo ligado e sem aviso.
import {
  chamarRest,
  configServidor,
  moduloProtegido,
  responder,
  type PedidoAdm,
  type RespostaAdm,
} from './_dono.ts';

const CACHE = 'public, s-maxage=60, stale-while-revalidate=300';
const VAZIO = { desligados: [] as string[], aviso: null as { texto: string } | null };

export async function handlerPublico(req: PedidoAdm, res: RespostaAdm): Promise<void> {
  if (req.method && req.method !== 'GET') {
    responder(res, 405, { erro: 'Método não permitido.' });
    return;
  }
  const config = configServidor();
  if (!config) {
    responder(res, 200, VAZIO, CACHE);
    return;
  }
  const [modulos, avisos] = await Promise.all([
    chamarRest(config, 'dalet_adm_modulos?select=modulo_id&ligado=eq.false&limit=200'),
    chamarRest(config, 'dalet_adm_avisos?select=texto&ativo=eq.true&limit=1'),
  ]);
  const desligados =
    modulos.ok && Array.isArray(modulos.dados)
      ? (modulos.dados as Array<{ modulo_id?: string }>)
          .map((m) => m.modulo_id)
          .filter(
            (id): id is string =>
              typeof id === 'string' && id.length > 0 && !moduloProtegido(id),
          )
      : [];
  let aviso: { texto: string } | null = null;
  if (avisos.ok && Array.isArray(avisos.dados)) {
    const texto = (avisos.dados[0] as { texto?: string } | undefined)?.texto;
    if (typeof texto === 'string' && texto.length > 0) aviso = { texto };
  }
  responder(res, 200, { desligados, aviso }, CACHE);
}
