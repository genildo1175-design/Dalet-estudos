import { useEffect, useState } from 'react';
import { ehDonoDoDalet } from '../adm/donoGate';
import { itemMenuVisivel, useModulosGate } from '../adm/modulosGate';
import {
  DALET_NAVIGATION_CATEGORIES,
  type DaletNavCategory,
  type DaletNavToolItem,
} from '../navigation/navigationMenuData';
import { categoriasMenuDoModo, useModoApp } from '../core/modoApp';
import type { DaletDestino } from '../core/destinos';
import { DALET_MODULES } from '../core/modulesRegistry';
import type { DaletModuleId } from '../types/navigation';
import { ModoAppButton } from './ModoAppButton';
import { DaletSymbol } from '../ui/DaletSymbol';
import { DaletIcon } from '../ui/DaletIcons';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import bibliaAmanhecer from '../../assets/images/inicio-biblia-amanhecer-v3-leve.webp';

interface DaletNavigationMenuProps {
  activeModuleId: DaletModuleId;
  activeNavItemId: string | null;
  /** Destino tipado aberto dentro do módulo (ex.: aba da Biblioteca). */
  activeDestino?: DaletDestino | null;
  onSelectHome: () => void;
  onSelectNavItem: (item: DaletNavToolItem) => void;
  onSelectSystemModule: (moduleId: DaletModuleId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  /**
   * Na versão web do Leitor, o menu lateral é o do próprio Leitor
   * (livros/capítulos ao lado do texto); o menu global some só no
   * desktop dessa tela. No celular nada muda (bottom sheet).
   */
  desktopHidden?: boolean;
}

/**
 * Menu de navegação independente e recolhível do DALET ESTUDOS.
 * Organiza as ferramentas em categorias acadêmicas com recolhimento
 * individual por seção, modo compacto em desktop e gaveta responsiva em tablet/celular.
 *
 * Duas caras desde o lote 2 do Modo Simples: as categorias leem a
 * declaração `modos` de cada módulo (core/modoApp.ts) — no simples o
 * menu fica curto (Bíblia, Descobrir/Assistente, Biblioteca com as
 * seis páginas e Suas notas) com o botão "Modo Estudo" bem visível;
 * no estudo é o
 * menu completo de sempre, com a volta ao simples. Atlas segue só
 * no Estudo neste lote, decisão de Genildo pode mudar depois.
 *
 * Casca única (20 dez 2026 às 16:18, pedido de Genildo): a lateral
 * verde-oliva da tela inicial — degradê vivo, letra Dalet 44/22px,
 * fontes 13/12,5px, ícones dourados, Bíblia no rodapé — vale em
 * TODAS as páginas, aberta, recolhida e na folha do celular. Só
 * visual: categorias, destinos, modo, recolhimento salvo e o
 * miolo de cada página ficam exatamente como estavam. A única
 * diferença por página é não duplicar a troca Simples × Estudo
 * na inicial, onde ela já mora no centro da tela.
 */
export function DaletNavigationMenu({
  activeModuleId,
  activeNavItemId,
  activeDestino = null,
  onSelectHome,
  onSelectNavItem,
  onSelectSystemModule,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  desktopHidden = false,
}: DaletNavigationMenuProps) {
  const { modo } = useModoApp();
  // ADM só para o dono: o item nasce escondido e só entra depois
  // que o servidor confirma a conta. Sem sessão, nem pergunta.
  const [ehDono, setEhDono] = useState(false);
  // Reconferir a cada abertura do menu do celular: quem entrou na
  // conta (ou teve a sessão renovada) depois da primeira tela vê o
  // ADM sem precisar fechar e reabrir o aplicativo. Com a resposta
  // guardada, reconferir não chama o servidor de novo.
  useEffect(() => {
    let vivo = true;
    // Abrir o menu também confere se há versão nova: cópia
    // antiga presa sem aviso foi o defeito de 1 jan 2027. O
    // pedido vai por evento para não acoplar o menu ao
    // instalável (quem escuta é AvisosInstalavel).
    if (mobileOpen) {
      window.dispatchEvent(new Event('dalet-conferir-versao'));
    }
    void ehDonoDoDalet().then((dono) => {
      if (vivo) setEhDono(dono);
    });
    return () => {
      vivo = false;
    };
  }, [mobileOpen]);
  // Módulo desligado no ADM some do menu para quem não é dono;
  // dono confirmado continua vendo tudo. Falha ao ler a lista
  // pública não esconde nada (lista vazia no portão).
  const { desligados } = useModulosGate();
  const categorias = categoriasMenuDoModo(
    DALET_NAVIGATION_CATEGORIES,
    DALET_MODULES,
    modo,
  )
    .filter(
      (categoria) =>
        ehDono ||
        !categoria.items.some(
          (item) =>
            DALET_MODULES.find((modulo) => modulo.id === item.targetModuleId)
              ?.somenteDono,
        ),
    )
    .map((categoria) => ({
      ...categoria,
      items: categoria.items.filter((item) =>
        itemMenuVisivel(item.targetModuleId, desligados, ehDono),
      ),
    }))
    .filter((categoria) => categoria.items.length > 0);
  // Regra de Genildo (25 dez 2026 às 00:13): ao abrir/reiniciar,
  // só os menus principais aparecem; nenhum submenu nasce aberto.
  // Abrir é só pelo clique e vale na sessão — não persiste, para a
  // próxima abertura voltar fechada como ele determinou.
  const [expandedCategories, setExpandedCategories] = useState<
    Record<string, boolean>
  >({});

  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  };

  const handleCategoryRailClick = (category: DaletNavCategory) => {
    if (collapsed) {
      onToggleCollapse();
    }
    setExpandedCategories((prev) => ({
      ...prev,
      [category.id]: true,
    }));
  };

  const handleToolClick = (item: DaletNavToolItem) => {
    onSelectNavItem(item);
    onCloseMobile();
  };

  const handleHomeClick = () => {
    onSelectHome();
    onCloseMobile();
  };

  const handleUtilityClick = (moduleId: DaletModuleId) => {
    onSelectSystemModule(moduleId);
    onCloseMobile();
  };

  const isHomeActive = activeModuleId === 'inicio' && !activeNavItemId;

  // Rótulos e ícones da lateral seguem a imagem aprovada da
  // inicial (19 dez 2026 às 23:46) em todas as páginas: "Ler a
  // Bíblia" e א no Centro de Estudos. Só o desenho/rótulo; o
  // destino é o mesmo.
  const rotuloItem = (item: DaletNavToolItem) =>
    item.id === 'nav-leitor-biblico' ? 'Ler a Bíblia' : item.label;

  // Menu principal direto: categoria de um item só abre direto, sem
  // submenu repetindo o destino (Centro, Bíblia, Devocional, Conta,
  // Central de Oração e Telão). Defeito de 1 jan 2027: "Devocional"
  // só expandia para "Devocional do dia" e a tela ficava onde estava
  // (Biblioteca no print), porque o rótulo do item difere do título.
  const itemDireto = (category: DaletNavCategory) =>
    category.items.length === 1 ? category.items[0] : null;

  // Item ativo: pelo item tocado ou pelo destino tipado aberto
  // (aba da Biblioteca vinda da barra horizontal, busca ou última
  // tela). Módulo com vários itens nunca acende todos de uma vez;
  // sem destino conhecido, só acende módulo de item único.
  const itemAtivo = (item: DaletNavToolItem) => {
    if (activeModuleId === 'inicio') return false;
    if (activeNavItemId) return activeNavItemId === item.id;
    if (item.targetModuleId !== activeModuleId) return false;
    if (activeDestino?.tipo === 'item-biblioteca') {
      return item.targetDestino?.tipo === 'leitura';
    }
    if (activeDestino && item.targetDestino) {
      return item.targetDestino.tipo === activeDestino.tipo;
    }
    const doModulo = categorias.flatMap((categoria) =>
      categoria.items.filter(
        (candidato) => candidato.targetModuleId === activeModuleId,
      ),
    );
    return doModulo.length === 1;
  };

  const renderNavigationBody = (isCompact: boolean) => (
    <nav
      aria-label="Menu de navegação DALET ESTUDOS"
      className={`flex-1 overflow-y-auto ${isCompact ? 'px-2' : 'px-3'} py-2.5 space-y-1`}
    >
      {/* Acesso principal à página inicial */}
      <div>
        <button
          type="button"
          onClick={handleHomeClick}
          aria-current={isHomeActive ? 'page' : undefined}
          title={isCompact ? 'Início' : undefined}
          className={`w-full flex items-center gap-3 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C476] min-h-[44px] rounded-full px-3.5 py-2 text-[13px] ${isCompact ? 'justify-center px-2' : ''} ${
            isHomeActive
              ? 'bg-[linear-gradient(90deg,#7DB83E,#57A639_55%,#458A2B)] text-white font-semibold shadow-[0_6px_18px_rgba(0,0,0,0.28)]'
              : 'text-white/92 hover:bg-white/10 hover:text-white'
          }`}
        >
          <DaletIcon
            name="home"
            size={19}
            className="text-white"
          />
          {!isCompact && <span className="truncate whitespace-nowrap">Página Inicial</span>}
        </button>
      </div>

      {/* Troca Simples × Modo Estudo: na inicial ela já mora no
          centro da tela, então a lateral não duplica; nas demais
          páginas ela segue aqui, sobre o verde, como sempre. */}
      {activeModuleId !== 'inicio' && (
        <>
          <div>
            <ModoAppButton
              variante="menu"
              compacto={isCompact}
              sobreVerde
              onDepoisTrocar={onCloseMobile}
            />
          </div>
          <div className="h-px bg-white/15" aria-hidden="true" />
        </>
      )}

      {/* Categorias do modo atual, organizadas e recolhíveis */}
      {isCompact ? (
        <div className="space-y-1.5">
          {categorias.map((category) => {
            const hasActiveChild = category.items.some(itemAtivo);
            const direto = itemDireto(category);

            return (
              <button
                key={category.id}
                type="button"
                onClick={() =>
                  direto ? handleToolClick(direto) : handleCategoryRailClick(category)
                }
                title={category.title}
                aria-label={direto ? category.title : `Expandir categoria ${category.title}`}
                aria-current={direto && hasActiveChild ? 'page' : undefined}
                className={`w-full min-h-[44px] flex items-center justify-center px-2 py-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C476] rounded-full ${
                  hasActiveChild
                    ? 'bg-white/16 border border-[#E8C476]/70 text-white'
                    : 'text-[#E8C476] hover:bg-white/12 hover:text-white'
                }`}
              >
                <DaletIcon name={category.iconName} size={20} />
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-0.5">
          {categorias.map((category) => {
            const isExpanded = !!expandedCategories[category.id];
            const hasActiveChild = category.items.some(itemAtivo);
            const direto = itemDireto(category);

            if (direto) {
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleToolClick(direto)}
                  aria-current={hasActiveChild ? 'page' : undefined}
                  className={`w-full flex items-center gap-2.5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C476] min-h-[42px] rounded-full px-3 py-1.5 ${
                    hasActiveChild
                      ? 'bg-[linear-gradient(90deg,#699A30,#4F7F29_55%,#3E6B25)] text-white font-semibold'
                      : 'text-white hover:bg-white/8'
                  }`}
                >
                  <span className="flex shrink-0 items-center justify-center h-6 w-6 text-[#E8C476]">
                    {category.id === 'cat-centro-estudos' ? (
                      <span aria-hidden="true" className="font-dalet-display text-[1.1rem] font-semibold leading-none">א</span>
                    ) : (
                      <DaletIcon name={category.iconName} size={18} />
                    )}
                  </span>
                  <span className="truncate whitespace-nowrap text-[13px] font-semibold tracking-normal">
                    {category.id === 'cat-biblia'
                      ? rotuloItem(direto)
                      : category.title}
                  </span>
                </button>
              );
            }

            return (
              <section
                key={category.id}
                aria-labelledby={`${category.id}-trigger`}
                className="space-y-1"
              >
                <button
                  id={`${category.id}-trigger`}
                  type="button"
                  onClick={() => toggleCategory(category.id)}
                  aria-expanded={isExpanded}
                  aria-controls={`${category.id}-panel`}
                  className={`w-full flex items-center justify-between gap-2 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C476] min-h-[42px] rounded-full px-3 py-1.5 ${
                    hasActiveChild
                      ? 'bg-white/12 text-white'
                      : 'text-white hover:bg-white/8'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="flex shrink-0 items-center justify-center h-6 w-6 text-[#E8C476]">
                      {category.id === 'cat-centro-estudos' ? (
                        <span aria-hidden="true" className="font-dalet-display text-[1.1rem] font-semibold leading-none">א</span>
                      ) : (
                        <DaletIcon name={category.iconName} size={18} />
                      )}
                    </span>
                    <span className="truncate whitespace-nowrap text-[13px] font-semibold tracking-normal">
                      {category.title}
                    </span>
                  </span>

                  <span className="flex items-center gap-1.5 shrink-0">
                    <DaletIcon
                      name={isExpanded ? 'chevron-down' : 'chevron-right'}
                      size={14}
                      className="text-white/70"
                    />
                  </span>
                </button>

                {isExpanded && (
                  <div
                    id={`${category.id}-panel`}
                    className="space-y-0.5 pb-1"
                  >
                    {category.items.map((item) => {
                      const isItemActive = itemAtivo(item);

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleToolClick(item)}
                          aria-current={isItemActive ? 'page' : undefined}
                          className={`w-full flex items-center gap-2.5 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C476] min-h-[40px] rounded-full px-3 py-1.5 text-[12.5px] ${
                            isItemActive
                              ? 'bg-[linear-gradient(90deg,#699A30,#4F7F29_55%,#3E6B25)] text-white font-semibold'
                              : 'text-white/88 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          <DaletIcon
                            name={item.iconName}
                            size={16}
                            className={isItemActive ? 'text-white' : 'text-[#E8C476]'}
                          />
                          <span className="flex-1 leading-snug">
                            {rotuloItem(item)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Rodapé discreto para utilitários; "Todas as ferramentas" é
          módulo só-estudo e some no simples junto do avançado. */}
      {modo === 'estudo' &&
        itemMenuVisivel('biblioteca-modulos', desligados, ehDono) && (
      <div className="pt-3 space-y-1">
        {!isCompact && (
          <p className="px-2.5 pb-1 text-[11px] font-medium tracking-[0.05em] text-white/60">
            Mais
          </p>
        )}


        <button
          type="button"
          onClick={() => handleUtilityClick('biblioteca-modulos')}
          aria-current={activeModuleId === 'biblioteca-modulos' && !activeNavItemId ? 'page' : undefined}
          title={isCompact ? 'Todas as ferramentas' : undefined}
          className={`w-full min-h-[44px] flex items-center gap-2.5 rounded-full px-2.5 py-1.5 text-[12.5px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C476] ${
            isCompact ? 'justify-center px-2' : ''
          } ${
            activeModuleId === 'biblioteca-modulos' && !activeNavItemId
              ? 'bg-[linear-gradient(90deg,#7DB83E,#57A639_55%,#458A2B)] text-white font-semibold'
              : 'text-white/88 hover:bg-white/10 hover:text-white'
          }`}
        >
          <DaletIcon
            name="layers"
            size={18}
            className={
              activeModuleId === 'biblioteca-modulos' && !activeNavItemId
                ? 'text-white'
                : 'text-[#E8C476]'
            }
          />
          {!isCompact && <span className="truncate whitespace-nowrap">Todas as ferramentas</span>}
        </button>
      </div>
      )}
    </nav>
  );


  /* Cartão da Bíblia no rodapé da lateral, como na referência de
     Gênesis 1 (19 dez 2026 às 23:23): Bíblia aberta ao amanhecer,
     imagem viva, bordas arredondadas e a frase sobre véu leve.
     Recolhida, a lateral mostra só símbolo e ícones, sem cartão. */
  const cartaoBiblia = (
    <div className="dalet-casca-biblia relative h-[112px] shrink-0 shadow-[0_10px_28px_rgba(0,0,0,0.35)]">
      <img
        src={bibliaAmanhecer}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-[center_78%]"
      />
      <span
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: 'linear-gradient(180deg, rgba(8,28,10,0.68) 0%, rgba(8,28,10,0.34) 52%, rgba(8,28,10,0) 78%)' }}
      />
      <p className="font-dalet-display absolute inset-x-3 top-2.5 text-center text-[1rem] font-semibold leading-snug text-white [text-shadow:0_1px_12px_rgba(6,24,8,0.95),0_0_28px_rgba(6,24,8,0.65)]">
        Conheça a Palavra de Deus em profundidade
      </p>
    </div>
  );

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        aria-label="Menu lateral de navegação"
        className={
          desktopHidden
            ? 'hidden'
            : `hidden lg:flex flex-col shrink-0 border-r transition-[width] duration-200 dalet-casca-lateral dalet-casca-lateral-global relative border-[#0E240B] text-white ${collapsed ? 'w-[64px]' : 'w-[224px]'}`
        }
      >
        <div
          className={`shrink-0 flex items-center px-4 ${
            collapsed
              ? 'h-[72px] justify-center border-b border-white/15'
              : 'flex-col justify-center gap-0.5 py-3 text-center'
          }`}
        >
          {collapsed ? (
            <DaletSymbol size="lg" tone="ivory" framed={false} width={22} height={22} aria-hidden="true" />
          ) : (
            <>
              <DaletSymbol size="xl" tone="ivory" framed={false} width={44} height={44} aria-hidden="true" />
              <span className="font-dalet-display text-[1.9rem] leading-none font-semibold text-white">Dalet</span>
              <span className="mt-0.5 text-[0.72rem] font-bold tracking-[0.34em] text-[#E8C476]">ESTUDOS</span>
            </>
          )}
        </div>

        {renderNavigationBody(collapsed)}

        <div className="shrink-0 p-3">
          {collapsed ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expandir menu de navegação"
              title="Expandir menu"
              className="w-full min-h-[44px] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C476] rounded-full text-white hover:bg-white/12"
            >
              <DaletIcon name="chevron-right" size={20} />
            </button>
          ) : (
            <>
              <div className="flex items-center justify-between border-t border-white/18 px-1.5 py-2.5 text-[11.5px] text-white/85">
                <span>Navegação independente</span>
                <DaletIcon name="chevron-down" size={15} className="text-white/70" />
              </div>
              {cartaoBiblia}
            </>
          )}
        </div>
      </aside>

      {/* Celular/tablet: menu sobe de baixo para cima, nunca de lado */}
      <DaletBottomSheet
        isOpen={mobileOpen}
        onClose={onCloseMobile}
        title="Menu"
        subtitle={
          modo === 'simples'
            ? 'Leitura, biblioteca e anotações'
            : 'Todas as ferramentas do Dalet Estudos'
        }
        ariaLabel="Menu de navegação"
        size="md"
        defaultExpanded
        contentClassName="p-0"
      >
        <div className="flex flex-col dalet-casca-lateral dalet-casca-lateral-global text-white">
          {renderNavigationBody(false)}
          <div className="shrink-0 px-3 pb-3">
            <div className="flex items-center justify-between border-t border-white/18 px-1.5 py-2.5 text-[11.5px] text-white/85">
              <span>Navegação independente</span>
              <DaletIcon name="chevron-down" size={15} className="text-white/70" />
            </div>
            {cartaoBiblia}
          </div>
          <div className="shrink-0 border-t px-5 py-3 text-xs border-white/15 text-white/65">
            DALET ESTUDOS · Estudos Bíblicos
          </div>
        </div>
      </DaletBottomSheet>
    </>
  );
}
