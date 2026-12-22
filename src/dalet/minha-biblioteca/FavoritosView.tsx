/**
 * Minha Biblioteca profissional — Favoritos completos (lote 2,
 * 20 dez 2026). Tela da aba Favoritos dentro da Workspace:
 * reúne as fontes reais que já existem (versículos do Leitor,
 * leituras da Biblioteca, comentários e ferramentas da casca,
 * mais favoritos do Caderno), com busca por referência ou
 * conteúdo, ordenação por data/referência/categoria, pastas,
 * etiquetas, observação, seleção múltipla, coleções temáticas e
 * exportação — em níveis progressivos (Básico, Estudante,
 * Professor), só com função real neste lote.
 *
 * Tudo guardado só neste aparelho, sem conta, sem sincronização
 * e sem promessa de nuvem. Organização mora na entrada do
 * Caderno; remover tira da fonte real e preserva a organização
 * na lixeira (ver `favoritosEscrita.ts`). Lateral verde e barra
 * superior da casca ficam intactas: a transformação é só aqui.
 */

import { useEffect, useMemo, useState } from 'react';
import type { DaletDestino } from '../core/destinos';
import type { DaletModuleId } from '../core/navigation';
import { DaletIcon, EmptyState, SumarioInterno } from '../ui';
import {
  alternarSelecao,
  alternarSelecaoVisiveis,
  categoriaDoFavorito,
  CATEGORIAS_FAVORITOS,
  exportarFavoritosJSON,
  exportarFavoritosMarkdown,
  FAVORITOS_PREFS_STORAGE_KEY,
  filtrarFavoritos,
  NIVEIS_FAVORITOS,
  ORDENACOES_FAVORITOS,
  ordenarFavoritos,
  parseFavoritosPrefs,
  rotuloCategoria,
  type CategoriaFavorito,
  type OrdenacaoFavoritos,
} from './favoritosOrganizacao';
import { mesclarPreferenciaSalva } from './nivelMinhaBiblioteca';
import {
  SeletorNivelMinhaBiblioteca,
  useNivelMinhaBiblioteca,
} from './NivelMinhaBiblioteca';
import { CopiaSegurancaMinhaBiblioteca } from './CopiaSegurancaMinhaBiblioteca';
import { EVENTO_COPIA_IMPORTADA } from './copiaSeguranca';
import {
  armazenamentoFavoritosDoAparelho,
  criarColecaoTematica,
  excluirColecaoTematica,
  fonteDoFavorito,
  organizarFavorito,
  organizarFavoritosEmLote,
  removerFavoritos,
} from './favoritosEscrita';
import {
  armazenamentoMinhaBibliotecaDoAparelho,
  lerFavoritosMinhaBiblioteca,
  lerOrganizacaoFavoritos,
} from './minhaBibliotecaAdaptadores';
import type { MinhaBibliotecaItem } from './minhaBibliotecaTipos';
import capaVersiculos from '../../assets/images/inicio-biblia-amanhecer-v3-leve.webp';
import capaLeituras from '../../assets/images/inicio-biblioteca-prateleiras-v3.webp';
import capaComentarios from '../../assets/images/autores-biblioteca/autor-charles-spurgeon.webp';
import capaFerramentas from '../../assets/images/inicio-descobrir-pergaminhos-azul-v2.webp';
import capaCaderno from '../../assets/images/inicio-comunidade-v4.webp';

/** Capa editorial por categoria (Lote 3 das seis páginas, 22 dez
 * 2026): arte já existente da casa, reaproveitada — item bíblico
 * não fica sem imagem. */
const CAPA_CATEGORIA: Record<CategoriaFavorito, string> = {
  versiculos: capaVersiculos,
  leituras: capaLeituras,
  comentarios: capaComentarios,
  ferramentas: capaFerramentas,
  caderno: capaCaderno,
};

export interface FavoritosViewProps {
  /** Título bonito das leituras, do catálogo da Biblioteca. */
  titulosLeitura: Record<string, string>;
  onAbrirLeitura: (itemId: string) => void;
  onNavigateModule: (moduleId: DaletModuleId, destino?: DaletDestino) => void;
}


const classeBotao =
  'min-h-[48px] cursor-pointer rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-semibold text-[var(--dalet-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';
const classeCampo =
  'min-h-[48px] w-full min-w-0 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 text-base text-[var(--dalet-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';

function formatarData(valor: string | null): string {
  if (!valor) return '';
  const data = new Date(valor);
  return Number.isNaN(data.getTime())
    ? ''
    : data.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
}

function baixarArquivo(nome: string, conteudo: string, tipo: string) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const link = document.createElement('a');
  link.href = url;
  link.download = nome;
  link.click();
  URL.revokeObjectURL(url);
}

export function FavoritosView({
  titulosLeitura,
  onAbrirLeitura,
  onNavigateModule,
}: FavoritosViewProps) {
  const [versao, setVersao] = useState(0);
  // Nível unificado da Minha Biblioteca (lote 6): vale para as
  // quatro telas. Nesta chave da tela continua só a ordenação.
  const { nivel, fonte, divergentes, mudarNivel } =
    useNivelMinhaBiblioteca();
  const [ordenacao, setOrdenacao] = useState<OrdenacaoFavoritos>(
    () =>
      parseFavoritosPrefs(
        armazenamentoFavoritosDoAparelho()?.getItem(
          FAVORITOS_PREFS_STORAGE_KEY,
        ) ?? null,
        { nivel: 'basico', ordenacao: 'recentes' },
      ).ordenacao,
  );
  const [termo, setTermo] = useState('');
  const [categoria, setCategoria] = useState<CategoriaFavorito | ''>('');
  const [pastaFiltro, setPastaFiltro] = useState('');
  const [etiquetaFiltro, setEtiquetaFiltro] = useState('');
  const [colecaoFiltro, setColecaoFiltro] = useState('');
  const [selecionados, setSelecionados] = useState<ReadonlySet<string>>(
    new Set(),
  );
  const [confirmandoRemocao, setConfirmandoRemocao] = useState<string | null>(
    null,
  );
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [formPasta, setFormPasta] = useState('');
  const [formEtiquetas, setFormEtiquetas] = useState('');
  const [formObservacao, setFormObservacao] = useState('');
  const [formColecoes, setFormColecoes] = useState<string[]>([]);
  const [lotePasta, setLotePasta] = useState('');
  const [loteEtiqueta, setLoteEtiqueta] = useState('');
  const [novaColecao, setNovaColecao] = useState('');
  const [confirmandoExcluirColecao, setConfirmandoExcluirColecao] = useState<
    string | null
  >(null);
  const [aviso, setAviso] = useState('');

  const comOrganizacao = nivel !== 'basico';
  const comColecoes = nivel === 'professor';

  const { itens, organizacao } = useMemo(() => {
    void versao;
    const leitura = armazenamentoMinhaBibliotecaDoAparelho();
    if (!leitura) {
      return {
        itens: [] as MinhaBibliotecaItem[],
        organizacao: { pastas: [], etiquetas: [], colecoes: [] },
      };
    }
    const brutos = lerFavoritosMinhaBiblioteca(leitura);
    return {
      itens: brutos.map((item) => {
        const fonte = fonteDoFavorito(item);
        return fonte.fonte === 'leitura' && titulosLeitura[fonte.itemId]
          ? { ...item, titulo: titulosLeitura[fonte.itemId] }
          : item;
      }),
      organizacao: lerOrganizacaoFavoritos(leitura),
    };
  }, [versao, titulosLeitura]);

  const visiveis = useMemo(
    () =>
      ordenarFavoritos(
        filtrarFavoritos(itens, {
          termo,
          categoria,
          pasta: comOrganizacao ? pastaFiltro : '',
          etiqueta: comOrganizacao ? etiquetaFiltro : '',
          colecao: comColecoes ? colecaoFiltro : '',
        }),
        ordenacao,
      ),
    [
      itens,
      termo,
      categoria,
      pastaFiltro,
      etiquetaFiltro,
      colecaoFiltro,
      comOrganizacao,
      comColecoes,
      ordenacao,
    ],
  );

  const itensSelecionados = itens.filter((item) => selecionados.has(item.id));
  const contagemCategoria = (cat: CategoriaFavorito) =>
    itens.filter((item) => categoriaDoFavorito(item) === cat).length;

  // Sumário interno: leva ao grupo do tipo na própria página.
  // Agrupar por categoria e limpar busca/filtros garante que a
  // seção de destino existe; os chips continuam sendo o filtro.
  const irParaGrupoFavoritos = (cat: CategoriaFavorito) => {
    setTermo('');
    setCategoria('');
    setPastaFiltro('');
    setEtiquetaFiltro('');
    setColecaoFiltro('');
    mudarOrdenacao('categoria');
    requestAnimationFrame(() => {
      document
        .getElementById(`favoritos-grupo-${cat}`)
        ?.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)')
            .matches
            ? 'auto'
            : 'smooth',
          block: 'start',
        });
    });
  };

  const mudarOrdenacao = (nova: OrdenacaoFavoritos) => {
    setOrdenacao(nova);
    try {
      const storage = armazenamentoFavoritosDoAparelho();
      if (!storage) return;
      const mesclado = mesclarPreferenciaSalva(
        storage.getItem(FAVORITOS_PREFS_STORAGE_KEY),
        { ordenacao: nova },
      );
      if (mesclado !== null) {
        storage.setItem(FAVORITOS_PREFS_STORAGE_KEY, mesclado);
      }
    } catch {
      // Preferência não gravada não trava a tela.
    }
  };

  const recarregar = (mensagem: string) => {
    setVersao((v) => v + 1);
    setAviso(mensagem);
  };

  // Cópia de segurança importada (lote 7): relê favoritos e
  // ordenação na hora, sem recarregar a tela na mão.
  useEffect(() => {
    const aoImportar = () => {
      setVersao((v) => v + 1);
      setSelecionados(new Set());
      setOrdenacao(
        parseFavoritosPrefs(
          armazenamentoFavoritosDoAparelho()?.getItem(
            FAVORITOS_PREFS_STORAGE_KEY,
          ) ?? null,
          { nivel: 'basico', ordenacao: 'recentes' },
        ).ordenacao,
      );
    };
    window.addEventListener(EVENTO_COPIA_IMPORTADA, aoImportar);
    return () =>
      window.removeEventListener(EVENTO_COPIA_IMPORTADA, aoImportar);
  }, []);

  const abrirItem = (item: MinhaBibliotecaItem) => {
    const fonte = fonteDoFavorito(item);
    if (fonte.fonte === 'leitura') {
      onAbrirLeitura(fonte.itemId);
      return;
    }
    onNavigateModule(item.destino.moduleId, item.destino.destino);
  };

  const remover = (alvos: MinhaBibliotecaItem[]) => {
    const storage = armazenamentoFavoritosDoAparelho();
    if (!storage) return;
    removerFavoritos(storage, alvos);
    setSelecionados(new Set());
    setConfirmandoRemocao(null);
    recarregar(
      alvos.length === 1
        ? 'Favorito removido. A organização ficou guardada na lixeira do Caderno.'
        : `${alvos.length} favoritos removidos. A organização ficou guardada na lixeira do Caderno.`,
    );
  };

  const abrirEditor = (item: MinhaBibliotecaItem) => {
    setEditandoId(item.id);
    setFormPasta(item.pasta);
    setFormEtiquetas(item.etiquetas.join(', '));
    setFormObservacao(item.observacao);
    setFormColecoes(
      organizacao.colecoes
        .filter((c) => item.colecoes.includes(c.nome))
        .map((c) => c.etiqueta),
    );
  };

  const salvarEditor = (item: MinhaBibliotecaItem) => {
    const storage = armazenamentoFavoritosDoAparelho();
    if (!storage) return;
    organizarFavorito(storage, item, {
      pasta: formPasta,
      etiquetas: formEtiquetas.split(','),
      observacao: formObservacao,
      colecoesEtiquetas: comColecoes
        ? formColecoes
        : organizacao.colecoes
            .filter((c) => item.colecoes.includes(c.nome))
            .map((c) => c.etiqueta),
    });
    setEditandoId(null);
    recarregar('Organização salva neste aparelho.');
  };

  const aplicarLote = (mudanca: {
    pasta?: string;
    etiqueta?: string;
    colecaoEtiqueta?: string;
  }) => {
    const storage = armazenamentoFavoritosDoAparelho();
    if (!storage || itensSelecionados.length === 0) return;
    organizarFavoritosEmLote(storage, itensSelecionados, mudanca);
    recarregar(
      `Organização aplicada a ${itensSelecionados.length} favorito(s) neste aparelho.`,
    );
  };

  const exportar = (formato: 'md' | 'json' | 'copiar') => {
    const alvos = itensSelecionados.length > 0 ? itensSelecionados : visiveis;
    if (alvos.length === 0) return;
    if (formato === 'json') {
      baixarArquivo(
        'favoritos-dalet.json',
        exportarFavoritosJSON(alvos),
        'application/json',
      );
      setAviso(`${alvos.length} favorito(s) exportado(s) em JSON.`);
    } else if (formato === 'md') {
      baixarArquivo(
        'favoritos-dalet.md',
        exportarFavoritosMarkdown(alvos),
        'text/markdown',
      );
      setAviso(`${alvos.length} favorito(s) exportado(s) em lista.`);
    } else {
      void navigator.clipboard
        ?.writeText(exportarFavoritosMarkdown(alvos))
        .then(() => setAviso('Lista de favoritos copiada.'))
        .catch(() => setAviso('Não foi possível copiar neste aparelho.'));
    }
  };

  const limparFiltros = () => {
    setTermo('');
    setCategoria('');
    setPastaFiltro('');
    setEtiquetaFiltro('');
    setColecaoFiltro('');
  };

  const renderItem = (item: MinhaBibliotecaItem) => {
    const cat = categoriaDoFavorito(item);
    const data = formatarData(item.criadoEm ?? item.atualizadoEm);
    const editando = editandoId === item.id;
    const confirmando = confirmandoRemocao === item.id;
    return (
      <li
        key={item.id}
        className="min-w-0 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-3"
      >
        <div className="flex min-w-0 items-start gap-3">
          {comOrganizacao ? (
            <input
              type="checkbox"
              checked={selecionados.has(item.id)}
              onChange={() =>
                setSelecionados((atual) => alternarSelecao(atual, item.id))
              }
              aria-label={`Selecionar ${item.titulo}`}
              className="mt-3 h-5 w-5 shrink-0 cursor-pointer"
            />
          ) : null}
          <img
            src={CAPA_CATEGORIA[cat]}
            alt=""
            loading="lazy"
            className="h-16 w-24 shrink-0 rounded-lg object-cover"
            style={{ objectPosition: '50% 30%' }}
          />
          <button
            type="button"
            onClick={() => abrirItem(item)}
            aria-label={`Abrir ${item.titulo}`}
            className="min-h-[48px] min-w-0 flex-1 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
          >
            <span className="block break-words font-dalet-display text-lg font-semibold leading-snug text-[var(--dalet-ink)]">
              {item.fixado ? 'Fixado · ' : ''}
              {item.titulo}
            </span>
            <span className="block break-words text-sm text-[var(--dalet-ink-muted)]">
              {rotuloCategoria(cat)}
              {item.referencia && item.referencia !== item.titulo
                ? ` · ${item.referencia}`
                : ''}
              {data ? ` · favoritado em ${data}` : ''}
            </span>
            {item.observacao ? (
              <span className="mt-1 block break-words text-sm text-[var(--dalet-ink)]">
                {item.observacao}
              </span>
            ) : null}
            {item.pasta || item.etiquetas.length > 0 || item.colecoes.length > 0 ? (
              <span className="mt-1 block break-words text-xs font-semibold text-[var(--dalet-ink-subtle)]">
                {[
                  item.pasta ? `Pasta: ${item.pasta}` : '',
                  ...item.etiquetas.map((t) => `#${t}`),
                  ...item.colecoes.map((c) => `Coleção: ${c}`),
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            ) : null}
          </button>
          <DaletIcon
            name="star"
            size={18}
            fill="currentColor"
            className="mt-3 shrink-0 text-[var(--dalet-gold-700)]"
          />
        </div>

        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" onClick={() => abrirItem(item)} className={classeBotao}>
            Abrir
          </button>
          {comOrganizacao ? (
            <button
              type="button"
              onClick={() => (editando ? setEditandoId(null) : abrirEditor(item))}
              aria-expanded={editando}
              className={classeBotao}
            >
              {editando ? 'Fechar organização' : 'Organizar'}
            </button>
          ) : null}
          {confirmando ? (
            <>
              <button
                type="button"
                onClick={() => remover([item])}
                className={`${classeBotao} border-[var(--dalet-gold-700)] font-bold`}
              >
                Confirmar remoção
              </button>
              <button
                type="button"
                onClick={() => setConfirmandoRemocao(null)}
                className={classeBotao}
              >
                Manter favorito
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmandoRemocao(item.id)}
              aria-label={`Remover ${item.titulo} dos favoritos`}
              className={classeBotao}
            >
              Remover
            </button>
          )}
        </div>
        {confirmando ? (
          <p className="mt-2 text-sm text-[var(--dalet-ink-muted)]">
            Remover tira da lista de favoritos. Pasta, etiquetas e observação
            ficam guardadas na lixeira do Caderno e voltam se favoritar de novo.
          </p>
        ) : null}

        {editando && comOrganizacao ? (
          <div className="mt-3 space-y-3 border-t border-[var(--dalet-border)] pt-3">
            <div>
              <label htmlFor={`pasta-${item.id}`} className="mb-1 block text-sm font-semibold text-[var(--dalet-ink)]">
                Pasta
              </label>
              <input
                id={`pasta-${item.id}`}
                value={formPasta}
                onChange={(e) => setFormPasta(e.target.value)}
                list="favoritos-pastas"
                placeholder="Ex.: Estudos de Romanos"
                className={classeCampo}
              />
            </div>
            <div>
              <label htmlFor={`etiquetas-${item.id}`} className="mb-1 block text-sm font-semibold text-[var(--dalet-ink)]">
                Etiquetas (separadas por vírgula)
              </label>
              <input
                id={`etiquetas-${item.id}`}
                value={formEtiquetas}
                onChange={(e) => setFormEtiquetas(e.target.value)}
                placeholder="Ex.: fé, promessas"
                className={classeCampo}
              />
            </div>
            <div>
              <label htmlFor={`observacao-${item.id}`} className="mb-1 block text-sm font-semibold text-[var(--dalet-ink)]">
                Observação
              </label>
              <textarea
                id={`observacao-${item.id}`}
                value={formObservacao}
                onChange={(e) => setFormObservacao(e.target.value)}
                rows={3}
                placeholder="Por que este favorito importa para você?"
                className={`${classeCampo} py-2`}
              />
            </div>
            {comColecoes && organizacao.colecoes.length > 0 ? (
              <fieldset>
                <legend className="mb-1 text-sm font-semibold text-[var(--dalet-ink)]">
                  Coleções temáticas
                </legend>
                <div className="flex flex-wrap gap-3">
                  {organizacao.colecoes.map((colecao) => (
                    <label
                      key={colecao.id}
                      className="flex min-h-[48px] cursor-pointer items-center gap-2 text-sm text-[var(--dalet-ink)]"
                    >
                      <input
                        type="checkbox"
                        checked={formColecoes.includes(colecao.etiqueta)}
                        onChange={() =>
                          setFormColecoes((atual) =>
                            atual.includes(colecao.etiqueta)
                              ? atual.filter((t) => t !== colecao.etiqueta)
                              : [...atual, colecao.etiqueta],
                          )
                        }
                        className="h-5 w-5 cursor-pointer"
                      />
                      {colecao.nome}
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => salvarEditor(item)} className={classeBotao}>
                Salvar organização
              </button>
              <button type="button" onClick={() => setEditandoId(null)} className={classeBotao}>
                Cancelar
              </button>
            </div>
          </div>
        ) : null}
      </li>
    );
  };

  return (
    <div className="dalet-mb-revista min-w-0 space-y-5">
      <p className="text-sm text-[var(--dalet-ink-muted)]">
        {itens.length === 0
          ? 'Nenhum favorito ainda neste aparelho.'
          : `${itens.length} ${itens.length === 1 ? 'favorito salvo' : 'favoritos salvos'} neste aparelho — ${CATEGORIAS_FAVORITOS.filter(
              (c) => contagemCategoria(c.id) > 0,
            )
              .map((c) => `${contagemCategoria(c.id)} em ${c.rotulo.toLowerCase()}`)
              .join(', ')}.`}{' '}
        Guardados só neste aparelho, sem conta e sem sincronização.
      </p>

      <SeletorNivelMinhaBiblioteca
        opcoes={NIVEIS_FAVORITOS}
        nivel={nivel}
        fonte={fonte}
        divergentes={divergentes}
        onMudarNivel={mudarNivel}
      />

      <CopiaSegurancaMinhaBiblioteca nivel={nivel} />

      {itens.length > 0 ? (
        <SumarioInterno
          className="-mt-2"
          acompanharRolagem={false}
          itens={[
            ...CATEGORIAS_FAVORITOS.filter(
              (c) => contagemCategoria(c.id) > 0,
            ).map((c) => ({
              id: `favoritos-grupo-${c.id}`,
              rotulo: c.rotulo,
              onSelecionar: () => irParaGrupoFavoritos(c.id),
            })),
            ...(comColecoes
              ? [{ id: 'favoritos-colecoes', rotulo: 'Coleções' }]
              : []),
          ]}
        />
      ) : null}

      {itens.length === 0 ? (
        <EmptyState
          title="Seus favoritos aparecem aqui"
          description="Toque na estrela de um versículo no Leitor, favorite uma leitura da Biblioteca, um comentário ou uma ferramenta. Tudo fica guardado só neste aparelho."
          iconName="star"
          actionLabel="Abrir o Leitor"
          onAction={() => onNavigateModule('leitura-biblica')}
        />
      ) : (
        <>
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="favoritos-busca" className="mb-1 block text-sm font-semibold text-[var(--dalet-ink)]">
                Buscar por referência ou conteúdo
              </label>
              <input
                id="favoritos-busca"
                type="search"
                value={termo}
                onChange={(e) => setTermo(e.target.value)}
                placeholder="Ex.: Romanos 8, fé, promessas"
                className={classeCampo}
              />
            </div>
            <div>
              <label htmlFor="favoritos-ordem" className="mb-1 block text-sm font-semibold text-[var(--dalet-ink)]">
                Ordenar por
              </label>
              <select
                id="favoritos-ordem"
                value={ordenacao}
                onChange={(e) =>
                  mudarOrdenacao(e.target.value as OrdenacaoFavoritos)
                }
                className={classeCampo}
              >
                {ORDENACOES_FAVORITOS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.rotulo}
                  </option>
                ))}
              </select>
            </div>
            {comOrganizacao && organizacao.pastas.length > 0 ? (
              <div>
                <label htmlFor="favoritos-pasta-filtro" className="mb-1 block text-sm font-semibold text-[var(--dalet-ink)]">
                  Pasta
                </label>
                <select
                  id="favoritos-pasta-filtro"
                  value={pastaFiltro}
                  onChange={(e) => setPastaFiltro(e.target.value)}
                  className={classeCampo}
                >
                  <option value="">Todas as pastas</option>
                  {organizacao.pastas.map((pasta) => (
                    <option key={pasta} value={pasta}>
                      {pasta}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
            {comOrganizacao && organizacao.etiquetas.length > 0 ? (
              <div>
                <label htmlFor="favoritos-etiqueta-filtro" className="mb-1 block text-sm font-semibold text-[var(--dalet-ink)]">
                  Etiqueta
                </label>
                <select
                  id="favoritos-etiqueta-filtro"
                  value={etiquetaFiltro}
                  onChange={(e) => setEtiquetaFiltro(e.target.value)}
                  className={classeCampo}
                >
                  <option value="">Todas as etiquetas</option>
                  {organizacao.etiquetas.map((etiqueta) => (
                    <option key={etiqueta} value={etiqueta}>
                      {etiqueta}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
            {comColecoes && organizacao.colecoes.length > 0 ? (
              <div>
                <label htmlFor="favoritos-colecao-filtro" className="mb-1 block text-sm font-semibold text-[var(--dalet-ink)]">
                  Coleção temática
                </label>
                <select
                  id="favoritos-colecao-filtro"
                  value={colecaoFiltro}
                  onChange={(e) => setColecaoFiltro(e.target.value)}
                  className={classeCampo}
                >
                  <option value="">Todas as coleções</option>
                  {organizacao.colecoes.map((colecao) => (
                    <option key={colecao.id} value={colecao.nome}>
                      {colecao.nome}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
          </div>
          <datalist id="favoritos-pastas">
            {organizacao.pastas.map((pasta) => (
              <option key={pasta} value={pasta} />
            ))}
          </datalist>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoria">
            <button
              type="button"
              onClick={() => setCategoria('')}
              aria-pressed={categoria === ''}
              className={`${classeBotao} ${categoria === '' ? 'bg-[var(--dalet-olive-900)] font-bold text-[var(--dalet-ivory)]' : ''}`}
            >
              Todos ({itens.length})
            </button>
            {CATEGORIAS_FAVORITOS.filter((c) => contagemCategoria(c.id) > 0).map(
              (c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategoria(c.id)}
                  aria-pressed={categoria === c.id}
                  className={`${classeBotao} ${categoria === c.id ? 'bg-[var(--dalet-olive-900)] font-bold text-[var(--dalet-ivory)]' : ''}`}
                >
                  {c.rotulo} ({contagemCategoria(c.id)})
                </button>
              ),
            )}
          </div>

          {comColecoes ? (
            <section
              id="favoritos-colecoes"
              aria-label="Coleções temáticas"
              className="min-w-0 space-y-3 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-3"
            >
              <h3 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
                Coleções temáticas
              </h3>
              <div className="flex min-w-0 flex-wrap items-end gap-2">
                <div className="min-w-0 flex-1 basis-56">
                  <label htmlFor="favoritos-nova-colecao" className="mb-1 block text-sm font-semibold text-[var(--dalet-ink)]">
                    Nova coleção
                  </label>
                  <input
                    id="favoritos-nova-colecao"
                    value={novaColecao}
                    onChange={(e) => setNovaColecao(e.target.value)}
                    placeholder="Ex.: Sermão da fé"
                    className={classeCampo}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const storage = armazenamentoFavoritosDoAparelho();
                    if (!storage || !novaColecao.trim()) return;
                    const criada = criarColecaoTematica(storage, novaColecao);
                    setNovaColecao('');
                    recarregar(
                      criada
                        ? `Coleção “${criada.nome}” pronta. Ligue favoritos a ela em Organizar ou pela seleção.`
                        : 'Não foi possível criar a coleção neste aparelho.',
                    );
                  }}
                  className={classeBotao}
                >
                  Criar coleção
                </button>
              </div>
              {organizacao.colecoes.length === 0 ? (
                <p className="text-sm text-[var(--dalet-ink-muted)]">
                  Nenhuma coleção ainda. Crie uma para reunir favoritos de um
                  tema, aula ou sermão.
                </p>
              ) : (
                <ul className="space-y-2">
                  {organizacao.colecoes.map((colecao) => {
                    const total = itens.filter((item) =>
                      item.colecoes.includes(colecao.nome),
                    ).length;
                    const confirmando = confirmandoExcluirColecao === colecao.id;
                    return (
                      <li
                        key={colecao.id}
                        className="flex min-w-0 flex-wrap items-center gap-2"
                      >
                        <span className="min-w-0 flex-1 break-words font-semibold text-[var(--dalet-ink)]">
                          {colecao.nome}{' '}
                          <span className="text-sm font-normal text-[var(--dalet-ink-muted)]">
                            ({total} {total === 1 ? 'favorito' : 'favoritos'})
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setColecaoFiltro(colecao.nome)}
                          className={classeBotao}
                        >
                          Ver coleção
                        </button>
                        {confirmando ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                const storage = armazenamentoFavoritosDoAparelho();
                                if (!storage) return;
                                excluirColecaoTematica(storage, colecao);
                                setConfirmandoExcluirColecao(null);
                                if (colecaoFiltro === colecao.nome) {
                                  setColecaoFiltro('');
                                }
                                recarregar(
                                  `Coleção “${colecao.nome}” excluída. Os favoritos continuam guardados.`,
                                );
                              }}
                              className={`${classeBotao} font-bold`}
                            >
                              Confirmar exclusão
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmandoExcluirColecao(null)}
                              className={classeBotao}
                            >
                              Manter coleção
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmandoExcluirColecao(colecao.id)}
                            aria-label={`Excluir coleção ${colecao.nome}`}
                            className={classeBotao}
                          >
                            Excluir coleção
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className="flex flex-wrap gap-2 border-t border-[var(--dalet-border)] pt-3">
                <button type="button" onClick={() => exportar('md')} className={classeBotao}>
                  Baixar lista (.md)
                </button>
                <button type="button" onClick={() => exportar('json')} className={classeBotao}>
                  Baixar dados (.json)
                </button>
                <button type="button" onClick={() => exportar('copiar')} className={classeBotao}>
                  Copiar lista
                </button>
                <span className="self-center text-xs text-[var(--dalet-ink-subtle)]">
                  Exporta {itensSelecionados.length > 0 ? 'os selecionados' : 'os favoritos visíveis no filtro'}.
                </span>
              </div>
            </section>
          ) : null}

          {comOrganizacao ? (
            <div className="flex min-w-0 flex-wrap items-center gap-3">
              <label className="flex min-h-[48px] cursor-pointer items-center gap-2 text-sm font-semibold text-[var(--dalet-ink)]">
                <input
                  type="checkbox"
                  checked={
                    visiveis.length > 0 &&
                    visiveis.every((item) => selecionados.has(item.id))
                  }
                  onChange={() =>
                    setSelecionados((atual) =>
                      alternarSelecaoVisiveis(atual, visiveis),
                    )
                  }
                  className="h-5 w-5 cursor-pointer"
                />
                Selecionar visíveis
              </label>
              <span className="text-sm text-[var(--dalet-ink-muted)]">
                {itensSelecionados.length} selecionado(s) · {visiveis.length}{' '}
                visível(is)
              </span>
              {itensSelecionados.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setSelecionados(new Set())}
                  className={classeBotao}
                >
                  Limpar seleção
                </button>
              ) : null}
            </div>
          ) : null}

          {comOrganizacao && itensSelecionados.length > 0 ? (
            <section
              aria-label="Ações para os favoritos selecionados"
              className="min-w-0 space-y-3 rounded-lg border border-[var(--dalet-gold-700)] bg-[var(--dalet-surface)] px-4 py-3"
            >
              <p className="font-semibold text-[var(--dalet-ink)]">
                {itensSelecionados.length} favorito(s) selecionado(s)
              </p>
              <div className="flex min-w-0 flex-wrap items-end gap-2">
                <div className="min-w-0 flex-1 basis-48">
                  <label htmlFor="favoritos-lote-pasta" className="mb-1 block text-sm font-semibold text-[var(--dalet-ink)]">
                    Mover para a pasta
                  </label>
                  <input
                    id="favoritos-lote-pasta"
                    value={lotePasta}
                    onChange={(e) => setLotePasta(e.target.value)}
                    list="favoritos-pastas"
                    className={classeCampo}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => aplicarLote({ pasta: lotePasta })}
                  className={classeBotao}
                >
                  Aplicar pasta
                </button>
              </div>
              <div className="flex min-w-0 flex-wrap items-end gap-2">
                <div className="min-w-0 flex-1 basis-48">
                  <label htmlFor="favoritos-lote-etiqueta" className="mb-1 block text-sm font-semibold text-[var(--dalet-ink)]">
                    Acrescentar etiqueta
                  </label>
                  <input
                    id="favoritos-lote-etiqueta"
                    value={loteEtiqueta}
                    onChange={(e) => setLoteEtiqueta(e.target.value)}
                    className={classeCampo}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (loteEtiqueta.trim()) {
                      aplicarLote({ etiqueta: loteEtiqueta });
                      setLoteEtiqueta('');
                    }
                  }}
                  className={classeBotao}
                >
                  Aplicar etiqueta
                </button>
              </div>
              {comColecoes && organizacao.colecoes.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {organizacao.colecoes.map((colecao) => (
                    <button
                      key={colecao.id}
                      type="button"
                      onClick={() =>
                        aplicarLote({ colecaoEtiqueta: colecao.etiqueta })
                      }
                      className={classeBotao}
                    >
                      Adicionar à coleção {colecao.nome}
                    </button>
                  ))}
                </div>
              ) : null}
              {confirmandoRemocao === 'lote' ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm text-[var(--dalet-ink)]">
                    Remover os {itensSelecionados.length} selecionados? A
                    organização fica na lixeira do Caderno.
                  </span>
                  <button
                    type="button"
                    onClick={() => remover(itensSelecionados)}
                    className={`${classeBotao} font-bold`}
                  >
                    Confirmar remoção
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmandoRemocao(null)}
                    className={classeBotao}
                  >
                    Manter favoritos
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmandoRemocao('lote')}
                  className={classeBotao}
                >
                  Remover selecionados
                </button>
              )}
            </section>
          ) : null}

          {visiveis.length === 0 ? (
            <EmptyState
              title="Nenhum favorito neste filtro"
              description="A busca ou o filtro não achou favorito. Limpe para ver todos os favoritos guardados neste aparelho."
              iconName="search"
              actionLabel="Limpar busca e filtros"
              onAction={limparFiltros}
            />
          ) : ordenacao === 'categoria' ? (
            CATEGORIAS_FAVORITOS.map((c) => {
              const doGrupo = visiveis.filter(
                (item) => categoriaDoFavorito(item) === c.id,
              );
              if (doGrupo.length === 0) return null;
              return (
                <section key={c.id} id={`favoritos-grupo-${c.id}`} aria-label={`${c.rotulo} favoritos`} className="dalet-sumario-secao space-y-3">
                  <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
                    {c.rotulo} ({doGrupo.length})
                  </h3>
                  <ul className="space-y-3">{doGrupo.map(renderItem)}</ul>
                </section>
              );
            })
          ) : (
            <ul className="space-y-3">{visiveis.map(renderItem)}</ul>
          )}
        </>
      )}

      <p aria-live="polite" className="min-h-[24px] text-sm font-semibold text-[var(--dalet-ink)]">
        {aviso}
      </p>
    </div>
  );
}
