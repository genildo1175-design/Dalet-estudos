import { useCallback, useEffect, useState } from 'react';
import { SumarioRevista } from '../ui/SumarioRevista';
import {
  apagarBase, baixarBase, estadoBase,
  BASE_BAIXAR_MB, BASE_GUARDAR_MB, type EstadoBase,
} from '../downloads/downloadsOffline';

/**
 * DALET | DOWNLOADS — offline por partes, Fase 1 Base
 * (1 jan 2027, amostra aprovada por Genildo). Menu verde nos
 * dois modos, sem conta. Tamanho mostrado antes de baixar;
 * apagar o pacote não apaga anotações, favoritos nem escolhas.
 * Estudo, busca, imagens e áudio são fases seguintes e não
 * aparecem aqui como promessa.
 */
export default function DownloadsModule() {
  const [estado, setEstado] = useState<EstadoBase | null>(null);
  const [progresso, setProgresso] = useState<number | null>(null);
  const [mensagem, setMensagem] = useState('');
  const [ocupado, setOcupado] = useState(false);

  const recarregar = useCallback(async () => {
    setEstado(await estadoBase());
  }, []);
  useEffect(() => { void recarregar(); }, [recarregar]);

  async function baixar() {
    setOcupado(true); setMensagem(''); setProgresso(0);
    try {
      const novo = await baixarBase((feito, total) =>
        setProgresso(Math.min(100, Math.round((feito / total) * 100))));
      setEstado(novo);
      setMensagem('Base baixada. Agora você lê a Bíblia inteira sem internet, neste aparelho.');
    } catch (erro) {
      setMensagem(erro instanceof Error ? erro.message : 'Não foi possível baixar agora.');
    } finally { setOcupado(false); setProgresso(null); }
  }

  async function apagar() {
    setOcupado(true); setMensagem('');
    try {
      await apagarBase();
      await recarregar();
      setMensagem('Download apagado deste aparelho. Suas anotações e escolhas continuam como estavam.');
    } finally { setOcupado(false); }
  }

  const baixado = estado?.baixado ?? false;
  return (
    <div className="mx-auto w-full min-w-0 max-w-[1440px] space-y-5 overflow-x-clip px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      <SumarioRevista
        rotulo="DALET | DOWNLOADS"
        titulo="DALET | DOWNLOADS"
        chamada="Baixe para ler sem internet, por partes, com o tamanho mostrado antes."
        acompanharRolagem={false}
        itens={[{ id: 'downloads-base', rotulo: 'Base' }]}
      />
      <section id="downloads-base" className="mx-auto w-full max-w-[760px] space-y-4">
        <div className="rounded-2xl border border-black/10 bg-white/70 p-5 shadow-sm">
          <h2 className="text-xl font-semibold">Base — leitura essencial</h2>
          <p className="mt-2 leading-relaxed">
            O aplicativo e a Bíblia completa em ARC e CVC, guardados neste
            aparelho. Depois de baixar, qualquer capítulo abre sem internet.
          </p>
          <p className="mt-2 text-sm opacity-80">
            Baixar: cerca de {BASE_BAIXAR_MB.toLocaleString('pt-BR')} MB ·
            Guardado no aparelho: cerca de {BASE_GUARDAR_MB.toLocaleString('pt-BR')} MB
            {estado?.quotaMb != null
              ? ` · Espaço do Dalet neste aparelho: ${estado.usoMb?.toFixed(1).replace('.', ',')} MB de ${estado.quotaMb.toFixed(0)} MB`
              : ''}
          </p>
          {baixado ? (
            <p className="mt-2 text-sm">
              Baixado{estado?.baixadoEm
                ? ` em ${new Date(estado.baixadoEm).toLocaleDateString('pt-BR')}` : ''}
              {' '}· ARC {estado?.versiculosArc.toLocaleString('pt-BR')} versículos
              {' '}· CVC {estado?.registrosCvc.toLocaleString('pt-BR')} registros
            </p>
          ) : null}
          {estado && estado.persistente === false ? (
            <p className="mt-2 text-sm opacity-80">
              Este navegador não garantiu guardar a cópia para sempre: se o
              aparelho apertar o espaço, ele pode apagar o download. Baixar
              de novo resolve; suas anotações não são apagadas com isso.
            </p>
          ) : null}
          {progresso != null ? (
            <div className="mt-4" role="progressbar" aria-valuenow={progresso}
              aria-valuemin={0} aria-valuemax={100} aria-label="Progresso do download">
              <div className="h-2 w-full overflow-hidden rounded-full bg-black/10">
                <div className="h-full bg-emerald-800 transition-all"
                  style={{ width: `${progresso}%` }} />
              </div>
              <p className="mt-1 text-sm">Baixando… {progresso}%</p>
            </div>
          ) : null}
          <div className="mt-4 flex flex-wrap gap-3">
            {!baixado ? (
              <button type="button" onClick={baixar} disabled={ocupado}
                className="min-h-11 rounded-full bg-emerald-900 px-5 py-2 font-medium text-white disabled:opacity-50">
                Baixar a Base
              </button>
            ) : (
              <>
                <button type="button" onClick={baixar} disabled={ocupado}
                  className="min-h-11 rounded-full border border-emerald-900 px-5 py-2 font-medium disabled:opacity-50">
                  Baixar de novo
                </button>
                <button type="button" onClick={apagar} disabled={ocupado}
                  className="min-h-11 rounded-full border border-red-900 px-5 py-2 font-medium text-red-900 disabled:opacity-50">
                  Apagar do aparelho
                </button>
              </>
            )}
          </div>
          {mensagem ? <p className="mt-3" role="status">{mensagem}</p> : null}
        </div>
        <p className="text-sm opacity-80">
          Sem internet continuam precisando de conexão: a IA, a busca no
          servidor, a sincronização da conta e os áudios.
        </p>
      </section>
    </div>
  );
}
