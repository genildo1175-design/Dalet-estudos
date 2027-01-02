import { useCallback, useEffect, useState } from 'react';
import { SumarioRevista } from '../ui/SumarioRevista';
import { useModoApp } from '../core/modoApp';
import { cardsDownloadsVisiveis } from '../core/downloadsOfflineLeitura';
import {
  apagarBase, apagarBusca, apagarEstudo, apagarImagens, apagarLivros,
  baixarBase, baixarBusca, baixarEstudo, baixarImagens, baixarLivros,
  estadoBase, estadoBusca, estadoEstudo, estadoImagens, estadoLivros,
  BASE_BAIXAR_MB, BASE_GUARDAR_MB,
  BUSCA_BAIXAR_MB, BUSCA_GUARDAR_MB,
  ESTUDO_BAIXAR_MB, ESTUDO_GUARDAR_MB,
  IMAGENS_BAIXAR_MB, IMAGENS_GUARDAR_MB,
  LIVROS_BAIXAR_MB, LIVROS_GUARDAR_MB,
  type EstadoBase, type EstadoPacote,
  apagarItemAudio, baixarItemAudio, catalogoAudioOffline,
  itensAudioBaixados,
  type GrupoAudioOffline, type ItemAudioOffline,
} from '../downloads/downloadsOffline';

/**
 * DALET | DOWNLOADS — offline por partes (Fase 1 Base + Fase 2
 * Estudo/Busca, 1 jan 2027). Menu verde nos dois modos, sem conta,
 * sem entrada nova: a mesma tela ganha os cards. Base nos dois
 * modos; Estudo e Busca só aparecem no Modo Estudo (regra do Modo
 * Simples × Estudo, lida com useModoApp). Tamanho mostrado antes de
 * baixar; apagar um pacote apaga só ele — anotações, favoritos e
 * escolhas não são tocados.
 */

interface CardPacoteProps {
  id: string;
  titulo: string;
  descricao: string;
  baixarMb: number;
  guardarMb: number;
  baixado: boolean;
  baixadoEm: string | null;
  detalheBaixado: string | null;
  persistente: boolean | null;
  usoMb: number | null;
  quotaMb: number | null;
  rotuloBaixar: string;
  mensagemBaixado: string;
  mensagemApagado: string;
  baixar: (aoProgredir: (feito: number, total: number) => void) => Promise<unknown>;
  apagar: () => Promise<void>;
  recarregar: () => Promise<void>;
}

function CardPacote(props: CardPacoteProps) {
  const [progresso, setProgresso] = useState<number | null>(null);
  const [mensagem, setMensagem] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function baixar() {
    setOcupado(true); setMensagem(''); setProgresso(0);
    try {
      await props.baixar((feito, total) =>
        setProgresso(Math.min(100, Math.round((feito / total) * 100))));
      await props.recarregar();
      setMensagem(props.mensagemBaixado);
    } catch (erro) {
      setMensagem(erro instanceof Error ? erro.message : 'Não foi possível baixar agora.');
    } finally { setOcupado(false); setProgresso(null); }
  }

  async function apagar() {
    setOcupado(true); setMensagem('');
    try {
      await props.apagar();
      await props.recarregar();
      setMensagem(props.mensagemApagado);
    } finally { setOcupado(false); }
  }

  return (
    <div id={props.id} className="rounded-2xl border border-black/10 bg-white/70 p-5 shadow-sm">
      <h2 className="text-xl font-semibold">{props.titulo}</h2>
      <p className="mt-2 leading-relaxed">{props.descricao}</p>
      <p className="mt-2 text-sm opacity-80">
        Baixar: cerca de {props.baixarMb.toLocaleString('pt-BR')} MB ·
        Guardado no aparelho: cerca de {props.guardarMb.toLocaleString('pt-BR')} MB
        {props.quotaMb != null
          ? ` · Espaço do Dalet neste aparelho: ${props.usoMb?.toFixed(1).replace('.', ',')} MB de ${props.quotaMb.toFixed(0)} MB`
          : ''}
      </p>
      {props.baixado ? (
        <p className="mt-2 text-sm">
          Baixado{props.baixadoEm
            ? ` em ${new Date(props.baixadoEm).toLocaleDateString('pt-BR')}` : ''}
          {props.detalheBaixado ? ` · ${props.detalheBaixado}` : ''}
        </p>
      ) : null}
      {props.persistente === false ? (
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
        {!props.baixado ? (
          <button type="button" onClick={baixar} disabled={ocupado}
            className="min-h-11 rounded-full bg-emerald-900 px-5 py-2 font-medium text-white disabled:opacity-50">
            {props.rotuloBaixar}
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
  );
}

function formatarMb(bytes: number): string {
  const mb = bytes / 1_000_000;
  return `${mb >= 10 ? mb.toFixed(0) : mb.toFixed(1).replace('.', ',')} MB`;
}

/**
 * Áudio um a um (Fase 4): episódio, pregação, faixa, aula e livro
 * em hebraico com tamanho antes de baixar e apagar por item.
 * Só Modo Estudo, na mesma tela Downloads, sem menu novo.
 */
function SecaoAudio() {
  const [grupos, setGrupos] = useState<GrupoAudioOffline[] | null>(null);
  const [baixados, setBaixados] = useState<Set<string>>(new Set());
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [progresso, setProgresso] = useState<number | null>(null);
  const [mensagem, setMensagem] = useState('');

  const recarregar = useCallback(async () => {
    setBaixados(await itensAudioBaixados());
  }, []);
  useEffect(() => {
    let vivo = true;
    catalogoAudioOffline()
      .then((g) => { if (vivo) setGrupos(g); })
      .catch((erro) => {
        if (vivo) setMensagem(erro instanceof Error ? erro.message : 'Não foi possível carregar a lista de áudios.');
      });
    void recarregar();
    return () => { vivo = false; };
  }, [recarregar]);

  async function baixar(item: ItemAudioOffline) {
    setOcupado(item.id); setMensagem(''); setProgresso(0);
    try {
      await baixarItemAudio(item, (feito, total) =>
        setProgresso(Math.min(100, Math.round((feito / total) * 100))));
      await recarregar();
      setMensagem(`“${item.titulo}” baixado. Toca sem internet, neste aparelho.`);
    } catch (erro) {
      setMensagem(erro instanceof Error ? erro.message : 'Não foi possível baixar agora.');
    } finally { setOcupado(null); setProgresso(null); }
  }

  async function apagar(item: ItemAudioOffline) {
    setOcupado(item.id); setMensagem('');
    try {
      await apagarItemAudio(item);
      await recarregar();
      setMensagem(`“${item.titulo}” apagado deste aparelho. Suas anotações e escolhas continuam como estavam.`);
    } finally { setOcupado(null); }
  }

  return (
    <div id="downloads-audio" className="rounded-2xl border border-black/10 bg-white/70 p-5 shadow-sm">
      <h2 className="text-xl font-semibold">Áudio — um a um</h2>
      <p className="mt-2 leading-relaxed">
        Podcast, pregação, faixas da Rádio, aulas dos cursos e o áudio
        em hebraico por livro: baixe só o que quiser ouvir sem
        internet, com o tamanho mostrado antes. Apagar um item apaga
        só ele.
      </p>
      <p className="mt-2 text-sm opacity-80">
        Baixar muitos áudios no mesmo dia consome o limite diário do
        servidor de áudios: baixe aos poucos, começando pelo que você
        mais ouve. O hebraico é livro a livro por isso.
      </p>
      {mensagem ? <p className="mt-3" role="status">{mensagem}</p> : null}
      {grupos == null && !mensagem ? (
        <p className="mt-3 text-sm opacity-80">Carregando a lista de áudios…</p>
      ) : null}
      {grupos?.map((grupo) => (
        <details key={grupo.id} className="mt-4 border-t border-black/10 pt-3">
          <summary className="min-h-11 cursor-pointer font-semibold">
            {grupo.titulo} · {grupo.itens.length} itens · cerca de {formatarMb(grupo.totalBytes)} no total
          </summary>
          <p className="mt-1 text-sm opacity-80">{grupo.descricao}</p>
          <ul className="mt-2 divide-y divide-black/10">
            {grupo.itens.map((item) => {
              const baixado = baixados.has(item.id);
              const esteOcupado = ocupado === item.id;
              return (
                <li key={item.id} className="flex flex-wrap items-center gap-3 py-2.5">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{item.titulo}</span>
                    <span className="block text-sm opacity-80">
                      {item.detalhe} · cerca de {formatarMb(item.bytes)}
                      {baixado ? ' · Baixado' : ''}
                      {esteOcupado && progresso != null ? ` · Baixando… ${progresso}%` : ''}
                    </span>
                  </span>
                  {baixado ? (
                    <button type="button" onClick={() => void apagar(item)}
                      disabled={ocupado != null}
                      className="min-h-11 shrink-0 rounded-full border border-red-900 px-4 py-2 font-medium text-red-900 disabled:opacity-50">
                      Apagar
                    </button>
                  ) : (
                    <button type="button" onClick={() => void baixar(item)}
                      disabled={ocupado != null}
                      className="min-h-11 shrink-0 rounded-full bg-emerald-900 px-4 py-2 font-medium text-white disabled:opacity-50">
                      Baixar
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </details>
      ))}
    </div>
  );
}

export default function DownloadsModule() {
  const { modo } = useModoApp();
  const visiveis = cardsDownloadsVisiveis(modo);
  const [base, setBase] = useState<EstadoBase | null>(null);
  const [estudo, setEstudo] = useState<EstadoPacote | null>(null);
  const [busca, setBusca] = useState<EstadoPacote | null>(null);
  const [imagens, setImagens] = useState<EstadoPacote | null>(null);
  const [livros, setLivros] = useState<EstadoPacote | null>(null);

  const recarregar = useCallback(async () => {
    const [novaBase, novoEstudo, novaBusca, novasImagens, novosLivros] = await Promise.all([
      estadoBase(), estadoEstudo(), estadoBusca(), estadoImagens(), estadoLivros(),
    ]);
    setBase(novaBase); setEstudo(novoEstudo); setBusca(novaBusca);
    setImagens(novasImagens); setLivros(novosLivros);
  }, []);
  useEffect(() => { void recarregar(); }, [recarregar]);

  const itens = [
    { id: 'downloads-base', rotulo: 'Base' },
    ...(visiveis.includes('estudo')
      ? [{ id: 'downloads-estudo', rotulo: 'Estudo' }] : []),
    ...(visiveis.includes('busca')
      ? [{ id: 'downloads-busca', rotulo: 'Busca' }] : []),
    ...(visiveis.includes('imagens')
      ? [{ id: 'downloads-imagens', rotulo: 'Imagens' }] : []),
    ...(visiveis.includes('livros')
      ? [{ id: 'downloads-livros', rotulo: 'Livros e cursos' }] : []),
    ...(visiveis.includes('audio')
      ? [{ id: 'downloads-audio', rotulo: 'Áudio' }] : []),
  ];

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1440px] space-y-5 overflow-x-clip px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      <SumarioRevista
        rotulo="DALET | DOWNLOADS"
        titulo="DALET | DOWNLOADS"
        chamada="Baixe para ler sem internet, por partes, com o tamanho mostrado antes."
        acompanharRolagem={false}
        itens={itens}
      />
      <section className="mx-auto w-full max-w-[760px] space-y-4">
        <CardPacote
          id="downloads-base"
          titulo="Base — leitura essencial"
          descricao="O aplicativo e a Bíblia completa em ARC e CVC, guardados neste aparelho. Depois de baixar, qualquer capítulo abre sem internet."
          baixarMb={BASE_BAIXAR_MB}
          guardarMb={BASE_GUARDAR_MB}
          baixado={base?.baixado ?? false}
          baixadoEm={base?.baixadoEm ?? null}
          detalheBaixado={base?.baixado
            ? `ARC ${base.versiculosArc.toLocaleString('pt-BR')} versículos · CVC ${base.registrosCvc.toLocaleString('pt-BR')} registros`
            : null}
          persistente={base?.persistente ?? null}
          usoMb={base?.usoMb ?? null}
          quotaMb={base?.quotaMb ?? null}
          rotuloBaixar="Baixar a Base"
          mensagemBaixado="Base baixada. Agora você lê a Bíblia inteira sem internet, neste aparelho."
          mensagemApagado="Download apagado deste aparelho. Suas anotações e escolhas continuam como estavam."
          baixar={baixarBase}
          apagar={apagarBase}
          recarregar={recarregar}
        />
        {visiveis.includes('estudo') ? (
          <CardPacote
            id="downloads-estudo"
            titulo="Estudo — Strong, interlinear e originais"
            descricao="O dicionário Strong completo, o interlinear dos 66 livros, os textos originais em hebraico, grego e aramaico e o dicionário de nomes, guardados neste aparelho para estudar sem internet."
            baixarMb={ESTUDO_BAIXAR_MB}
            guardarMb={ESTUDO_GUARDAR_MB}
            baixado={estudo?.baixado ?? false}
            baixadoEm={estudo?.baixadoEm ?? null}
            detalheBaixado={estudo?.baixado && estudo.detalhe.verbetesStrong
              ? `Strong ${estudo.detalhe.verbetesStrong.toLocaleString('pt-BR')} verbetes · ${estudo.detalhe.arquivos ?? 0} arquivos de dados`
              : null}
            persistente={estudo?.persistente ?? null}
            usoMb={estudo?.usoMb ?? null}
            quotaMb={estudo?.quotaMb ?? null}
            rotuloBaixar="Baixar o Estudo"
            mensagemBaixado="Estudo baixado. Strong, interlinear e originais abrem sem internet, neste aparelho."
            mensagemApagado="Pacote Estudo apagado deste aparelho. Suas anotações e escolhas continuam como estavam."
            baixar={baixarEstudo}
            apagar={apagarEstudo}
            recarregar={recarregar}
          />
        ) : null}
        {visiveis.includes('busca') ? (
          <CardPacote
            id="downloads-busca"
            titulo="Busca completa — ocorrências e raiz"
            descricao="Todas as ocorrências de cada número Strong e o índice de busca por raiz e morfologia, guardados neste aparelho. Com a Base baixada, os resultados abrem com o texto do versículo sem internet."
            baixarMb={BUSCA_BAIXAR_MB}
            guardarMb={BUSCA_GUARDAR_MB}
            baixado={busca?.baixado ?? false}
            baixadoEm={busca?.baixadoEm ?? null}
            detalheBaixado={busca?.baixado && busca.detalhe.arquivos
              ? `${busca.detalhe.arquivos} arquivos de busca`
              : null}
            persistente={busca?.persistente ?? null}
            usoMb={busca?.usoMb ?? null}
            quotaMb={busca?.quotaMb ?? null}
            rotuloBaixar="Baixar a Busca"
            mensagemBaixado="Busca baixada. Ocorrências e busca por raiz funcionam sem internet, neste aparelho."
            mensagemApagado="Pacote Busca apagado deste aparelho. Suas anotações e escolhas continuam como estavam."
            baixar={baixarBusca}
            apagar={apagarBusca}
            recarregar={recarregar}
          />
        ) : null}

        {visiveis.includes('imagens') ? (
          <CardPacote
            id="downloads-imagens"
            titulo="Imagens das revistas"
            descricao="As imagens das revistas e dos módulos de estudo, guardadas neste aparelho para abrir as páginas completas sem internet."
            baixarMb={IMAGENS_BAIXAR_MB}
            guardarMb={IMAGENS_GUARDAR_MB}
            baixado={imagens?.baixado ?? false}
            baixadoEm={imagens?.baixadoEm ?? null}
            detalheBaixado={imagens?.baixado && imagens.detalhe.arquivos
              ? `${imagens.detalhe.arquivos} imagens` : null}
            persistente={imagens?.persistente ?? null}
            usoMb={imagens?.usoMb ?? null}
            quotaMb={imagens?.quotaMb ?? null}
            rotuloBaixar="Baixar as Imagens"
            mensagemBaixado="Imagens baixadas. As revistas abrem completas sem internet, neste aparelho."
            mensagemApagado="Pacote Imagens apagado deste aparelho. Suas anotações e escolhas continuam como estavam."
            baixar={baixarImagens}
            apagar={apagarImagens}
            recarregar={recarregar}
          />
        ) : null}
        {visiveis.includes('livros') ? (
          <CardPacote
            id="downloads-livros"
            titulo="Livros e cursos — texto"
            descricao="O texto dos livros antigos e das aulas dos cursos de hebraico e grego, guardado neste aparelho. O áudio das aulas não entra neste pacote."
            baixarMb={LIVROS_BAIXAR_MB}
            guardarMb={LIVROS_GUARDAR_MB}
            baixado={livros?.baixado ?? false}
            baixadoEm={livros?.baixadoEm ?? null}
            detalheBaixado={livros?.baixado && livros.detalhe.arquivos
              ? `${livros.detalhe.arquivos} arquivos de texto` : null}
            persistente={livros?.persistente ?? null}
            usoMb={livros?.usoMb ?? null}
            quotaMb={livros?.quotaMb ?? null}
            rotuloBaixar="Baixar Livros e cursos"
            mensagemBaixado="Livros e cursos baixados em texto. Abrem sem internet, neste aparelho."
            mensagemApagado="Pacote Livros e cursos apagado deste aparelho. Suas anotações e escolhas continuam como estavam."
            baixar={baixarLivros}
            apagar={apagarLivros}
            recarregar={recarregar}
          />
        ) : null}
        {visiveis.includes('audio') ? <SecaoAudio /> : null}
        <p className="text-sm opacity-80">
          Sem internet continuam precisando de conexão: a IA e a
          sincronização da conta. Áudio não baixado também precisa
          de internet para tocar.
        </p>
      </section>
    </div>
  );
}
