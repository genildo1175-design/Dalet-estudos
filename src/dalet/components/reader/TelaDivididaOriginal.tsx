import { useEffect, useState } from 'react';
import { carregarDadosServidor } from '../../core/dadosServidor';
import { getBiblicalTextService } from '../../services/biblicalTextService';

export type LadoDividido = 'outra' | 'hebraico' | 'grego' | 'aramaico';
interface DadosOriginal { livros: Record<string, Record<string, string[]>> }
const ARQUIVOS: Record<string, { arquivo: string; credito: string; rtl: boolean }> = {
  hebraico: { arquivo: 'original-hebraico-1-v1.json', credito: 'Westminster Leningrad Codex (domínio público) · Open Scriptures Hebrew Bible, CC BY 4.0', rtl: true },
  grego: { arquivo: 'original-grego-v1.json', credito: 'SBL Greek New Testament, CC BY 4.0 · Society of Biblical Literature e Logos Bible Software', rtl: false },
  aramaico: { arquivo: 'original-aramaico-v1.json', credito: 'Peshitta, British and Foreign Bible Society 1905 (domínio público) · edição digital CC BY 4.0', rtl: true },
};
const validar = (d: unknown): d is DadosOriginal =>
  !!d && typeof d === 'object' && 'livros' in (d as object);

export default function TelaDivididaOriginal({ bookId, chapter, testament, modoSimples, traducaoAtual, fontSizePx, selectedVerseNumber, onPalavra, onNumeroVersiculo }: {
  bookId: string; chapter: number; testament: 'AT' | 'NT'; modoSimples: boolean;
  traducaoAtual: 'ARC' | 'CVC'; fontSizePx: number;
  /** Originais como Bíblia principal (30 dez 2026): palavra abre o
   *  Strong e o número abre a barrinha do versículo, como no texto
   *  em português. */
  selectedVerseNumber?: number | null;
  onPalavra?: (palavra: string, versiculo: number, textoVersiculo: string, indicePalavra: number) => void;
  onNumeroVersiculo?: (versiculo: number) => void;
}) {
  const opcoes: { id: LadoDividido; rotulo: string }[] = [
    { id: 'outra', rotulo: traducaoAtual === 'ARC' ? 'CVC' : 'ARC' },
    ...(!modoSimples && testament === 'AT' ? [{ id: 'hebraico' as const, rotulo: 'Hebraico' }] : []),
    ...(!modoSimples && testament === 'NT' ? [{ id: 'grego' as const, rotulo: 'Grego' }, { id: 'aramaico' as const, rotulo: 'Aramaico' }] : []),
  ];
  const [lado, setLado] = useState<LadoDividido>(() => {
    try { const s = localStorage.getItem('dalet-tela-dividida-lado-v1'); if (s) return s as LadoDividido; } catch { /* aparelho sem armazenamento */ }
    return modoSimples ? 'outra' : testament === 'AT' ? 'hebraico' : 'grego';
  });
  const ladoEfetivo = opcoes.some((o) => o.id === lado) ? lado : opcoes[0].id;
  const [versos, setVersos] = useState<string[] | null>(null);
  const [erro, setErro] = useState(false);
  useEffect(() => {
    let ativo = true; setVersos(null); setErro(false);
    const carregar = async (): Promise<string[]> => {
      if (ladoEfetivo === 'outra') {
        const outra = traducaoAtual === 'ARC' ? 'CVC' : 'ARC';
        const r = await getBiblicalTextService().getChapterVerses(bookId, chapter, outra);
        const arr: string[] = [];
        for (const v of r.verses) arr[v.verseNumber - 1] = v.text;
        return arr;
      }
      if (ladoEfetivo === 'hebraico') {
        const partes = await Promise.all([1, 2, 3].map((n) =>
          carregarDadosServidor<DadosOriginal>(`original-hebraico-${n}-v1.json`, validar)));
        for (const parte of partes) {
          const achado = parte.livros[bookId]?.[String(chapter)];
          if (achado) return achado;
        }
        return [];
      }
      const dados = await carregarDadosServidor<DadosOriginal>(ARQUIVOS[ladoEfetivo].arquivo, validar);
      return dados.livros[bookId]?.[String(chapter)] ?? [];
    };
    carregar().then((v) => { if (ativo) setVersos(v); }).catch(() => { if (ativo) setErro(true); });
    return () => { ativo = false; };
  }, [bookId, chapter, ladoEfetivo, traducaoAtual]);
  const rtl = ladoEfetivo !== 'outra' && ARQUIVOS[ladoEfetivo].rtl;
  return (
    <section aria-label="Texto ao lado" className="h-full min-h-0 min-w-0 overflow-y-auto overscroll-contain rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 lg:h-auto lg:overflow-visible">
      <div className="mb-3 flex flex-wrap gap-2">
        {opcoes.map((o) => (
          <button key={o.id} type="button" aria-pressed={ladoEfetivo === o.id}
            onClick={() => { setLado(o.id); try { localStorage.setItem('dalet-tela-dividida-lado-v1', o.id); } catch { /* segue sem guardar */ } }}
            className={`min-h-[44px] rounded-full px-4 text-sm font-semibold cursor-pointer touch-manipulation ${ladoEfetivo === o.id ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]' : 'border border-[var(--dalet-border)] text-[var(--dalet-ink)]'}`}>
            {o.rotulo}
          </button>
        ))}
      </div>
      {erro && <p className="text-sm">Não foi possível carregar este texto agora. Confira a internet e tente de novo.</p>}
      {!erro && versos === null && <p className="text-sm">Carregando…</p>}
      {!erro && versos !== null && versos.length === 0 && <p className="text-sm">Este capítulo não está nesta base.</p>}
      <div dir={rtl ? 'rtl' : 'ltr'} lang={ladoEfetivo === 'hebraico' ? 'he' : ladoEfetivo === 'grego' ? 'el' : ladoEfetivo === 'aramaico' ? 'syc' : 'pt-BR'}
        className={rtl ? 'text-right' : 'text-left'} style={{ fontSize: fontSizePx, lineHeight: 1.75 }}>
        {versos?.map((texto, i) => texto ? (
          <p key={i} className={`mb-2 rounded-lg px-1 ${selectedVerseNumber === i + 1 ? 'bg-[#F3E9C8] outline outline-1 outline-[#C9A227]' : ''}`}>
            <button type="button" aria-label={`Versículo ${i + 1}: abrir a barra do versículo`}
              onClick={() => onNumeroVersiculo?.(i + 1)}
              className="mx-1 min-h-[32px] min-w-[32px] align-super text-[0.65em] font-bold text-[#9A7B2D] cursor-pointer touch-manipulation">
              {i + 1}
            </button>
            {texto.split(/(\s+)/).map((parte, j) => {
              if (!parte.trim()) return parte;
              const indice = texto.slice(0, texto.split(/(\s+)/).slice(0, j).join('').length)
                .split(/\s+/).filter(Boolean).length;
              return (
                <button key={j} type="button"
                  aria-label={`${parte}: abrir no Strong`}
                  onClick={() => onPalavra?.(parte, i + 1, texto, indice)}
                  className="cursor-pointer rounded px-0.5 touch-manipulation hover:bg-[#F3E9C8] focus:bg-[#F3E9C8]">
                  {parte}
                </button>
              );
            })}
          </p>
        ) : null)}
      </div>
      {ladoEfetivo !== 'outra' && <p className="mt-3 text-xs opacity-75">{ARQUIVOS[ladoEfetivo].credito}</p>}
    </section>
  );
}
