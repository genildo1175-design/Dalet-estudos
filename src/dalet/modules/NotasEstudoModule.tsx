import { useEffect, useMemo, useRef, useState } from 'react';
import { abrirPorId, abrirVersiculo } from '../core/destinos';
import { useModoApp } from '../core/modoApp';
import {
  CADERNO_MODELOS,
  CADERNO_TIPO_LABELS,
  buscarEntradas,
  carregarCaderno,
  criarEntrada,
  estatisticasCaderno,
  exportarCadernoJSON,
  gravarEntradaNaBase,
  importarCadernoJSON,
  lugarOpcaoDeAtlas,
  novoId,
  rotuloModelo,
  salvarCaderno,
  type CadernoBase,
  type CadernoEntrada,
  type CadernoTipo,
} from '../core/cadernoBase';
import type { DaletModuleProps } from '../types/navigation';
import {
  BannerRevista,
  DaletButton,
  DaletSearchInput,
  EmptyState,
  SumarioRevista,
} from '../ui';
import CadernoEditor, { baixarArquivo } from '../components/caderno/CadernoEditor';
import {
  CadernoLugaresLista,
  CadernoTextoFormatado,
} from '../components/caderno/CadernoTextoFormatado';
import {
  alternarSelecaoAnotacoes,
  alternarSelecaoVisiveisAnotacoes,
  ANOTACOES_PREFS_STORAGE_KEY,
  exportarAnotacoesJSON,
  exportarAnotacoesMarkdown,
  NIVEIS_ANOTACOES,
  organizarAnotacoesEmLote,
  parseAnotacoesPrefs,
  tiposDoNivel,
  type AnotacoesPrefs,
  type NivelAnotacoes,
} from '../minha-biblioteca/anotacoesOrganizacao';
import { AnotacoesProfessor } from '../minha-biblioteca/AnotacoesProfessor';
import { mesclarPreferenciaSalva } from '../minha-biblioteca/nivelMinhaBiblioteca';
import {
  SeletorNivelMinhaBiblioteca,
  useNivelMinhaBiblioteca,
} from '../minha-biblioteca/NivelMinhaBiblioteca';
import { CopiaSegurancaMinhaBiblioteca } from '../minha-biblioteca/CopiaSegurancaMinhaBiblioteca';
import { EVENTO_COPIA_IMPORTADA } from '../minha-biblioteca/copiaSeguranca';
import imgRevistaAnotacoes from '../../assets/images/inicio-retome-anotacoes-v4.webp';
import '../minha-biblioteca/minha-biblioteca-revista.css';

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

function excerpt(body: string, max = 160): string {
  const flat = body.replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max)}…` : flat;
}

/**
 * Anotações nos três níveis (Minha Biblioteca profissional, lote
 * 3, 20 dez 2026): Básico enxuto, Estudante com organização e
 * seleção múltipla, Professor com projetos, relações, referências
 * vinculadas, fontes registradas, modelos do usuário e exportações
 * de conjunto — sobre o Caderno existente, sem duplicar base nem
 * editor. Nível e ordenação persistem neste aparelho.
 *
 * Caderno de Anotações reformulado (17 dez 2026): base única
 * (`dalet_caderno_v1`) para Modo Simples e Modo Estudo. O Simples
 * mostra o essencial (anotação, destaque, favorito, devocional,
 * oração, culto, gratidão, memorização); o Estudo abre projetos,
 * esboço, ficha de palavra, citação, bibliografia, linha do tempo,
 * quadro, modelos, busca avançada, coleções e estatísticas — tudo
 * sobre a mesma base, ligado ao texto bíblico. O que já existia
 * (caderno antigo, Leitor, comentários, exegese, estudos salvos,
 * Biblioteca) é migrado sem apagar as chaves antigas.
 */
export default function NotasEstudoModule({
  onNavigateModule,
  initialDestino,
  destinoRequestNonce,
}: DaletModuleProps) {
  const { modo } = useModoApp();
  const modoEstudo = modo === 'estudo';
  const [base, setBase] = useState<CadernoBase>(() => carregarCaderno());
  // Nível unificado da Minha Biblioteca (lote 6): vale para as
  // quatro telas. Nesta chave da tela continua só a ordenação.
  const {
    nivel,
    fonte: fonteNivel,
    divergentes: nivelDivergente,
    mudarNivel: mudarNivelUnificado,
  } = useNivelMinhaBiblioteca();
  const [ordem, setOrdem] = useState<AnotacoesPrefs['ordenacao']>(() => {
    let bruto: string | null = null;
    try {
      bruto = window.localStorage.getItem(ANOTACOES_PREFS_STORAGE_KEY);
    } catch {
      bruto = null;
    }
    return parseAnotacoesPrefs(bruto, {
      nivel: 'basico',
      ordenacao: 'recentes',
    }).ordenacao;
  });
  const comOrganizacao = nivel !== 'basico';
  const professor = nivel === 'professor';
  const [search, setSearch] = useState('');
  const [tipoFiltro, setTipoFiltro] = useState<CadernoTipo | ''>('');
  const [pastaFiltro, setPastaFiltro] = useState('');
  const [etiquetaFiltro, setEtiquetaFiltro] = useState('');
  const [projetoFiltro, setProjetoFiltro] = useState('');
  const [selecionados, setSelecionados] = useState<ReadonlySet<string>>(
    new Set(),
  );
  const [lotePasta, setLotePasta] = useState('');
  const [loteEtiqueta, setLoteEtiqueta] = useState('');
  const [loteProjeto, setLoteProjeto] = useState('');
  const [confirmarLixeiraLote, setConfirmarLixeiraLote] = useState(false);
  const [somenteFixados, setSomenteFixados] = useState(false);
  const [verLixeira, setVerLixeira] = useState(false);
  const [editando, setEditando] = useState<CadernoEntrada | null>(null);
  const [confirmarApagar, setConfirmarApagar] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [novaColecao, setNovaColecao] = useState('');
  const [novaPasta, setNovaPasta] = useState('');
  const [novaEtiqueta, setNovaEtiqueta] = useState('');
  const importarRef = useRef<HTMLInputElement>(null);

  const tiposVisiveis = tiposDoNivel(nivel);

  function gravarOrdem(nova: AnotacoesPrefs['ordenacao']) {
    setOrdem(nova);
    try {
      const mesclado = mesclarPreferenciaSalva(
        window.localStorage.getItem(ANOTACOES_PREFS_STORAGE_KEY),
        { ordenacao: nova },
      );
      if (mesclado !== null) {
        window.localStorage.setItem(ANOTACOES_PREFS_STORAGE_KEY, mesclado);
      }
    } catch {
      // Preferência não gravada não bloqueia o Caderno.
    }
  }

  function mudarNivel(novo: NivelAnotacoes) {
    mudarNivelUnificado(novo);
    if (novo === 'basico') {
      setTipoFiltro('');
      setPastaFiltro('');
      setEtiquetaFiltro('');
      setProjetoFiltro('');
      setSelecionados(new Set());
    }
    if (novo !== 'professor') setProjetoFiltro('');
  }

  function gravar(nova: CadernoBase, mensagem?: string) {
    if (!salvarCaderno(nova)) {
      setAviso('Não foi possível salvar no armazenamento deste aparelho. Nada foi gravado.');
      return false;
    }
    setBase(nova);
    if (mensagem) setAviso(mensagem);
    return true;
  }

  // Lembretes vencidos aparecem ao abrir (sem promessa de aviso
  // com o aplicativo fechado).
  useEffect(() => {
    const agora = new Date().toISOString();
    const vencidos = base.entradas.filter(
      (e) => !e.excluidoEm && e.extra.lembreteEm && e.extra.lembreteEm <= agora,
    );
    if (vencidos.length > 0) {
      setAviso(
        `Lembrete: ${vencidos.map((e) => e.titulo).join(', ')}.`,
      );
      if ('Notification' in window && Notification.permission === 'granted') {
        vencidos.forEach((e) => new Notification('Dalet Estudos', { body: e.titulo }));
      }
    }
    // Só na abertura da tela.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Busca universal: `nota:<id>` abre a entrada exata (id antigo do
  // caderno vira `legado:nota:<id>` na base única).
  useEffect(() => {
    if (initialDestino?.tipo !== 'nota') return;
    const atual = carregarCaderno();
    const alvo =
      atual.entradas.find((e) => e.id === initialDestino.id) ??
      atual.entradas.find((e) => e.id === `legado:nota:${initialDestino.id}`);
    if (!alvo) return;
    setBase(atual);
    setEditando(alvo);
  }, [initialDestino, destinoRequestNonce]);

  // Cópia de segurança importada (lote 7): relê o Caderno e a
  // ordenação na hora, sem recarregar a tela na mão. Editor aberto
  // fecha para texto velho não sobrescrever o que foi importado.
  useEffect(() => {
    const aoImportar = () => {
      setBase(carregarCaderno());
      setEditando(null);
      setSelecionados(new Set());
      try {
        setOrdem(
          parseAnotacoesPrefs(
            window.localStorage.getItem(ANOTACOES_PREFS_STORAGE_KEY),
            { nivel: 'basico', ordenacao: 'recentes' },
          ).ordenacao,
        );
      } catch {
        // Ordenação atual fica; o Caderno já foi relido.
      }
    };
    window.addEventListener(EVENTO_COPIA_IMPORTADA, aoImportar);
    return () =>
      window.removeEventListener(EVENTO_COPIA_IMPORTADA, aoImportar);
  }, []);

  const visiveis = useMemo(
    () => buscarEntradas(base, {
      termo: search,
      tipo: tipoFiltro,
      pasta: pastaFiltro,
      etiqueta: etiquetaFiltro,
      ordem,
      somenteFixados,
      somenteLixeira: verLixeira,
      projetoId: professor ? projetoFiltro : '',
    }).filter((e) => tiposVisiveis.includes(e.tipo)),
    // tiposVisiveis deriva do nível.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [base, search, tipoFiltro, pastaFiltro, etiquetaFiltro, ordem, somenteFixados, verLixeira, nivel, professor, projetoFiltro],
  );

  const stats = useMemo(() => estatisticasCaderno(base), [base]);
  const projetos = base.entradas.filter((e) => e.tipo === 'projeto' && !e.excluidoEm);
  const etiquetas = useMemo(
    () => [...new Set([
      ...base.etiquetas,
      ...base.entradas.flatMap((e) => e.tags),
    ])].sort((a, b) => a.localeCompare(b, 'pt-BR')),
    [base],
  );

  function criarPasta() {
    const nome = novaPasta.trim();
    if (!nome) return;
    if (base.pastas.includes(nome)) {
      setPastaFiltro(nome);
      setNovaPasta('');
      return;
    }
    if (gravar({ ...base, pastas: [...base.pastas, nome] },
      `Pasta "${nome}" criada. Ela fica guardada neste aparelho, mesmo vazia.`)) {
      setPastaFiltro(nome);
      setNovaPasta('');
    }
  }

  function criarEtiqueta() {
    const nome = novaEtiqueta.trim().replace(/^#/, '');
    if (!nome) return;
    if (etiquetas.includes(nome)) {
      setEtiquetaFiltro(nome);
      setNovaEtiqueta('');
      return;
    }
    if (gravar({ ...base, etiquetas: [...base.etiquetas, nome] },
      `Etiqueta #${nome} criada. Use-a nas anotações para agrupar.`)) {
      setEtiquetaFiltro(nome);
      setNovaEtiqueta('');
    }
  }

  function novaEntrada(tipo: CadernoTipo) {
    const modelo =
      tipo === 'devocional' ? CADERNO_MODELOS.devocional
      : tipo === 'esboco' ? CADERNO_MODELOS.esboco
      : null;
    setEditando(criarEntrada({
      tipo,
      titulo: modelo?.titulo ?? '',
      corpo: modelo?.corpo ?? '',
    }));
    setAviso(null);
  }

  function novoModelo(nome: string) {
    const modelo = CADERNO_MODELOS[nome];
    if (!modelo) return;
    setEditando(criarEntrada({
      tipo: 'modelo',
      titulo: modelo.titulo,
      corpo: modelo.corpo,
      extra: { modelo: nome },
    }));
  }

  function salvarEntrada(entrada: CadernoEntrada) {
    if (gravar(
      gravarEntradaNaBase(base, entrada),
      'Guardado no caderno, neste aparelho.',
    )) {
      setEditando(null);
    }
  }

  function criarProjeto(titulo: string): string | null {
    const projeto = criarEntrada({ tipo: 'projeto', titulo });
    const nova = gravarEntradaNaBase(base, projeto);
    if (!salvarCaderno(nova)) return null;
    setBase(nova);
    return projeto.id;
  }

  // Lugares do Atlas só baixam quando a pessoa busca no editor.
  const carregarLugares = () =>
    import('../atlas/biblePlacesData').then((m) =>
      m.BIBLE_PLACES.map(lugarOpcaoDeAtlas));

  function moverLixeira(entrada: CadernoEntrada, excluir: boolean) {
    const entradas = base.entradas.map((e) =>
      e.id === entrada.id
        ? { ...e, excluidoEm: excluir ? new Date().toISOString() : null }
        : e);
    gravar(
      { ...base, entradas },
      excluir ? 'Movido para a lixeira. Você pode restaurar.' : 'Restaurado da lixeira.',
    );
  }

  function apagarDeVez(entrada: CadernoEntrada) {
    if (confirmarApagar !== entrada.id) {
      setConfirmarApagar(entrada.id);
      return;
    }
    gravar({
      ...base,
      entradas: base.entradas.filter((e) => e.id !== entrada.id),
      tumulosLegado: entrada.id.startsWith('legado:')
        ? [...new Set([...base.tumulosLegado, entrada.id])]
        : base.tumulosLegado,
    }, 'Apagado de vez deste aparelho.');
    setConfirmarApagar(null);
  }

  function importar(arquivo: File) {
    void arquivo.text().then((textoJson) => {
      const resultado = importarCadernoJSON(base, textoJson);
      if (!resultado) {
        setAviso('Esse arquivo não é uma exportação do Caderno do Dalet. Nada foi alterado.');
        return;
      }
      gravar(
        resultado.base,
        `Importação concluída: ${resultado.importadas} item(ns) trazidos, sem apagar o que já estava aqui.`,
      );
    });
  }

  function salvarColecao() {
    if (!novaColecao.trim()) return;
    gravar({
      ...base,
      colecoes: [...base.colecoes, {
        id: novoId('colecao'), nome: novaColecao.trim(),
        tipo: tipoFiltro, etiqueta: etiquetaFiltro, termo: search,
      }],
    }, 'Coleção inteligente guardada: ela mostra sempre o que combina com o filtro atual.');
    setNovaColecao('');
  }

  return (
    <div className="dalet-mb-revista mx-auto w-full min-w-0 max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      {!editando && (
      <>
        {/* Barra de sumário fora do header: fixa durante toda a
            rolagem da página (regra de 22 dez 2026). */}
        {/* Padrão revista Genealogias (22 dez 2026): barra escura
            de sumário clicável com painel numerado, linha,
            manchete DALET | ANOTAÇÕES, linha, banner da casa e o
            assunto; margem ampla única. A barra falsa anterior
            (sem clique, com rolagem horizontal própria) saiu;
            textos, selo e funções intactos. */}
        <SumarioRevista
          rotulo="DALET | ANOTAÇÕES"
          titulo="DALET | ANOTAÇÕES"
          chamada={
            modoEstudo
              ? 'Tudo que você escreveu e marcou num lugar só, ligado ao texto bíblico: anotações, projetos, esboços, fichas, citações e mais.'
              : 'Suas anotações, devocionais, orações e versículos marcados num lugar só, ligados ao texto bíblico.'
          }
          itens={[
            { id: 'anotacoes-novo-busca', rotulo: 'Novo item e busca' },
            ...(comOrganizacao
              ? [{ id: 'anotacoes-organizacao', rotulo: 'Pastas e etiquetas' }]
              : []),
            ...(comOrganizacao
              ? [{ id: 'anotacoes-numeros', rotulo: 'Seu caderno em números' }]
              : []),
            ...(professor
              ? [{ id: 'anotacoes-professor', rotulo: 'Professor — visão do conjunto' }]
              : []),
            ...(comOrganizacao && !verLixeira
              ? [{ id: 'anotacoes-selecao', rotulo: 'Seleção múltipla' }]
              : []),
            { id: 'anotacoes-lista', rotulo: 'Suas anotações' },
          ]}
        />
      <header className="space-y-4 pb-6 border-b border-[var(--dalet-border)]">
        <BannerRevista
          imagem={imgRevistaAnotacoes}
          imagemAlt=""
          selo={`Minha Biblioteca · ${modoEstudo ? 'Modo Estudo' : 'Modo Simples'}`}
          titulo="Caderno de Anotações"
        />
        <p className="mb-subtitulo max-w-2xl text-xs leading-relaxed text-[var(--dalet-ink-subtle)]">
          Fica salvo neste aparelho, sem conta e sem sincronização.
          Exporte uma cópia para não perder.
        </p>
        <div className="pt-2">
          <SeletorNivelMinhaBiblioteca
            opcoes={NIVEIS_ANOTACOES}
            nivel={nivel}
            fonte={fonteNivel}
            divergentes={nivelDivergente}
            onMudarNivel={mudarNivel}
          />
        </div>
        <div className="pt-3">
          <CopiaSegurancaMinhaBiblioteca nivel={nivel} />
        </div>
      </header>
      </>
      )}

      {aviso && (
        <div role="status" className="rounded-md bg-[var(--dalet-surface)] border border-[var(--dalet-border)] px-4 py-3 text-sm text-[var(--dalet-ink)]">
          {aviso}
        </div>
      )}

      {editando ? (
        <CadernoEditor
          completo={comOrganizacao}
          entrada={editando}
          projetos={projetos}
          outras={base.entradas.filter((e) => !e.excluidoEm && e.id !== editando.id)}
          pastas={base.pastas}
          etiquetas={etiquetas}
          carregarLugares={carregarLugares}
          onAbrirLugar={(id) => onNavigateModule('atlas-biblico', abrirPorId('lugar', id))}
          onCriarProjeto={criarProjeto}
          onSalvar={salvarEntrada}
          onCancelar={() => setEditando(null)}
          onAbrirEntrada={(id) => {
            const alvo = base.entradas.find((e) => e.id === id);
            if (alvo) setEditando(alvo);
          }}
        />
      ) : (
        <>
          <div id="anotacoes-novo-busca" className="flex scroll-mt-24 flex-wrap gap-2" aria-label="Novo item do caderno">
            {tiposVisiveis
              .filter((t) => t !== 'destaque' && t !== 'favorito' && t !== 'modelo')
              .map((t) => (
                <DaletButton key={t} variant="subtle" size="sm" onClick={() => novaEntrada(t)}>
                  {`+ ${CADERNO_TIPO_LABELS[t]}`}
                </DaletButton>
              ))}
            {comOrganizacao && ['sermao', 'aula', 'celula', 'artigo'].map((m) => (
              <DaletButton key={m} variant="ghost" size="sm" onClick={() => novoModelo(m)}>
                {`Modelo: ${rotuloModelo(m)}`}
              </DaletButton>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="w-full sm:max-w-sm">
              <DaletSearchInput
                value={search}
                onChange={setSearch}
                onClear={() => setSearch('')}
                placeholder="Buscar no caderno..."
                aria-label="Buscar no caderno"
              />
            </div>
            <select aria-label="Filtrar por tipo" value={tipoFiltro}
              onChange={(e) => setTipoFiltro(e.target.value as CadernoTipo | '')}
              className="rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-ivory)] px-3 py-2 text-sm">
              <option value="">Todos os tipos</option>
              {tiposVisiveis.map((t) => (
                <option key={t} value={t}>{CADERNO_TIPO_LABELS[t]}</option>
              ))}
            </select>
            <select aria-label="Ordenar" value={ordem}
              onChange={(e) =>
                gravarOrdem(e.target.value as AnotacoesPrefs['ordenacao'])
              }
              className="rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-ivory)] px-3 py-2 text-sm">
              <option value="recentes">Mais recentes</option>
              <option value="antigos">Mais antigos</option>
              <option value="titulo">Título</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-sm">
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={somenteFixados}
                onChange={(e) => setSomenteFixados(e.target.checked)} />
              Só fixados
            </label>
            <button type="button" aria-pressed={verLixeira}
              onClick={() => setVerLixeira(!verLixeira)}
              className="rounded-full border border-[var(--dalet-border)] px-3 py-1 cursor-pointer">
              Lixeira ({stats.lixeira})
            </button>
          </div>

          {comOrganizacao && (
          <section id="anotacoes-organizacao" aria-label="Pastas e etiquetas"
            className="scroll-mt-24 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 space-y-3">
            <h3 className="font-dalet-display text-lg font-semibold text-[var(--dalet-olive-950)]">
              Pastas e etiquetas
            </h3>
            <p className="text-sm text-[var(--dalet-ink-muted)]">
              Organize suas anotações em pastas (ex.: Cultos) e etiquetas
              (ex.: #fé/promessas). Toque numa pasta ou etiqueta para ver só
              o que está nela; toque de novo para mostrar tudo.
            </p>
            <div className="space-y-2">
              <p className="text-xs font-medium text-[var(--dalet-ink-muted)]">Pastas</p>
              {base.pastas.length === 0 ? (
                <p className="text-sm text-[var(--dalet-ink-subtle)]">
                  Nenhuma pasta ainda. Crie a primeira abaixo — ela fica
                  guardada mesmo vazia.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {base.pastas.map((p) => (
                    <button key={p} type="button" aria-pressed={pastaFiltro === p}
                      onClick={() => setPastaFiltro(pastaFiltro === p ? '' : p)}
                      className={`rounded-full border px-3 py-1 text-sm cursor-pointer ${
                        pastaFiltro === p
                          ? 'border-[var(--dalet-gold-600)] bg-[var(--dalet-ivory)] font-semibold'
                          : 'border-[var(--dalet-border)]'
                      }`}>
                      Pasta: {p}
                    </button>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <input value={novaPasta} onChange={(e) => setNovaPasta(e.target.value)}
                  placeholder="Nome da nova pasta" aria-label="Nome da nova pasta"
                  className="flex-1 min-w-[180px] rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-ivory)] px-3 py-2 text-sm" />
                <DaletButton variant="subtle" size="sm" onClick={criarPasta}>
                  Criar pasta
                </DaletButton>
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium text-[var(--dalet-ink-muted)]">Etiquetas</p>
              {etiquetas.length === 0 ? (
                <p className="text-sm text-[var(--dalet-ink-subtle)]">
                  Nenhuma etiqueta ainda. Crie a primeira abaixo — ela fica
                  guardada mesmo sem anotação.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {etiquetas.slice(0, 30).map((t) => (
                    <button key={t} type="button" aria-pressed={etiquetaFiltro === t}
                      onClick={() => setEtiquetaFiltro(etiquetaFiltro === t ? '' : t)}
                      className={`rounded-full border px-3 py-1 text-sm cursor-pointer ${
                        etiquetaFiltro === t
                          ? 'border-[var(--dalet-gold-600)] bg-[var(--dalet-ivory)] font-semibold'
                          : 'border-[var(--dalet-border)]'
                      }`}>
                      #{t}
                    </button>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <input value={novaEtiqueta} onChange={(e) => setNovaEtiqueta(e.target.value)}
                  placeholder="Nova etiqueta (ex.: fé/promessas)" aria-label="Nova etiqueta"
                  className="flex-1 min-w-[180px] rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-ivory)] px-3 py-2 text-sm" />
                <DaletButton variant="subtle" size="sm" onClick={criarEtiqueta}>
                  Criar etiqueta
                </DaletButton>
              </div>
            </div>
            {(pastaFiltro || etiquetaFiltro) && (
              <p className="text-sm text-[var(--dalet-ink-muted)]">
                Mostrando só {pastaFiltro ? `a pasta "${pastaFiltro}"` : ''}
                {pastaFiltro && etiquetaFiltro ? ' e ' : ''}
                {etiquetaFiltro ? `a etiqueta #${etiquetaFiltro}` : ''}.{' '}
                <button type="button" className="underline cursor-pointer"
                  onClick={() => { setPastaFiltro(''); setEtiquetaFiltro(''); }}>
                  Mostrar tudo
                </button>
              </p>
            )}
          </section>
          )}

          {comOrganizacao && (
            <div id="anotacoes-numeros" className="scroll-mt-24 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 space-y-3">
              <h3 className="font-dalet-display text-lg font-semibold text-[var(--dalet-olive-950)]">
                Seu caderno em números
              </h3>
              <p className="text-sm text-[var(--dalet-ink-muted)]">
                {stats.total} itens · {stats.fixados} fixados · {stats.projetos} projetos ·{' '}
                {stats.etiquetas} etiquetas · {stats.pastas} pastas ·{' '}
                {stats.palavras.toLocaleString('pt-BR')} palavras escritas ·{' '}
                {stats.oracoesRespondidas} pedidos respondidos
              </p>
              <div className="flex flex-wrap gap-2">
                <input value={novaColecao} onChange={(e) => setNovaColecao(e.target.value)}
                  placeholder="Nome da coleção inteligente (usa o filtro atual)"
                  aria-label="Nome da coleção inteligente"
                  className="flex-1 min-w-[220px] rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-ivory)] px-3 py-2 text-sm" />
                <DaletButton variant="subtle" size="sm" onClick={salvarColecao}>
                  Guardar coleção
                </DaletButton>
                {base.colecoes.map((c) => (
                  <button key={c.id} type="button"
                    onClick={() => {
                      setTipoFiltro(c.tipo);
                      setEtiquetaFiltro(c.etiqueta);
                      setSearch(c.termo);
                      setVerLixeira(false);
                    }}
                    className="rounded-full border border-[var(--dalet-gold-600)] px-3 py-1 text-sm cursor-pointer">
                    {c.nome}
                  </button>
                ))}
              </div>
            </div>
          )}

          {professor && (
            <div id="anotacoes-professor" className="min-w-0 scroll-mt-24">
            <AnotacoesProfessor
              base={base}
              projetoFiltro={projetoFiltro}
              onFiltrarProjeto={setProjetoFiltro}
              onGravar={gravar}
              onAbrirEntrada={(entrada) => setEditando(entrada)}
              onNovaEntrada={(entrada) => setEditando(entrada)}
              onAbrirVersiculo={(bookId, chapter, verse) =>
                onNavigateModule(
                  'leitura-biblica',
                  abrirVersiculo(bookId, chapter, verse ?? undefined),
                )}
            />
            </div>
          )}

          {comOrganizacao && !verLixeira && (
            <section
              id="anotacoes-selecao"
              aria-label="Seleção múltipla"
              className="scroll-mt-24 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 space-y-3"
            >
              <h3 className="font-dalet-display text-lg font-semibold text-[var(--dalet-olive-950)]">
                Seleção múltipla
              </h3>
              <p className="text-sm text-[var(--dalet-ink-muted)]">
                Marque anotações na lista e organize várias de uma vez.
                {selecionados.size > 0
                  ? ` ${selecionados.size} selecionada(s).`
                  : ' Nenhuma selecionada.'}
              </p>
              <div className="flex flex-wrap gap-2">
                <DaletButton variant="subtle" size="sm" onClick={() =>
                  setSelecionados(
                    alternarSelecaoVisiveisAnotacoes(selecionados, visiveis),
                  )}>
                  Selecionar / limpar visíveis
                </DaletButton>
                <DaletButton variant="ghost" size="sm" onClick={() => {
                  const alvo = visiveis.filter((e) => selecionados.has(e.id));
                  if (alvo.length) baixarArquivo(
                    'anotacoes-selecionadas.md',
                    exportarAnotacoesMarkdown(alvo, 'Anotações selecionadas'),
                    'text/markdown',
                  );
                }}>
                  Exportar selecionadas (.md)
                </DaletButton>
                {professor && (
                  <DaletButton variant="ghost" size="sm" onClick={() => {
                    const alvo = visiveis.filter((e) => selecionados.has(e.id));
                    if (alvo.length) baixarArquivo(
                      'anotacoes-selecionadas.json',
                      exportarAnotacoesJSON(alvo),
                      'application/json',
                    );
                  }}>
                    Exportar selecionadas (.json)
                  </DaletButton>
                )}
              </div>
              {selecionados.size > 0 && (
                <div className="flex flex-wrap gap-2">
                  <input value={lotePasta} onChange={(e) => setLotePasta(e.target.value)}
                    placeholder="Pasta para as selecionadas"
                    aria-label="Pasta para as selecionadas"
                    className="min-h-[48px] flex-1 basis-48 rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-ivory)] px-3 text-base" />
                  <DaletButton variant="subtle" size="sm" onClick={() => {
                    if (gravar(
                      organizarAnotacoesEmLote(base, selecionados, { pasta: lotePasta.trim() }),
                      'Pasta aplicada às selecionadas.',
                    )) setLotePasta('');
                  }}>
                    Aplicar pasta
                  </DaletButton>
                  <input value={loteEtiqueta} onChange={(e) => setLoteEtiqueta(e.target.value)}
                    placeholder="Etiqueta para acrescentar"
                    aria-label="Etiqueta para acrescentar às selecionadas"
                    className="min-h-[48px] flex-1 basis-48 rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-ivory)] px-3 text-base" />
                  <DaletButton variant="subtle" size="sm" onClick={() => {
                    const etiqueta = loteEtiqueta.trim().replace(/^#/, '');
                    if (!etiqueta) return;
                    if (gravar(
                      organizarAnotacoesEmLote(base, selecionados, { etiqueta }),
                      `Etiqueta #${etiqueta} acrescentada às selecionadas.`,
                    )) setLoteEtiqueta('');
                  }}>
                    Acrescentar etiqueta
                  </DaletButton>
                  {professor && (
                    <>
                      <select aria-label="Projeto para as selecionadas"
                        value={loteProjeto}
                        onChange={(e) => setLoteProjeto(e.target.value)}
                        className="min-h-[48px] flex-1 basis-48 rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-ivory)] px-3 text-base">
                        <option value="">Escolha o projeto…</option>
                        {projetos.map((projeto) => (
                          <option key={projeto.id} value={projeto.id}>
                            {projeto.titulo}
                          </option>
                        ))}
                      </select>
                      <DaletButton variant="subtle" size="sm" onClick={() => {
                        if (!loteProjeto) return;
                        gravar(
                          organizarAnotacoesEmLote(base, selecionados, { projetoId: loteProjeto }),
                          'Selecionadas ligadas ao projeto.',
                        );
                      }}>
                        Ligar ao projeto
                      </DaletButton>
                    </>
                  )}
                  <DaletButton variant="ghost" size="sm" onClick={() =>
                    gravar(
                      organizarAnotacoesEmLote(base, selecionados, { fixado: true }),
                      'Selecionadas fixadas no topo.',
                    )}>
                    Fixar selecionadas
                  </DaletButton>
                  <DaletButton variant="ghost" size="sm" onClick={() => {
                    if (!confirmarLixeiraLote) {
                      setConfirmarLixeiraLote(true);
                      return;
                    }
                    if (gravar(
                      organizarAnotacoesEmLote(base, selecionados, { lixeira: true }),
                      'Selecionadas movidas para a lixeira. Você pode restaurar.',
                    )) {
                      setSelecionados(new Set());
                      setConfirmarLixeiraLote(false);
                    }
                  }}>
                    {confirmarLixeiraLote
                      ? 'Confirmar mover para a lixeira?'
                      : 'Mover selecionadas para a lixeira'}
                  </DaletButton>
                </div>
              )}
            </section>
          )}

          <div id="anotacoes-lista" className="flex scroll-mt-24 flex-wrap gap-2">
            <DaletButton variant="subtle" size="sm" onClick={() =>
              baixarArquivo('caderno-dalet.json', exportarCadernoJSON(base), 'application/json')}>
              Exportar cópia do caderno
            </DaletButton>
            <DaletButton variant="subtle" size="sm" onClick={() => importarRef.current?.click()}>
              Importar cópia
            </DaletButton>
            <input ref={importarRef} type="file" accept="application/json,.json" className="hidden"
              aria-label="Importar cópia do caderno"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) importar(f);
                e.target.value = '';
              }} />
          </div>

          <p className="text-xs text-[var(--dalet-ink-subtle)]">
            {visiveis.length} {visiveis.length === 1 ? 'item' : 'itens'}
            {verLixeira ? ' na lixeira' : ' neste aparelho'}.
          </p>

          {visiveis.length === 0 ? (
            <EmptyState
              iconName="notes"
              title={verLixeira ? 'Lixeira vazia' : 'Nada aqui ainda'}
              description={verLixeira
                ? 'O que você excluir aparece aqui para restaurar ou apagar de vez.'
                : 'Crie o primeiro item com os botões acima, ou anote a partir de um versículo no Leitor.'}
              actionLabel={verLixeira ? 'Voltar ao caderno' : 'Nova anotação'}
              onAction={() => (verLixeira ? setVerLixeira(false) : novaEntrada('anotacao'))}
            />
          ) : (
            <ul className="space-y-3">
              {visiveis.map((e) => (
                <li key={e.id}
                  className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-5 space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      {comOrganizacao && !verLixeira && (
                        <label className="flex min-h-[48px] items-center gap-2 text-sm text-[var(--dalet-ink-muted)]">
                          <input
                            type="checkbox"
                            checked={selecionados.has(e.id)}
                            aria-label={`Selecionar ${e.titulo}`}
                            onChange={() =>
                              setSelecionados(
                                alternarSelecaoAnotacoes(selecionados, e.id),
                              )}
                          />
                          Selecionar
                        </label>
                      )}
                      <h3 className="font-dalet-display text-lg font-semibold text-[var(--dalet-olive-950)]">
                        {e.fixado ? '📌 ' : ''}{e.titulo}
                      </h3>
                      <p className="text-xs text-[var(--dalet-ink-subtle)]">
                        {CADERNO_TIPO_LABELS[e.tipo]}
                        {e.extra.modelo ? ` · ${rotuloModelo(e.extra.modelo)}` : ''}
                        {e.pasta ? ` · Pasta ${e.pasta}` : ''}
                        {' · '}{formatDate(e.atualizadoEm)}
                        {e.tipo === 'oracao' && e.extra.respondidoEm ? ' · Respondido' : ''}
                        {e.extra.dataEvento ? ` · ${e.extra.dataEvento}` : ''}
                        {e.extra.strong ? ` · Strong ${e.extra.strong}` : ''}
                      </p>
                      {e.bookId && e.chapter ? (
                        <button type="button"
                          onClick={() => onNavigateModule(
                            'leitura-biblica',
                            abrirVersiculo(e.bookId!, e.chapter!, e.verse ?? undefined),
                          )}
                          className="text-sm font-semibold text-[var(--dalet-gold-700)] underline cursor-pointer">
                          {e.referencia || `${e.bookId} ${e.chapter}${e.verse ? `:${e.verse}` : ''}`}
                        </button>
                      ) : e.referencia ? (
                        <p className="text-sm text-[var(--dalet-ink-muted)]">{e.referencia}</p>
                      ) : null}
                    </div>
                  </div>
                  {professor && (e.projetoId || e.ligacoes.length > 0 || e.extra.fonte || e.versoes.length > 0) && (
                    <p className="text-xs text-[var(--dalet-ink-subtle)]">
                      {e.projetoId
                        ? `Projeto: ${projetos.find((x) => x.id === e.projetoId)?.titulo ?? 'projeto removido'}`
                        : ''}
                      {e.ligacoes.length > 0
                        ? `${e.projetoId ? ' · ' : ''}${e.ligacoes.length} relação(ões)`
                        : ''}
                      {e.extra.fonte ? ` · Fonte: ${e.extra.fonte}` : ''}
                      {e.versoes.length > 0
                        ? ` · ${e.versoes.length} versão(ões) anterior(es)`
                        : ''}
                    </p>
                  )}
                  {(e.tabelas.length > 0 || e.desenhos.length > 0) && (
                    <p className="text-xs text-[var(--dalet-ink-subtle)]">
                      {e.tabelas.length > 0
                        ? `${e.tabelas.length} tabela(s)` : ''}
                      {e.tabelas.length > 0 && e.desenhos.length > 0 ? ' · ' : ''}
                      {e.desenhos.length > 0
                        ? `${e.desenhos.length} desenho(s)` : ''}
                    </p>
                  )}
                  {e.tipo === 'memorizacao' && e.extra.frente ? (
                    <p className="text-sm leading-relaxed text-[var(--dalet-ink)]">
                      {excerpt(`${e.extra.frente} — ${e.extra.verso ?? ''}`)}
                    </p>
                  ) : e.corpo ? (
                    <div className="max-h-40 overflow-hidden">
                      <CadernoTextoFormatado entrada={e} />
                    </div>
                  ) : null}
                  <CadernoLugaresLista
                    lugares={e.lugares}
                    onAbrir={(id) => onNavigateModule('atlas-biblico', abrirPorId('lugar', id))}
                  />
                  {e.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {e.tags.map((t) => (
                        <button key={t} type="button" onClick={() => setEtiquetaFiltro(t)}
                          className="rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] px-2.5 py-0.5 text-[11px] text-[var(--dalet-ink-muted)] cursor-pointer">
                          #{t}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {verLixeira ? (
                      <>
                        <DaletButton variant="subtle" size="sm" onClick={() => moverLixeira(e, false)}>
                          Restaurar
                        </DaletButton>
                        <DaletButton variant="ghost" size="sm" onClick={() => apagarDeVez(e)}>
                          {confirmarApagar === e.id ? 'Confirmar apagar de vez?' : 'Apagar de vez'}
                        </DaletButton>
                      </>
                    ) : (
                      <>
                        <DaletButton variant="subtle" size="sm" onClick={() => setEditando(e)}>
                          Abrir / editar
                        </DaletButton>
                        <DaletButton variant="ghost" size="sm"
                          onClick={() => gravar({
                            ...base,
                            entradas: base.entradas.map((x) =>
                              x.id === e.id ? { ...x, fixado: !x.fixado } : x),
                          })}>
                          {e.fixado ? 'Desafixar' : 'Fixar'}
                        </DaletButton>
                        <DaletButton variant="ghost" size="sm" onClick={() => moverLixeira(e, true)}>
                          Excluir
                        </DaletButton>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
