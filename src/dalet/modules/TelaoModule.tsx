/**
 * DALET | TELÃO — Fase 1 (1 jan 2027, visual aprovado por Genildo).
 * Controle do pregador: link próprio com QR Code para a TV (sem
 * login na TV), enviar versículo, anterior/próximo, limpar tela,
 * tela preta, tamanho da letra e tema. Só o dono da conta controla;
 * o link da TV não dá acesso à conta nem às anotações.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SumarioRevista } from '../ui/SumarioRevista';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import {
  getBiblicalTextService,
  type BibleTranslationId,
} from '../services/biblicalTextService';
import type { DaletModuleProps } from '../core/navigation';
import {
  estadoVizinho,
  guardarPrefsTelao,
  lerPrefsTelao,
  limitarTamanho,
  linkDoTelao,
  meuTelao,
  montarEstadoVersiculo,
  novoLinkTelao,
  salvarEstadoTelao,
  temContaParaTelao,
  type EstadoTelao,
  type PrefsTelao,
  type TelaoDoDono,
  type VersiculoTelao,
} from '../core/telaoService';
import { matrizQr } from '../telao/qrTelao';

function QrDoLink({ link }: { link: string }) {
  const matriz = useMemo(() => {
    try {
      return matrizQr(link);
    } catch {
      return null;
    }
  }, [link]);
  if (!matriz) return null;
  const margem = 4;
  const tamanho = matriz.length + margem * 2;
  const caminho = matriz
    .flatMap((linha, y) =>
      linha.flatMap((escuro, x) =>
        escuro ? [`M${x + margem} ${y + margem}h1v1h-1z`] : [],
      ),
    )
    .join('');
  return (
    <svg
      viewBox={`0 0 ${tamanho} ${tamanho}`}
      className="h-44 w-44 shrink-0 rounded-xl border border-[var(--dalet-border)] bg-white p-1"
      role="img"
      aria-label="QR Code do link do telão"
    >
      <rect width={tamanho} height={tamanho} fill="#ffffff" />
      <path d={caminho} fill="#14100A" />
    </svg>
  );
}

export default function TelaoModule({ onNavigateModule }: DaletModuleProps) {
  const [comConta] = useState(() => temContaParaTelao());
  const [telao, setTelao] = useState<TelaoDoDono | null>(null);
  const [mensagem, setMensagem] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [prefs, setPrefs] = useState<PrefsTelao>(() => lerPrefsTelao());
  const [livroId, setLivroId] = useState('joa');
  const [capitulo, setCapitulo] = useState(3);
  const [traducao, setTraducao] = useState<BibleTranslationId>('ARC');
  const [versiculos, setVersiculos] = useState<VersiculoTelao[]>([]);
  const [carregandoVersiculos, setCarregandoVersiculos] = useState(false);
  const [confirmarNovoLink, setConfirmarNovoLink] = useState(false);
  const [linkCopiado, setLinkCopiado] = useState(false);
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;

  const livro = BIBLICAL_BOOKS.find((item) => item.id === livroId) ?? BIBLICAL_BOOKS[0];
  const estado = telao?.estado ?? null;
  const link = telao ? linkDoTelao(telao.codigo) : '';

  const acao = useCallback(async (fn: () => Promise<TelaoDoDono>, sucesso: string) => {
    setOcupado(true);
    setMensagem('');
    try {
      setTelao(await fn());
      setMensagem(sucesso);
    } catch (erro) {
      setMensagem(
        erro instanceof Error ? erro.message : 'Não foi possível agora. Tente de novo.',
      );
    } finally {
      setOcupado(false);
    }
  }, []);

  useEffect(() => {
    if (!comConta) return;
    void acao(meuTelao, '');
  }, [comConta, acao]);

  useEffect(() => {
    let vivo = true;
    setCarregandoVersiculos(true);
    getBiblicalTextService()
      .getChapterVerses(livroId, capitulo, traducao)
      .then((resultado) => {
        if (!vivo) return;
        setVersiculos(
          resultado.verses.map((item) => ({
            numero: item.verseNumber,
            texto: item.text,
          })),
        );
      })
      .catch(() => {
        if (vivo) setVersiculos([]);
      })
      .finally(() => {
        if (vivo) setCarregandoVersiculos(false);
      });
    return () => {
      vivo = false;
    };
  }, [livroId, capitulo, traducao]);

  const salvar = useCallback(
    (novoEstado: EstadoTelao, sucesso: string) =>
      acao(() => salvarEstadoTelao(novoEstado), sucesso),
    [acao],
  );

  const enviarVersiculo = (versiculo: VersiculoTelao) =>
    salvar(
      montarEstadoVersiculo({
        livroId: livro.id,
        livro: livro.name,
        capitulo,
        versiculo: versiculo.numero,
        texto: versiculo.texto,
        traducao,
        versiculos,
        prefs: prefsRef.current,
      }),
      `${livro.name} ${capitulo}:${versiculo.numero} está no ar.`,
    );

  const mudarPrefs = (novas: PrefsTelao) => {
    const limpas = { tamanho: limitarTamanho(novas.tamanho), tema: novas.tema };
    setPrefs(limpas);
    guardarPrefsTelao(limpas);
    if (estado && estado.tipo !== 'preto') {
      void salvar({ ...estado, ...limpas }, 'Ajuste aplicado na TV.');
    }
  };

  const anterior = estado ? estadoVizinho(estado, -1) : null;
  const proximo = estado ? estadoVizinho(estado, 1) : null;

  const botao =
    'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-semibold text-[var(--dalet-olive-900)] cursor-pointer touch-manipulation disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';
  const campo =
    'min-h-[48px] w-full rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 text-base text-[var(--dalet-ink)]';

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1440px] space-y-5 overflow-x-clip px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      <SumarioRevista
        rotulo="DALET | TELÃO"
        titulo="DALET | TELÃO"
        chamada="Você controla pelo celular e a TV mostra só o versículo, em letra grande."
        acompanharRolagem={false}
        itens={[
          { id: 'telao-controle', rotulo: 'Controle' },
          { id: 'telao-link', rotulo: 'Link da TV' },
        ]}
      />
      <div className="mx-auto w-full min-w-0 max-w-3xl space-y-5">
        {!comConta ? (
          <section className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5">
            <h2 className="text-lg font-semibold">Entre na sua conta para usar o Telão</h2>
            <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
              O telão é seu: só você controla o que aparece na TV. A TV não
              pede login — ela só abre o seu link.
            </p>
            <button
              type="button"
              className={`${botao} mt-4`}
              onClick={() => onNavigateModule('conta-sincronizacao')}
            >
              Ir para Conta e sincronização
            </button>
          </section>
        ) : (
          <>
            <section
              id="telao-controle"
              className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5"
            >
              <h2 className="text-lg font-semibold">Controle</h2>
              <p className="mt-2 text-sm text-[var(--dalet-ink-muted)]">No ar agora</p>
              <p className="mt-1 text-xl font-semibold text-[var(--dalet-olive-900)]">
                {estado?.tipo === 'versiculo'
                  ? `${estado.referencia} · ${estado.traducao}`
                  : estado?.tipo === 'preto'
                    ? 'Tela preta'
                    : 'Nada — tela de espera'}
              </p>
              {estado?.tipo === 'versiculo' && (
                <p className="mt-2 text-base leading-relaxed">{estado.texto}</p>
              )}

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                <button
                  type="button"
                  className={botao}
                  disabled={ocupado || !anterior}
                  onClick={() => anterior && void salvar(anterior, 'Versículo anterior no ar.')}
                >
                  ← Anterior
                </button>
                <button
                  type="button"
                  className={botao}
                  disabled={ocupado || !proximo}
                  onClick={() => proximo && void salvar(proximo, 'Próximo versículo no ar.')}
                >
                  Próximo →
                </button>
                <button
                  type="button"
                  className={botao}
                  disabled={ocupado || !telao}
                  onClick={() =>
                    void salvar({ tipo: 'espera', ...prefs }, 'Tela limpa: tela de espera no ar.')
                  }
                >
                  Limpar tela
                </button>
                <button
                  type="button"
                  className={botao}
                  disabled={ocupado || !telao}
                  onClick={() =>
                    void salvar({ tipo: 'preto', ...prefs }, 'Tela preta no ar.')
                  }
                >
                  Tela preta
                </button>
                <button
                  type="button"
                  className={botao}
                  disabled={ocupado || !telao}
                  onClick={() =>
                    void salvar({ tipo: 'espera', ...prefs }, 'Telão encerrado: tela de espera no ar.')
                  }
                >
                  Encerrar
                </button>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <label className="block text-sm font-semibold">
                  Livro
                  <select
                    className={`${campo} mt-1`}
                    value={livroId}
                    onChange={(evento) => {
                      setLivroId(evento.target.value);
                      setCapitulo(1);
                    }}
                  >
                    {BIBLICAL_BOOKS.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm font-semibold">
                  Capítulo
                  <select
                    className={`${campo} mt-1`}
                    value={capitulo}
                    onChange={(evento) => setCapitulo(Number(evento.target.value))}
                  >
                    {Array.from({ length: livro.chapters }, (_, i) => i + 1).map(
                      (numero) => (
                        <option key={numero} value={numero}>
                          {numero}
                        </option>
                      ),
                    )}
                  </select>
                </label>
                <label className="block text-sm font-semibold">
                  Tradução
                  <select
                    className={`${campo} mt-1`}
                    value={traducao}
                    onChange={(evento) =>
                      setTraducao(evento.target.value as BibleTranslationId)
                    }
                  >
                    <option value="ARC">ARC</option>
                    <option value="CVC">CVC</option>
                  </select>
                </label>
              </div>

              <p className="mt-4 text-sm text-[var(--dalet-ink-muted)]">
                Toque num versículo para enviar à TV. No Leitor, a barrinha do
                versículo também tem <strong>Enviar ao telão</strong>.
              </p>
              <div className="mt-2 max-h-[46dvh] space-y-1 overflow-y-auto pr-1">
                {carregandoVersiculos ? (
                  <p className="py-4 text-sm text-[var(--dalet-ink-muted)]">
                    Carregando {livro.name} {capitulo}…
                  </p>
                ) : versiculos.length === 0 ? (
                  <p className="py-4 text-sm text-[var(--dalet-ink-muted)]">
                    Não consegui carregar este capítulo agora.
                  </p>
                ) : (
                  versiculos.map((versiculo) => {
                    const noAr =
                      estado?.tipo === 'versiculo' &&
                      estado.livroId === livro.id &&
                      estado.capitulo === capitulo &&
                      estado.versiculo === versiculo.numero;
                    return (
                      <button
                        key={versiculo.numero}
                        type="button"
                        disabled={ocupado || !telao}
                        onClick={() => void enviarVersiculo(versiculo)}
                        aria-pressed={noAr}
                        className={`flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left cursor-pointer touch-manipulation disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                          noAr
                            ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-on-dark)]'
                            : 'hover:bg-[var(--dalet-ivory)]'
                        }`}
                      >
                        <span className="shrink-0 font-bold">{versiculo.numero}</span>
                        <span className="min-w-0 text-base leading-relaxed">
                          {versiculo.texto}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold">Letra na TV</span>
                <button
                  type="button"
                  className={botao}
                  aria-label="Diminuir a letra na TV"
                  disabled={ocupado || prefs.tamanho <= 60}
                  onClick={() => mudarPrefs({ ...prefs, tamanho: prefs.tamanho - 10 })}
                >
                  −
                </button>
                <span className="min-w-14 text-center text-sm font-semibold">
                  {prefs.tamanho}%
                </span>
                <button
                  type="button"
                  className={botao}
                  aria-label="Aumentar a letra na TV"
                  disabled={ocupado || prefs.tamanho >= 180}
                  onClick={() => mudarPrefs({ ...prefs, tamanho: prefs.tamanho + 10 })}
                >
                  +
                </button>
                <button
                  type="button"
                  className={botao}
                  aria-pressed={prefs.tema === 'claro'}
                  disabled={ocupado}
                  onClick={() =>
                    mudarPrefs({
                      ...prefs,
                      tema: prefs.tema === 'claro' ? 'escuro' : 'claro',
                    })
                  }
                >
                  Tema {prefs.tema === 'claro' ? 'claro' : 'escuro'}
                </button>
              </div>
            </section>

            <section
              id="telao-link"
              className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5"
            >
              <h2 className="text-lg font-semibold">Link da TV</h2>
              <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
                Abra este endereço no navegador da TV ou do projetor, ou aponte
                a câmera para o QR Code. Um link para todos os sermões; a TV
                não pede login.
              </p>
              {telao ? (
                <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <QrDoLink link={link} />
                  <div className="min-w-0 flex-1 space-y-2">
                    <p className="break-all rounded-xl bg-[var(--dalet-ivory)] px-3 py-3 text-sm font-semibold">
                      {link}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className={botao}
                        onClick={() => {
                          void navigator.clipboard
                            ?.writeText(link)
                            .then(() => setLinkCopiado(true))
                            .catch(() => setLinkCopiado(false));
                        }}
                      >
                        {linkCopiado ? 'Link copiado' : 'Copiar link'}
                      </button>
                      {confirmarNovoLink ? (
                        <>
                          <button
                            type="button"
                            className={botao}
                            disabled={ocupado}
                            onClick={() => {
                              setConfirmarNovoLink(false);
                              setLinkCopiado(false);
                              void acao(novoLinkTelao, 'Novo link criado. O endereço antigo não funciona mais.');
                            }}
                          >
                            Confirmar novo link
                          </button>
                          <button
                            type="button"
                            className={botao}
                            onClick={() => setConfirmarNovoLink(false)}
                          >
                            Voltar
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className={botao}
                          disabled={ocupado}
                          onClick={() => setConfirmarNovoLink(true)}
                        >
                          Novo link
                        </button>
                      )}
                    </div>
                    {confirmarNovoLink && (
                      <p className="text-sm text-[var(--dalet-ink-muted)]">
                        O endereço antigo para de funcionar na hora. A TV vai
                        precisar abrir o link novo.
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-sm text-[var(--dalet-ink-muted)]">
                  {ocupado ? 'Preparando o seu link…' : 'O link aparece aqui.'}
                </p>
              )}
            </section>
          </>
        )}
        {mensagem && (
          <p role="status" className="text-sm font-semibold text-[var(--dalet-olive-900)]">
            {mensagem}
          </p>
        )}
      </div>
    </div>
  );
}
