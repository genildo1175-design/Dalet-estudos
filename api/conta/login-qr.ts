// Login por QR code do Dalet Estudos — função da Conta.
// É a 12ª função de servidor (limite do plano Hobby da Vercel,
// depois da consolidação do ADM em 11). Não criar outra função
// sem consolidar antes.
//
// POST { acao: 'gerar', aparelhoId }        (logado)
// POST { acao: 'cancelar', id }             (logado, quem gerou)
// GET  ?id=...                              (logado, estado p/ o PC)
// GET  ?lista=entradas                      (logado, aviso no PC)
// POST { acao: 'prever', codigo, aparelhoId }   (aparelho novo)
// POST { acao: 'confirmar', codigo, aparelhoId, aparelhoNome }
//
// O código temporário viaja só no corpo do POST do aparelho
// novo e no # do endereço do QR; nunca em query, nunca em
// registro. Respostas sempre sem cache.
import { configServidor, responder, type PedidoAdm, type RespostaAdm } from '../adm/_dono.ts';
import {
  aparelhoIdValido,
  cancelarQr,
  confirmarQr,
  conferirUsuario,
  estadoQr,
  falhaQr,
  gerarQrOutroAparelho,
  listarEntradasQr,
  preverQr,
  type SaidaQr,
} from '../_lib/loginQr.ts';

function corpoDoPedido(req: PedidoAdm): Record<string, unknown> | SaidaQr {
  let corpo: unknown = req.body;
  if (typeof corpo === 'string') {
    if (corpo.length > 10000) return falhaQr(400, 'Pedido grande demais.');
    try {
      corpo = JSON.parse(corpo) as unknown;
    } catch {
      return falhaQr(400, 'Pedido inválido.');
    }
  }
  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) {
    return falhaQr(400, 'Pedido inválido.');
  }
  return corpo as Record<string, unknown>;
}

export default async function handler(req: PedidoAdm, res: RespostaAdm): Promise<void> {
  const config = configServidor();
  if (!config) {
    responder(res, 503, { erro: 'Conta ainda não configurada no servidor.' });
    return;
  }

  try {
    if (!req.method || req.method === 'GET') {
      const conferencia = await conferirUsuario(req);
      if (!conferencia.ok) {
        responder(res, conferencia.codigo, { erro: conferencia.erro });
        return;
      }
      const saida =
        req.query?.lista === 'entradas'
          ? await listarEntradasQr(config, conferencia.usuario)
          : await estadoQr(
              config,
              conferencia.usuario,
              typeof req.query?.id === 'string' ? req.query.id : '',
            );
      responder(res, saida.codigo, saida.corpo);
      return;
    }

    if (req.method !== 'POST') {
      responder(res, 405, { erro: 'Método não permitido.' });
      return;
    }

    const corpo = corpoDoPedido(req);
    if ('codigo' in corpo && 'corpo' in corpo) {
      const saida = corpo as SaidaQr;
      responder(res, saida.codigo, saida.corpo);
      return;
    }
    const pedido = corpo as Record<string, unknown>;

    // Aparelho novo, ainda sem sessão: prever e confirmar.
    if (pedido.acao === 'prever') {
      const saida = await preverQr(config, pedido.codigo, pedido.aparelhoId);
      responder(res, saida.codigo, saida.corpo);
      return;
    }
    if (pedido.acao === 'confirmar') {
      const saida = await confirmarQr(
        config,
        pedido.codigo,
        pedido.aparelhoId,
        pedido.aparelhoNome,
      );
      responder(res, saida.codigo, saida.corpo);
      return;
    }

    // Daqui para baixo, só aparelho já logado.
    const conferencia = await conferirUsuario(req);
    if (!conferencia.ok) {
      responder(res, conferencia.codigo, { erro: conferencia.erro });
      return;
    }
    if (pedido.acao === 'gerar') {
      if (!aparelhoIdValido(pedido.aparelhoId)) {
        responder(res, 400, { erro: 'Não foi possível identificar este aparelho.' });
        return;
      }
      const saida = await gerarQrOutroAparelho(
        config,
        conferencia.usuario,
        pedido.aparelhoId,
      );
      responder(res, saida.codigo, saida.corpo);
      return;
    }
    if (pedido.acao === 'cancelar') {
      const saida = await cancelarQr(
        config,
        conferencia.usuario,
        typeof pedido.id === 'string' ? pedido.id : '',
      );
      responder(res, saida.codigo, saida.corpo);
      return;
    }
    responder(res, 400, { erro: 'Ação desconhecida.' });
  } catch {
    responder(res, 502, { erro: 'Não foi possível agora. Tente de novo.' });
  }
}
