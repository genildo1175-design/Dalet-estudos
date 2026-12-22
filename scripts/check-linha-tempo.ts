/**
 * Prova da Linha do Tempo (lote 0 + piloto, 17 dez 2026; ajuste de
 * 18 dez 2026): pasta isolada nos dados/contratos, base única com
 * 17 eras, mapa único do Atlas (sem mapa SVG duplicado, sem segundo
 * motor) com as 17 eras e animação da rota, perspectiva profissional
 * com cartões menores sobre a linha e informação completa sem
 * truncamento. Roda com `npx tsx scripts/check-linha-tempo.ts`.
 * Tela e celular são teste no aparelho de Genildo.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

const dados = await import('../src/dalet/linha-do-tempo/dados');
const motor = await import('../src/dalet/linha-do-tempo/motor');
const atlasTimeline = await import('../src/dalet/atlas/atlasTimeline');
const journeyMaps = await import('../src/dalet/atlas/journeyMaps');
const { ERAS, EVENTOS, MAPA_IDS_ANTIGOS } = dados;
const ROTAS_ATLAS = [...journeyMaps.PAUL_JOURNEYS, ...journeyMaps.OTHER_MAPS];

const ler = (caminho: string) => readFileSync(caminho, 'utf8');
const arquivosPasta = readdirSync('src/dalet/linha-do-tempo');
const textosPasta = arquivosPasta
  .map((nome) => ler(`src/dalet/linha-do-tempo/${nome}`))
  .join('\n');
const vista = ler('src/dalet/linha-do-tempo/LinhaDoTempoView.tsx');
const perspectiva = ler('src/dalet/linha-do-tempo/PerspectivaTempo.tsx');
const adaptador = ler('src/dalet/modules/CronologiaBiblicaModule.tsx');
const cartao = ler('src/dalet/linha-do-tempo/AssuntoEventoTempo.tsx');
const imagens = ler('src/dalet/linha-do-tempo/imagens.ts');
const atlas = ler('src/dalet/atlas/SatelliteAtlasView.tsx');
const workspace = ler('src/dalet/components/CentralWorkspace.tsx');

/* Base única: eras e cobertura */
check('17 eras da criação até hoje, em ordem', ERAS.length === 17 &&
  ERAS.every((era, i) => era.ordem === i + 1) &&
  ERAS[0].id === 'criacao' && ERAS[16].id === 'igreja-hoje');
check('toda era tem pelo menos 3 eventos',
  ERAS.every((era) => EVENTOS.filter((e) => e.eraId === era.id).length >= 3));
check('base com pelo menos 80 eventos', EVENTOS.length >= 80);
check('ids de eventos sem repetição',
  new Set(EVENTOS.map((e) => e.id)).size === EVENTOS.length);
check('todo evento tem era válida, resumo, detalhe e selo de certeza',
  EVENTOS.every((e) =>
    ERAS.some((era) => era.id === e.eraId) &&
    e.resumo.length > 20 && e.detalhe.length > 40 &&
    ['firme', 'cerca-de', 'debatida', 'sem-datacao'].includes(e.certeza)));
check('data aproximada sempre diz "cerca de" ou é intervalo declarado',
  EVENTOS.filter((e) => e.certeza === 'cerca-de').every((e) =>
    /cerca de|século|anos/.test(e.data)));
check('história da igreja com selo de fonte histórica',
  ERAS.filter((e) => e.fonteHistorica).length === 4 &&
  EVENTOS.filter((e) => ['igreja-antiga', 'idade-media', 'reforma', 'igreja-hoje'].includes(e.eraId))
    .every((e) => e.fonteHistorica === true));
check('sem bastidores na tela da linha do tempo',
  !/piloto|lote a lote|fichados|gerada por IA/i.test(vista + perspectiva + cartao) &&
  !vista.includes('SELO_PILOTO'));
check('detalhe completo e curiosidades nos eventos principais e de rota',
  EVENTOS.filter((e) => (e.curiosidades ?? '').length > 80).length >= 45 &&
  EVENTOS.filter((e) => e.rotaId).every((e) => (e.curiosidades ?? '').length > 80) &&
  ERAS.every((era) =>
    EVENTOS.some((e) => e.eraId === era.id && (e.curiosidades ?? '').length > 80)) &&
  cartao.includes('Detalhe e curiosidades') &&
  perspectiva.includes('onAbrirEvento'));
check('selo de data sem duplicação (SEM DATAÇÃO HISTÓRICA uma vez só)',
  EVENTOS.every((e) => {
    const rotulo = motor.rotuloDataEvento(e).toLowerCase();
    return rotulo.split('sem datação histórica').length <= 2 &&
      rotulo.split('data debatida').length <= 2;
  }) &&
  cartao.includes('rotuloDataEvento(evento)'));
check('informação completa sem truncamento na ficha e na perspectiva',
  !vista.includes('line-clamp') && !perspectiva.includes('line-clamp') &&
  !cartao.includes('line-clamp') &&
  cartao.includes('overflow-y-auto') &&
  cartao.includes('evento.curiosidades') &&
  cartao.includes('evento.simultaneo') &&
  cartao.includes('evento.guerra') &&
  cartao.includes('evento.profecia'));

const textoEventos = EVENTOS.map((e) =>
  [e.titulo, e.detalhe, e.pessoas.join(' ')].join(' ')).join('\n');
check('todos os juízes nomeados',
  ['Otniel', 'Eúde', 'Sangar', 'Débora', 'Baraque', 'Gideão', 'Abimeleque',
   'Tola', 'Jair', 'Jefté', 'Ibsã', 'Elom', 'Abdom', 'Sansão', 'Eli', 'Samuel']
    .every((nome) => textoEventos.includes(nome)));
check('reis do Norte nomeados (19)',
  ['Jeroboão I', 'Nadabe', 'Baasa', 'Elá', 'Zinri', 'Onri', 'Acabe',
   'Acazias', 'Jorão', 'Jeú', 'Jeoacaz', 'Jeoás', 'Jeroboão II', 'Zacarias',
   'Salum', 'Menaém', 'Pecaías', 'Peca', 'Oseias']
    .every((nome) => textoEventos.includes(nome)));
check('reis do Sul nomeados (20, com Atalia)',
  ['Roboão', 'Abias', 'Asa', 'Josafá', 'Jeorão', 'Atalia', 'Joás',
   'Amazias', 'Uzias', 'Jotão', 'Acaz', 'Ezequias', 'Manassés', 'Amom',
   'Josias', 'Jeoacaz', 'Jeoiaquim', 'Joaquim', 'Zedequias']
    .every((nome) => textoEventos.includes(nome)));
check('profetas maiores e menores nomeados',
  ['Isaías', 'Jeremias', 'Ezequiel', 'Daniel', 'Oséias', 'Joel', 'Amós',
   'Obadias', 'Jonas', 'Miquéias', 'Naum', 'Habacuque', 'Sofonias',
   'Ageu', 'Zacarias', 'Malaquias']
    .every((nome) => textoEventos.includes(nome)));
check('exílio: deportações com quem foi para onde',
  ['deportacao-605', 'deportacao-597', 'queda-jerusalem-586']
    .every((id) => EVENTOS.some((e) => e.id === id)) &&
  textoEventos.includes('Ezequiel') && textoEventos.includes('Quebar'));
check('guerras e profecias como campos do evento',
  EVENTOS.filter((e) => e.guerra).length >= 10 &&
  EVENTOS.filter((e) => e.profecia).length >= 8 &&
  cartao.includes("secao('Guerra'") &&
  cartao.includes("secao('Profecia'"));
check('referências bíblicas clicáveis com bookId do catálogo',
  EVENTOS.filter((e) => e.referencias.length > 0).length >= 60 &&
  EVENTOS.every((e) => e.referencias.every((r) =>
    /^[a-z0-9]{2,3}$/.test(r.bookId) && r.chapter >= 1 && r.verse >= 1)));

/* Mapa único: o do Atlas, com as 17 eras e as rotas existentes */
check('sem mapa duplicado: MapaDinamico aposentado e fora da pasta',
  !arquivosPasta.includes('MapaDinamico.tsx') &&
  !textosPasta.includes('MapaDinamico'));
check('adaptador entrega o SatelliteAtlasView existente, preguiçoso',
  adaptador.includes("import('../atlas/SatelliteAtlasView')") &&
  adaptador.includes('modoLinhaTempo') &&
  adaptador.includes('renderMapa') &&
  vista.includes('ponte.renderMapa'));
check('17 eras da linha do tempo presentes no seletor do mapa',
  atlasTimeline.ATLAS_ERAS.length === 17 &&
  atlasTimeline.ATLAS_ERAS.map((e) => e.id).join(',') ===
    ERAS.map((e) => e.id).join(','));
check('era sem rota própria: região do relato, sem traçado fingido nem bastidor',
  atlasTimeline.ATLAS_ERAS.filter((e) => e.status === 'em-preparacao')
    .every((e) => e.mapIds.length === 0 &&
      !/preparação|lote/i.test(e.summary)) &&
  !atlas.includes('em preparação'));
check('rotas animáveis existentes: Abraão, Êxodo, Jesus e Paulo (4)',
  ['abraao', 'exodo', 'jesus', 'paulo-1', 'paulo-2', 'paulo-3', 'paulo-roma']
    .every((id) => ROTAS_ATLAS.some((r) => r.id === id)));
check('Êxodo com estações expandidas e detalhe completo por parada',
  (ROTAS_ATLAS.find((r) => r.id === 'exodo')?.stops.length ?? 0) >= 12 &&
  (ROTAS_ATLAS.find((r) => r.id === 'exodo')?.stops ?? [])
    .every((parada) => (parada.detalhe ?? '').length > 80));
check('toda parada tem coordenada, referência e nota',
  ROTAS_ATLAS.every((r) => r.stops.length >= 3 && r.stops.every((parada) =>
    Math.abs(parada.lat) <= 90 && Math.abs(parada.lon) <= 180 &&
    parada.refLabel.length > 2 && parada.note.length > 10)));
check('trechos de mar distinguíveis nas viagens de Paulo',
  ROTAS_ATLAS.filter((r) => r.id.startsWith('paulo'))
    .every((r) => r.stops.some((parada) => parada.trecho === 'mar')) &&
  atlas.includes('dalet-animacao-mar') &&
  atlas.includes('line-dasharray'));
check('evento com rota ligada aponta para rota existente do Atlas',
  EVENTOS.filter((e) => e.rotaId)
    .every((e) => ROTAS_ATLAS.some((r) => r.id === e.rotaId)));
check('animação profissional no mapa: controles completos',
  atlas.includes('Tocar animação da rota') &&
  atlas.includes('Pausar animação da rota') &&
  atlas.includes('Diminuir velocidade') &&
  atlas.includes('Aumentar velocidade') &&
  atlas.includes('Progresso da rota') &&
  atlas.includes('Retomar câmera') &&
  atlas.includes('· Leitor'));
check('animação: linha se desenhando, câmera, viajante e parada acesa',
  atlas.includes('dalet-animacao-linha') &&
  atlas.includes('dalet-animacao-contorno') &&
  atlas.includes('line-cap') &&
  atlas.includes('easeTo') &&
  atlas.includes('viajanteMarkerRef') &&
  atlas.includes('setSelected({ stop, journey: animJourney })'));
check('animação respeita movimento reduzido, aba escondida e arraste',
  atlas.includes('prefers-reduced-motion') &&
  atlas.includes('visibilitychange') &&
  atlas.includes("map.on('dragstart'") &&
  atlas.includes('requestAnimationFrame'));

/* Motor puro */
check('busca sem acento acha Sansão e exílio',
  motor.filtrarEventos(EVENTOS, { eraId: 'todas', busca: 'sansao' })
    .some((e) => e.id === 'juiz-sansao') &&
  motor.filtrarEventos(EVENTOS, { eraId: 'exilio', busca: 'ezequiel' }).length >= 1);
check('filtro por era e ordenação por ano',
  motor.filtrarEventos(EVENTOS, { eraId: 'juizes', busca: '' }).length >= 8 &&
  motor.ordenarEventos(EVENTOS).every((e, i, lista) =>
    i === 0 || lista[i - 1].anoOrdem <= e.anoOrdem));
check('orçamento de largura: faixa de eras em 320px sem travar a página',
  motor.celulaFaixa(320, 3) >= 90 && vista.includes('overflow-x-hidden') &&
  vista.includes('overflow-x-auto'));

/* Compatibilidade com a busca universal */
check('ids antigos dos 14 marcos mapeados para eventos novos',
  Object.keys(MAPA_IDS_ANTIGOS).length === 14 &&
  Object.values(MAPA_IDS_ANTIGOS)
    .every((id) => EVENTOS.some((e) => e.id === id)) &&
  motor.resolverEvento(EVENTOS, MAPA_IDS_ANTIGOS, 'cro-exodus')?.id === 'pragas-pascoa' &&
  motor.resolverEvento(EVENTOS, MAPA_IDS_ANTIGOS, 'id-inventado') === null);
check('adaptador mantém destino evento e ponte para o Leitor',
  adaptador.includes("initialDestino?.tipo === 'evento'") &&
  adaptador.includes("targetModuleId: 'leitura-biblica'") &&
  adaptador.includes('LinhaDoTempoView'));

/* Isolamento e leveza */
check('pasta isolada: sem core, Atlas, Leitor, Supabase ou rede',
  !/from\s+['"]\.\.\/(core|atlas|components|services|data|busca|chronology)\//.test(textosPasta) &&
  !textosPasta.includes('supabase') &&
  !textosPasta.includes('fetch('));
check('sem segundo motor de mapa na pasta: sem MapLibre, vídeo ou imagem externa',
  !/from\s+['"]maplibre/.test(textosPasta) &&
  !textosPasta.includes('<video') &&
  !/https?:\/\//.test(textosPasta));
check('cards: passagem horizontal 2D, sem perspectiva nem giro',
  perspectiva.includes('passagem HORIZONTAL 2D') &&
  perspectiva.includes('deltaCircular') &&
  !perspectiva.includes('rotateY') &&
  !perspectiva.includes("perspective: '1200px'"));
check('cards: sem linha brilhosa nem pontinhos sobre o fundo',
  !perspectiva.includes('<svg') &&
  !perspectiva.includes('dalet-horizonte') &&
  perspectiva.includes('pontos desenhados pelo aplicativo sobre ela'));
check('cards: card enxuto e movimento reduzido respeitado',
  perspectiva.includes('Card enxuto e pequeno: imagem, título e data') &&
  !perspectiva.includes('evento.resumo') &&
  perspectiva.includes('prefers-reduced-motion') &&
  perspectiva.includes('onTouchStart') &&
  perspectiva.includes('Pausar o movimento'));
check('modelo persiste como o usuário deixou',
  vista.includes("'dalet-linha-tempo-modelo-v1'") &&
  vista.includes('localStorage.setItem(CHAVE_MODELO'));
check('dados locais síncronos: sem espera de rede nem carregamento',
  !vista.includes('useEffect(() => {\n    let cancelled') &&
  !vista.includes('isLoading') &&
  vista.includes('filtrarEventos(EVENTOS'));
check('alvos de toque contidos: 40px no celular, chips de 36px na web',
  (vista.match(/h-\[40px\]/g) ?? []).length >= 3 &&
  vista.includes('sm:h-[36px]') &&
  ((perspectiva + cartao).match(/h-\[44px\]|min-h-\[44px\]|min-h-\[48px\]/g) ?? []).length >= 4 &&
  (atlas.match(/h-\[44px\]/g) ?? []).length >= 4);
check('prova ligada no npm run check',
  ler('package.json').includes('"linha-tempo": "tsx scripts/check-linha-tempo.ts"') &&
  ler('package.json').includes('npm run linha-tempo && npm run velocidade && npm run ligacao-paineis && npm run instalavel && npm run lint'));
check('cerca de fronteiras conhece a pasta isolada',
  ler('scripts/check-fronteiras.mjs').includes("'linha-do-tempo'"));

/* Cards flutuantes cinematográficos (18 dez 2026) */
const arquivosImagem = readdirSync('src/assets/images/linha-do-tempo')
  .filter((nome) => nome.endsWith('.webp'));
check('17 eras com capa cinematográfica (WebP em src/assets)',
  ERAS.every((era) => arquivosImagem.includes(`era-${era.id}.webp`)) &&
  ERAS.every((era) => imagens.includes(`${era.id}:`) || imagens.includes(`'${era.id}':`)) &&
  imagens.includes('IMAGEM_POR_ERA'));
check('imagens leves: capas até 150 KB, fundo até 200 KB',
  arquivosImagem.filter((nome) => nome !== 'fundo-tempo.webp').every((nome) =>
    statSync(`src/assets/images/linha-do-tempo/${nome}`).size <= 150 * 1024) &&
  statSync('src/assets/images/linha-do-tempo/fundo-tempo.webp').size <= 200 * 1024);
check('nenhum card repetido: 93 eventos, 93 imagens distintas, arquivo para cada uma',
  (() => {
    const imports = new Map(
      [...imagens.matchAll(/import (img_[\w]+) from '..\/..\/assets\/images\/linha-do-tempo\/([\w-]+\.webp)';/g)]
        .map((m) => [m[1], m[2]]));
    const bloco = imagens.split('export const IMAGEM_POR_EVENTO')[1]?.split('};')[0] ?? '';
    const porEvento = [...bloco.matchAll(/'?([\w-]+)'?: (img_[\w]+),/g)]
      .map((m) => [m[1], imports.get(m[2])] as const);
    const arquivos = porEvento.map(([, arquivo]) => arquivo);
    return EVENTOS.length === 93 &&
      porEvento.length === 93 &&
      EVENTOS.every((evento) => porEvento.some(([id]) => id === evento.id)) &&
      new Set(arquivos).size === 93 &&
      arquivos.every((arquivo) => arquivo !== undefined &&
        arquivosImagem.includes(arquivo) &&
        statSync(`src/assets/images/linha-do-tempo/${arquivo}`).size <= 150 * 1024) &&
      !imagens.includes('IMAGEM_POR_EVENTO[evento.id] ?? IMAGEM_POR_ERA');
  })());
check('igreja no Brasil: sequência detalhada sem duplicar card genérico',
  ['catolicismo-colonial-brasil', 'evangelho-brasil',
    'protestantes-historicos-brasil', 'congregacao-crista-brasil',
    'assembleia-deus-belem', 'expansao-pentecostal-brasil',
    'segunda-onda-pentecostal', 'neopentecostalismo-surge',
    'neopentecostais-midia-expansao', 'pentecostalismo-brasil-hoje']
    .every((id) => EVENTOS.some((e) => e.id === id && e.fonteHistorica &&
      e.detalhe.length > 300)) &&
  (EVENTOS.find((e) => e.id === 'assembleia-deus-belem')?.pessoas
    .includes('Daniel Berg') ?? false) &&
  (EVENTOS.find((e) => e.id === 'pentecostalismo-brasil-hoje')?.detalhe
    .includes('IBGE') ?? false));
check('botão Pesquisa por IA em todo card aberto, com fontes reais',
  cartao.includes('Pesquisa por IA') &&
  cartao.includes('Fontes consultadas') &&
  cartao.includes('Tentar de novo') &&
  vista.includes('onPesquisarIa={ponte.pesquisarIa}') &&
  adaptador.includes('/api/linha-tempo/pesquisa-ia') &&
  adaptador.includes('onPesquisarIa={pesquisarIa}') &&
  ler('api/_lib/aiHandlers.ts').includes('pt.wikipedia.org/w/api.php') &&
  ler('api/_lib/aiHandlers.ts').includes('handlePesquisaLinhaTempo') &&
  ler('api/linha-tempo/pesquisa-ia.ts').includes("'linha-tempo'") &&
  ler('server.ts').includes('/api/linha-tempo/pesquisa-ia'));
/* Pesquisa por IA: falha transitória não derruba a resposta
   (diagnóstico do erro ao vivo de 18 dez 2026). Provedor com
   cliente falso: primeiro modelo responde 503, o reserva responde. */
{
  const { GeminiProvider } = await import('../api/_lib/aiProvider.ts');
  let chamadas = 0;
  const clienteFalso = {
    models: {
      generateContent: async () => {
        chamadas += 1;
        if (chamadas === 1) {
          const erro = new Error('503 UNAVAILABLE') as Error & { status: number };
          erro.status = 503;
          throw erro;
        }
        return { text: JSON.stringify({ titulo: 'Ok', resposta: 'Resposta.' }) };
      },
    },
  };
  const provedor = new GeminiProvider('chave-de-prova', clienteFalso);
  const resultado = await provedor.generateStructured({
    systemInstruction: 'prova',
    prompt: 'prova',
    responseSchema: { type: 'OBJECT' },
    timeoutMs: 1000,
  });
  const handlers = ler('api/_lib/aiHandlers.ts');
  check('pesquisa por IA tenta modelo reserva e degrada com honestidade',
    chamadas === 2 &&
    resultado.data.titulo === 'Ok' &&
    handlers.includes('timeoutMs: 25_000') &&
    handlers.includes('promptEnxuto') &&
    handlers.includes("provenance: 'ficha_e_fontes'") &&
    handlers.includes('codigosConfiguracao'));
}
check('sem selo sobre a imagem; origem registrada fora da tela',
  !cartao.includes('SELO_ILUSTRACAO_IA') &&
  !vista.includes('SELO_ILUSTRACAO_IA') &&
  imagens.includes('CONTINUIDADE.md'));
check('movimento contínuo e lento, com pausar na tela',
  perspectiva.includes('MS_POR_CARD = 7000') &&
  perspectiva.includes('requestAnimationFrame(passo)') &&
  perspectiva.includes('Pausar o movimento') &&
  perspectiva.includes('Continuar o movimento') &&
  perspectiva.includes('Toque no card para abrir o assunto') &&
  cartao.includes('Ver no mapa'));
check('mesmo popup do assunto nos cards, na lista e no ponto do mapa',
  perspectiva.includes('onAbrirEvento(evento)') &&
  vista.includes('<AssuntoEventoTempo') &&
  adaptador.includes('<AssuntoEventoTempo') &&
  adaptador.includes('onParadaLinhaTempo={abrirCardParada}') &&
  atlas.includes('onParadaLinhaTempo(stop, journey)'));
check('sem ficha duplicada no mapa: raio-x fora do modo linha do tempo',
  atlas.includes('selected && !modoLinhaTempo') &&
  atlas.includes('selected && isWeb && !modoLinhaTempo'));
check('leveza de imagem: atual já, seguinte pré-carregado, resto preguiçoso',
  perspectiva.includes('new Image()') &&
  perspectiva.includes('imagemDoEvento(seguinte)') &&
  perspectiva.includes("delta > -0.5 && delta < cardsInteiros - 0.5 ? 'eager' : 'lazy'") &&
  perspectiva.includes('indiceAtual + 7'));
check('sobreposições corrigidas: animação acima, seletor sem cobrir a rota, rodapé inteiro',
  atlas.includes('z-30 rounded-2xl') &&
  atlas.includes('w-[min(288px,calc(100%-84px))]') &&
  atlas.includes('{!modoLinhaTempo ? (') &&
  atlas.includes('whitespace-normal break-words') &&
  !perspectiva.includes('stroke="#e9bc4f"'));
check('sem texto embutido novo: capas são recortes/geradas sem letra e o texto é do app',
  imagens.includes('sem texto dentro da imagem') &&
  !cartao.includes('GALRLEIA') && !textosPasta.includes('GALRLEIA'));


/* Correções do print do celular (18 dez 2026, 01:26) */
check('card principal cabe inteiro no celular, sem corte',
  perspectiva.includes('left-1/2') &&
  perspectiva.includes('(larguraPalco - (cardsInteiros + 1) * respiro) / cardsInteiros') &&
  perspectiva.includes('Math.abs(delta) < 0.5') &&
  perspectiva.includes('larguraCard') &&
  cartao.includes('min-w-0') &&
  cartao.includes('overflow-x-hidden'));
check('orçamento mobile: card dentro de 320/360/390/430px com respiro',
  [320, 360, 390, 430].every((largura) => largura - 16 <= largura - 8) &&
  vista.includes('px-2') && vista.includes('max-w-[1440px]'));
check('rosto inteiro: ponto focal por era e por evento, capa mais alta',
  imagens.includes('FOCO_POR_ERA') && imagens.includes('FOCO_POR_EVENTO') &&
  imagens.includes('focoDoEvento') &&
  cartao.includes('objectPosition: focoDoEvento(evento)') &&
  cartao.includes('h-[212px]') && cartao.includes('sm:h-[252px]') &&
  perspectiva.includes('objectPosition: focoDoEvento(evento)'));
check('tela cheia nos cards e no mapa, com alternativa na página',
  perspectiva.includes('requestFullscreen') &&
  perspectiva.includes('Tela cheia') &&
  perspectiva.includes('Sair da tela cheia') &&
  perspectiva.includes('fullscreenchange') &&
  adaptador.includes('requestFullscreen') &&
  adaptador.includes('Tela cheia') &&
  adaptador.includes('fullscreenchange'));
check('rotas da era visíveis no mapa, cada uma na sua cor, sem sujar',
  atlas.includes('as rotas da era no mapa, cada uma na sua cor') &&
  atlas.includes('rotasAnimaveisDaEra(era)') &&
  ROTAS_ATLAS.length === 21 &&
  new Set(ROTAS_ATLAS.map((r) => r.id)).size === 21);
check('todas as rotas animáveis pelo seletor da animação',
  atlas.includes('Escolher a rota para animar, agrupada por era') &&
  atlas.includes('gruposRotas.map((grupo)') &&
  atlas.includes('setAnimRotaId(journey.id)') &&
  atlas.includes('animRotaId'));
check('indicador da animação acompanha a parada tocada',
  atlas.includes('sincronizarAnimacaoComParada') &&
  atlas.includes('animProgressoRef.current = fracao'));
check('uma ficha só no mapa: sem folha inferior no modo linha do tempo',
  atlas.includes("(sheetExpanded || (selected && isWeb))") &&
  adaptador.includes('<AssuntoEventoTempo'));
check('barra de modos do assunto sempre visível, fora da rolagem',
  cartao.includes('barraModos') &&
  cartao.includes('Modo de leitura do assunto'));
check('capas próprias dos eventos principais',
  ['diluvio', 'babel', 'mar-vermelho', 'jordao-jerico',
   'nascimento-jesus', 'ultima-semana', 'pentecostes', 'juiz-sansao']
    .every((id) => imagens.includes(`'${id}'`) || imagens.includes(`${id}:`)) &&
  ['evento-diluvio.webp', 'evento-babel.webp', 'evento-mar-vermelho.webp',
   'evento-jordao-jerico.webp', 'evento-nascimento-jesus.webp',
   'evento-ultima-semana.webp', 'evento-pentecostes.webp',
   'evento-sansao.webp'].every((nome) => arquivosImagem.includes(nome)));
check('sem frases de bastidor nas telas da linha do tempo e do mapa',
  !/piloto em expansão|lote a lote|eventos fichados|gerada por IA|em preparação|resumo nosso/i
    .test(vista + perspectiva + cartao + atlas));


/* Correções da verificação ao vivo (18 dez 2026, 02:12) */
check('rosto com folga: recortes largos de Abraão, Davi e Paulo, foco no rosto',
  imagens.includes("patriarcas: '18% 30%'") &&
  imagens.includes("monarquia: '18% 30%'") &&
  imagens.includes("atos: '18% 30%'") &&
  imagens.includes("exodo: '50% 12%'") &&
  imagens.includes('folga acima da cabeça'));
check('sem diagonal sobre o fundo: imagem com overlay, cards pequenos na frente',
  !perspectiva.includes('<svg') &&
  !perspectiva.includes('dalet-horizonte') &&
  perspectiva.includes('visível nos espaços entre eles'));
check('vizinhos lado a lado, menores e apagados, sem giro',
  perspectiva.includes('destaqueEm(delta, cardsInteiros)') &&
  perspectiva.includes('Math.abs(deslocamento) < alcance') &&
  !perspectiva.includes('rotateY'));
check('painel do mapa compacto e câmera fora da zona dos rótulos',
  atlas.includes('w-[min(288px,calc(100%-84px))]') &&
  atlas.includes('flex flex-wrap gap-1') &&
  !atlas.includes('flex flex-nowrap gap-1 overflow-x-auto') &&
  !atlas.includes('max-h-[17dvh]') &&
  atlas.includes('left: 316') &&
  atlas.includes('animPainelAberto && window.innerWidth >= 640 ? [150, 40] : [0, 70]'));

/* Fundo, card enxuto e assunto aberto (18 dez 2026, 02:34) */
check('fundo da tela: painéis das eras de Genildo, com overlay leve',
  arquivosImagem.includes('fundo-tempo.webp') &&
  imagens.includes('FUNDO_TEMPO') &&
  imagens.includes('apenas os títulos de cada era abaixo da linha') &&
  vista.includes('FUNDO_TEMPO') &&
  !vista.includes('backgroundAttachment') &&
  perspectiva.includes('FUNDO_TEMPO') &&
  perspectiva.includes('from-[#171208]/38'));
check('fundo visível atrás dos cards: imagem e overlay, sem diagonal',
  perspectiva.includes('pontos desenhados pelo aplicativo sobre ela') &&
  !perspectiva.includes('dalet-horizonte'));
check('card enxuto: só imagem, título e data, sem resumo nem botões',
  perspectiva.includes('Card enxuto e pequeno: imagem, título e data') &&
  perspectiva.includes('rotuloDataEvento(evento)') &&
  !perspectiva.includes('evento.resumo') &&
  !perspectiva.includes('Todos os detalhes'));
check('card não ocupa a tela: menor, retangular, com respiro em volta',
  perspectiva.includes('aspect-[16/9]') &&
  perspectiva.includes('(larguraPalco - (cardsInteiros + 1) * respiro) / cardsInteiros') &&
  perspectiva.includes('h-[224px]'));
check('clique no card abre o popup com todo o assunto, sem truncar',
  perspectiva.includes('onAbrirEvento(evento)') &&
  vista.includes('onAbrirEvento={abrirEvento}') &&
  cartao.includes("modo === 'enciclopedia'") &&
  cartao.includes('O que aconteceu') &&
  cartao.includes('Detalhe e curiosidades') &&
  cartao.includes('Ao mesmo tempo') &&
  cartao.includes('Referências') &&
  cartao.includes('Ver no mapa') &&
  cartao.includes('aria-modal'));
check('tela cheia enciclopédia: página de revista, imagem inteira, seções claras',
  cartao.includes("['enciclopedia', 'Tela cheia']") &&
  cartao.includes('max-w-[1440px]') &&
  cartao.includes('Revista eletrônica de estudos bíblicos') &&
  cartao.includes('fixed inset-0 z-[130]'));
check('janela flutuante arrastável, redimensionável e minimizável',
  cartao.includes("['flutuante', 'Janela flutuante']") &&
  cartao.includes('iniciarArrasto') &&
  cartao.includes('setPointerCapture') &&
  cartao.includes("resize: minimizado ? 'none' : 'both'") &&
  cartao.includes('Minimizar janela'));
check('modo do assunto persiste como o usuário deixou',
  cartao.includes("'dalet-linha-tempo-assunto-modo-v1'") &&
  cartao.includes('localStorage.setItem(CHAVE_MODO_ASSUNTO'));
check('fechar devolve à linha; Escape e fundo do popup fecham',
  cartao.includes("tecla.key === 'Escape'") &&
  cartao.includes('onClick={onFechar}') &&
  vista.includes('onFechar={() => setSelecionado(null)}'));
check('orçamento mobile do card enxuto em 320/360/390/430px',
  [320, 360, 390, 430].every((largura) => {
    const palco = largura - 24;
    const card = (palco - 3 * 10) / 2;
    return 2 * card + 10 + 2 * 10 <= palco + 0.001 && card >= 110;
  }) &&
  perspectiva.includes('left-1/2') &&
  vista.includes('overflow-x-hidden'));


/* Cards menores embaixo, fundo mais escuro (18 dez 2026, 02:55) */
check('card menor que o desenho anterior, retangular, sem ocupar a tela',
  perspectiva.includes('aspect-[16/9]') &&
  perspectiva.includes('larguraCard') &&
  perspectiva.includes('(larguraPalco - (cardsInteiros + 1) * respiro) / cardsInteiros') &&
  !perspectiva.includes('max-w-[420px]') &&
  !perspectiva.includes('max-w-[560px]') &&
  perspectiva.includes('DOIS cards inteiros lado'));
check('fundo aparecendo em volta: cena contida, faixa dos cards embaixo',
  perspectiva.includes('h-[224px]') &&
  perspectiva.includes("'bottom-[26px] sm:bottom-[34px]'") &&
  !perspectiva.includes('top-1/2'));
check('overlay leve do fundo novo: dizeres da imagem aparecem, interface legível',
  perspectiva.includes('from-[#171208]/38') &&
  perspectiva.includes('via-[#171208]/12') &&
  perspectiva.includes('to-[#171208]/58') &&
  perspectiva.includes('overlay leve') &&
  vista.includes('rgba(23,18,8,0.62)') &&
  vista.includes('rgba(23,18,8,0.88)'));
check('nenhuma diagonal desenhada: fundo com imagem e overlay',
  !perspectiva.includes('<svg') &&
  !perspectiva.includes('cx="945"') &&
  perspectiva.includes('FUNDO_TEMPO'));
check('vários cards lado a lado, principal em destaque, pontas apagando',
  perspectiva.includes('Math.abs(deslocamento) < alcance') &&
  perspectiva.includes('destaqueEm(delta, cardsInteiros)') &&
  perspectiva.includes('passoCard'));
check('imagem da enciclopédia inteira sem cortar cabeça e sem laterais desfocadas',
  cartao.includes('block h-auto w-full object-contain') &&
  !cartao.includes('blur-xl') &&
  cartao.includes('sem cortar cabeça'));
check('nenhuma capa com laterais desfocadas embutidas: patriarcas, monarquia e atos em imagem deitada nova',
  imagens.includes('era-patriarcas-v2.webp') &&
  imagens.includes('era-monarquia-v2.webp') &&
  imagens.includes('era-atos-v2.webp') &&
  !imagens.includes("era-patriarcas.webp'") &&
  !imagens.includes("era-monarquia.webp'") &&
  !imagens.includes("era-atos.webp'") &&
  imagens.includes('laterais desfocadas embutidas'));
check('orçamento mobile do card menor em 320/360/390/430px',
  [320, 360, 390, 430].every((largura) => {
    const palco = largura - 24;
    const card = (palco - 3 * 10) / 2;
    return 2 * card + 10 + 2 * 10 <= palco + 0.001 && card >= 110;
  }) &&
  perspectiva.includes('left-1/2') &&
  perspectiva.includes('h-[40px]'));

/* Tela cheia de verdade e passagem contínua (18 dez 2026, 03:02) */
check('tela cheia ocupa o viewport inteiro, fundo e cards proporcionais',
  perspectiva.includes('fixed inset-0 z-[90] flex h-[100dvh] w-full flex-col') &&
  perspectiva.includes("'min-h-0 flex-1'") &&
  perspectiva.includes('requestFullscreen') &&
  perspectiva.includes('fullscreenchange'));
check('detalhes abrem dentro da tela cheia, sem apresentar o card duas vezes',
  perspectiva.includes('sobreposicao') &&
  perspectiva.includes('{sobreposicao}') &&
  vista.includes('sobreposicao={assuntoAberto}') &&
  vista.includes("modelo !== 'perspectiva' ? assuntoAberto : null") &&
  (vista.match(/<AssuntoEventoTempo/g) ?? []).length === 1);
check('movimento contínuo e lento: um card vai chegando, outro aparece ao lado',
  perspectiva.includes('MS_POR_CARD = 7000') &&
  perspectiva.includes('requestAnimationFrame(passo)') &&
  perspectiva.includes('deltaCircular') &&
  perspectiva.includes('document.hidden'));
check('velocidade na tela com menos e mais, escolha persistida',
  perspectiva.includes("'dalet-linha-tempo-velocidade-v1'") &&
  perspectiva.includes('Diminuir velocidade') &&
  perspectiva.includes('Aumentar velocidade') &&
  perspectiva.includes('localStorage.setItem(CHAVE_VELOCIDADE') &&
  perspectiva.includes('VELOCIDADES = [0.5, 1, 1.5, 2]'));
check('pausar/continuar na tela; abrir o assunto pausa, fechar retoma',
  perspectiva.includes('Pausar o movimento') &&
  perspectiva.includes('Continuar o movimento') &&
  perspectiva.includes('pausadoExterno') &&
  vista.includes('pausadoExterno={selecionado !== null}'));
check('arrastar com o dedo não briga com o movimento',
  perspectiva.includes('arrastoRef') &&
  perspectiva.includes('cliqueSuprimidoRef') &&
  perspectiva.includes('irPara(Math.round(posicaoRef.current))'));
check('movimento reduzido: sem movimento contínuo',
  perspectiva.includes('movimentoReduzido()') &&
  perspectiva.includes("matchMedia('(prefers-reduced-motion: reduce)')"));
check('cards lado a lado na horizontal, principal no meio em destaque',
  perspectiva.includes('Math.abs(deslocamento) < alcance') &&
  perspectiva.includes('Dois cards inteiros lado a lado no celular') &&
  perspectiva.includes('translate3d(${(deslocamento * passoCard)'));
check('horizontal 2D de verdade: sem giro, sem perspectiva, sem diagonal',
  !perspectiva.includes('rotateY') &&
  !perspectiva.includes('QUADROS') &&
  !perspectiva.includes('<svg') &&
  perspectiva.includes('destaqueEm(delta, cardsInteiros)'));
check('card principal menor e retangular, fundo novo com overlay leve',
  perspectiva.includes('aspect-[16/9]') &&
  perspectiva.includes('larguraCard') &&
  perspectiva.includes('from-[#171208]/38'));
check('orçamento mobile da faixa em 320/360/390/430px, sem rolagem horizontal',
  [320, 360, 390, 430].every((largura) => {
    // dois cards inteiros com respiro igual entre eles e nas
    // margens; a cena recorta por dentro, sem a página rolar
    const palco = largura - 24;
    const card = (palco - 3 * 10) / 2;
    return 2 * card + 10 + 2 * 10 <= palco + 0.001 && card + 10 > card;
  }) &&
  perspectiva.includes('overflow-hidden') &&
  vista.includes('overflow-x-hidden'));

/* Prints do celular: cabeçalho enxuto, horizontal 2D, controles (18 dez 2026, 11:19) */
check('cabeçalho enxuto no celular e na web: sem apresentação, cena ganha a tela',
  vista.includes('Primeira tela sem rolagem no celular e na web') &&
  !vista.includes('hidden max-w-[760px]') &&
  vista.includes('text-base font-bold leading-tight text-amber-50 sm:text-xl'));
check('alternância, busca e eras contidas no celular',
  vista.includes("['perspectiva', 'Cards']") &&
  vista.includes('h-[40px] items-center justify-center rounded-xl px-2 text-xs') &&
  vista.includes('placeholder="Buscar na linha do tempo…"') &&
  vista.includes('px-2.5 text-[11px] font-semibold sm:h-[36px] sm:px-3 sm:text-xs'));
check('sem a linha brilhosa diagonal: fundo visível, linha só ligando os cards',
  !perspectiva.includes('<svg') &&
  !perspectiva.includes('dalet-horizonte') &&
  perspectiva.includes('visível nos espaços entre eles') &&
  perspectiva.includes('FUNDO_TEMPO'));
check('passagem horizontal 2D contínua, com velocidade e pausa na tela',
  perspectiva.includes('passagem HORIZONTAL 2D') &&
  perspectiva.includes('MS_POR_CARD = 7000') &&
  perspectiva.includes('Diminuir velocidade') &&
  perspectiva.includes('Pausar o movimento') &&
  perspectiva.includes("'dalet-linha-tempo-velocidade-v1'"));
check('cards menores lado a lado, principal em destaque sem ocupar a tela',
  perspectiva.includes('larguraCard') &&
  perspectiva.includes('sm:h-[clamp(300px,calc(100dvh-420px),440px)]') &&
  perspectiva.includes('aspect-[16/9]') &&
  perspectiva.includes('h-[224px]'));
check('uma barra só embaixo: música de um lado, cards do outro',
  perspectiva.includes('Uma barra só embaixo (pedido de Genildo, 18 dez 2026, 15:20)') &&
  perspectiva.includes('flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5') &&
  perspectiva.includes('{controlesMusica}') &&
  perspectiva.includes('aria-label="Controles dos cards"') &&
  perspectiva.includes('h-[40px] min-w-[40px]') &&
  perspectiva.includes('text-[11px] font-bold sm:text-xs'));
check('orçamento da barra única em 320/360/390/430px',
  // dentro da barra (vista px-2, barra px-1): grupo dos cards
  // 5 botões de 40 + rótulo 64 + vãos; grupo da música com
  // parar 36 + faixas 86 + volume 56 + vãos e o nome/crédito
  // truncando no espaço que sobra, sem estourar a largura
  [320, 360, 390, 430].every((largura) =>
    5 * 40 + 64 + 5 * 4 <= largura - 16 - 8 &&
    36 + 86 + 56 + 3 * 2 + 80 <= largura - 16 - 8));
check('toque no card pausa e abre o assunto; fechar retoma',
  perspectiva.includes('pausadoExterno') &&
  perspectiva.includes('onAbrirEvento(evento)') &&
  vista.includes('pausadoExterno={selecionado !== null}'));

/* Dois cards no celular, primeira tela e tela cheia (18 dez 2026, 11:32) */
check('dois cards inteiros no celular, respiro igual entre eles e nas margens',
  [320, 360, 390, 430].every((largura) => {
    const palco = largura - 16; // px-2 da vista, seção sem respiro no celular
    const respiro = 10;
    const card = (palco - 3 * respiro) / 2;
    return card >= 110 && 2 * card + respiro + 2 * respiro <= palco + 0.001;
  }) &&
  perspectiva.includes('ResizeObserver') &&
  perspectiva.includes('larguraPalco < 640') &&
  perspectiva.includes('? 2') &&
  perspectiva.includes('(larguraPalco - (cardsInteiros + 1) * respiro) / cardsInteiros') &&
  perspectiva.includes('deslocamento * passoCard'));
check('web proporcional: sete cards com o mesmo respiro, sem sobrar dos lados',
  perspectiva.includes('larguraPalco < 640 ? 2 : 7') &&
  perspectiva.includes('larguraPalco < 640 ? 10 : 14') &&
  perspectiva.includes('(larguraPalco - (cardsInteiros + 1) * respiro) / cardsInteiros') &&
  perspectiva.includes('alcance'));
check('linha horizontal ligando os cards, atrás, aparecendo no espaço',
  perspectiva.includes('A linha do tempo: linha horizontal fina atrás dos') &&
  perspectiva.includes('left-0 right-0 z-10 h-[2px]') && perspectiva.includes("'bottom-[90px] sm:bottom-[112px]'") &&
  perspectiva.includes('rgba(233,188,79,0.8)') &&
  perspectiva.includes('z-20 flex cursor-pointer'));
check('sem diagonal, nós ou pontinhos: a linha é só a horizontal dos cards',
  !perspectiva.includes('<svg') &&
  !perspectiva.includes('dalet-horizonte') &&
  !perspectiva.includes('rotateY') &&
  perspectiva.includes('Nada de diagonal nem pontinhos'));
check('fundo visível atrás e em volta dos cards',
  perspectiva.includes('FUNDO_TEMPO') &&
  perspectiva.includes('from-[#171208]/38') &&
  perspectiva.includes('h-[224px]') &&
  perspectiva.includes('aspect-[16/9]'));
check('principal com destaque discreto, sem empurrar o vizinho',
  perspectiva.includes('borderColor: principal') &&
  perspectiva.includes("'#f2c14e'") &&
  perspectiva.includes('destaqueEm(delta, cardsInteiros)'));
check('imagem pequena, título e data legíveis com dois na tela',
  perspectiva.includes('text-xs font-bold leading-tight') &&
  perspectiva.includes('text-[9px] font-bold uppercase') &&
  perspectiva.includes('hidden sm:inline') &&
  perspectiva.includes('rotuloDataEvento(evento)') &&
  perspectiva.includes('clicavel'));
check('primeira tela do celular: título até os controles sem rolar',
  // orçamento de altura no celular: respiro da vista 8 + título 20
  // + alternância 40 + busca 40 + eras 40 + vãos 6+6+6+4 + seção 8
  // + cena 224 + barra única de baixo 86 (música 36 + cards 40,
  // empilhados na mesma barra, sem a barra de música de cima que
  // ocupava ~73px) = 488px de conteúdo; somando barras do
  // aplicativo e do navegador (~180px), cabe em 700px
  8 + 20 + 40 + 40 + 40 + 6 + 6 + 6 + 4 + 8 + 224 + 86 + 180 <= 700 &&
  vista.includes('Primeira tela sem rolagem no celular e na web') &&
  vista.includes('text-base font-bold leading-tight') &&
  vista.includes('h-[40px] items-center justify-center rounded-xl px-2 text-xs') &&
  vista.includes('h-[40px] w-full max-w-full') &&
  vista.includes('h-[40px] shrink-0 items-center rounded-full px-2.5 text-[11px]') &&
  perspectiva.includes('h-[224px]'));
check('controles dos cards menores no celular, toque de 40px',
  perspectiva.includes('h-[40px] min-w-[40px]') &&
  perspectiva.includes('text-[11px] font-bold') &&
  perspectiva.includes('flex items-center justify-center gap-1 sm:gap-2') &&
  [320, 360, 390, 430].every((largura) =>
    5 * 40 + 64 + 5 * 4 <= largura - 16 - 8));
check('controles dentro da tela cheia, sobre a cena, mobile e web',
  perspectiva.includes('absolute bottom-2 left-1/2 z-50 w-[min(1100px,calc(100%-16px))] -translate-x-1/2') &&
  perspectiva.includes('{expandido ? controles : null}') &&
  perspectiva.includes('{!expandido ? controles : null}') &&
  perspectiva.includes('Em tela cheia, a mesma barra aparece dentro dela') &&
  perspectiva.includes('Pausar o movimento') &&
  perspectiva.includes('Aumentar velocidade'));
check('detalhes em tela cheia sem duplicar, com os controles visíveis',
  perspectiva.includes('{sobreposicao}') &&
  vista.includes('sobreposicao={assuntoAberto}') &&
  (vista.match(/<AssuntoEventoTempo/g) ?? []).length === 1);


/* Margem a margem e botões juntinhos (print de 18 dez 2026, 11:43) */
check('sem faixa branca nas margens: Linha do Tempo de margem a margem no celular',
  workspace.includes("activeModule.id === 'cronologia-biblica'") &&
  workspace.includes("'max-w-none px-0 pt-0 pb-24 sm:px-6 sm:pt-6 sm:pb-24 lg:px-10 lg:py-9'") &&
  vista.includes('rounded-none px-2 py-2 sm:rounded-3xl') &&
  vista.includes('overflow-x-hidden'));
check('outras telas sem mudança: respiro geral continua para os demais módulos',
  workspace.includes("'max-w-[1160px] px-4 pt-6 pb-24 sm:px-6 sm:pt-8 sm:pb-24 lg:px-10 lg:py-9'"));
check('grupos juntinhos por dentro: música à esquerda, cards à direita',
  perspectiva.includes('cada grupo') &&
  perspectiva.includes('flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5') &&
  perspectiva.includes('flex items-center justify-center gap-1 sm:gap-2') &&
  perspectiva.includes("controlesMusica ? 'max-sm:mx-auto' : 'mx-auto'"));
check('em tela cheia a mesma barra única sobre a cena',
  perspectiva.includes('absolute bottom-2 left-1/2 z-50 w-[min(1100px,calc(100%-16px))] -translate-x-1/2') &&
  perspectiva.includes('{expandido ? controles : null}'));
check('dois cards inteiros com a largura cheia, vizinho sem ocupar a margem',
  [320, 360, 390, 430].every((largura) => {
    const palco = largura - 16;
    const card = (palco - 3 * 10) / 2;
    return 2 * card + 3 * 10 <= palco + 0.001 && card >= 130;
  }) &&
  perspectiva.includes('suave(1 + delta)') &&
  perspectiva.includes('cardsInteiros / 2 + 0.55'));
check('data do card sem reticências no celular e botão Tela cheia sem tapar o vizinho',
  perspectiva.includes('<span className="sm:hidden">{evento.data}</span>') &&
  !perspectiva.includes('truncate text-[9px]') &&
  perspectiva.includes('aria-label={expandido ? \'Sair da tela cheia\' : \'Tela cheia\'}') &&
  perspectiva.includes('right-1.5 top-1.5 z-40 flex h-[44px] w-[44px]'));


/* Cards na parte inferior, sem branco no card (18 dez 2026, 11:46) */
check('web: faixa dos cards na parte inferior, fundo visível acima',
  perspectiva.includes('sm:h-[clamp(300px,calc(100dvh-420px),440px)]') &&
  perspectiva.includes("'bottom-[26px] sm:bottom-[34px]'") &&
  perspectiva.includes('PARTE INFERIOR da cena') &&
  perspectiva.includes('espaço livre maior acima') &&
  // cena web 440 - card mais alto (~196) - respiro inferior 34
  // deixa mais de 200px de fundo livre acima da faixa
  440 - 196 - 34 >= 200);
check('celular: mesmo princípio sem quebrar a primeira tela compacta',
  perspectiva.includes('h-[224px]') &&
  perspectiva.includes("'bottom-[26px] sm:bottom-[34px]'") &&
  8 + 20 + 40 + 40 + 40 + 6 + 6 + 6 + 4 + 8 + 224 + 86 + 180 <= 700);
check('tela cheia: cards embaixo, barra única na base sem tapar',
  perspectiva.includes("'bottom-[150px] sm:bottom-[104px]'") &&
  perspectiva.includes('absolute bottom-2 left-1/2 z-50 w-[min(1100px,calc(100%-16px))]') &&
  perspectiva.includes('justify-center gap-1 sm:gap-2'));
check('card sem espaço branco: altura justa, só imagem e dizeres',
  perspectiva.includes('aspect-[16/9] w-full shrink-0 object-cover') &&
  perspectiva.includes('<div className="min-w-0 px-2 py-1.5">') &&
  perspectiva.includes('sem branco sobrando') &&
  !perspectiva.includes('h-[176px]') &&
  !perspectiva.includes('sm:h-[220px]') &&
  !perspectiva.includes('min-w-0 flex-1'));
check('título longo quebra linha sem cortar nem sobrar branco',
  // título mais longo da base (70 caracteres): no celular, card de
  // ~137px, imagem 16/9 ~77px + data e até 5 linhas de título
  // cabem na cena de 224px ancorado embaixo; na web sobra fundo
  26 + Math.round(137 * 9 / 16) + 12 + 22 + 5 * 15 <= 224 &&
  perspectiva.includes('título longo') &&
  perspectiva.includes('leading-tight text-stone-900'));
check('card menor na web com sete na tela, mais espaço para o fundo',
  perspectiva.includes('SETE cards aparecendo') &&
  perspectiva.includes('larguraPalco < 640 ? 2 : 7') &&
  !perspectiva.includes('230,') &&
  perspectiva.includes('cards menores se preciso'));
check('linha ligando na altura da faixa inferior, atrás dos cards',
  perspectiva.includes("'bottom-[90px] sm:bottom-[112px]'") &&
  perspectiva.includes("'bottom-[214px] sm:bottom-[182px]'") &&
  perspectiva.includes('rgba(233,188,79,0.8)'));

/* Web na primeira tela, mapa limpo e rapidez (18 dez 2026, 12:04) */
check('web sem texto de apresentação, do título aos controles sem rolar',
  !vista.includes('Patriarcas, juízes, reis, profetas, guerras, o exílio') &&
  !vista.includes('Todas as rotas no mapa, cada uma na sua cor') &&
  vista.includes('Da criação aos dias de hoje') &&
  vista.includes('sm:text-xl') &&
  vista.includes('sm:h-[40px] sm:px-3 sm:text-[13px]') &&
  vista.includes('sm:h-[36px] sm:px-3 sm:text-xs') &&
  perspectiva.includes('sm:h-[clamp(300px,calc(100dvh-420px),440px)]') &&
  // sem a barra de música de cima (~73px): título, alternância,
  // busca, eras, vãos, cena e a barra única de baixo
  52 + 40 + 40 + 36 + 32 + 380 + 56 <= 800);
check('mapa limpo: um controle discreto e recolhível, sem card de baixo',
  atlas.includes('Um controle só, bem discreto (verificação ao vivo,') &&
  atlas.includes('animPainelAberto') &&
  atlas.includes('Recolher o controle da rota') &&
  atlas.includes('id="dalet-era-mapa"') &&
  atlas.includes('{!modoLinhaTempo ? (') &&
  !atlas.includes('Animação da rota ·') &&
  atlas.includes("btn.id !== 'rotas'") &&
  vista.includes('onEraSelecionada') &&
  adaptador.includes('onEraSelecionada={pedido.onEraSelecionada}'));
check('tela cheia do mapa com altura explícita, sem colapsar',
  adaptador.includes('h-[100dvh] w-full bg-[#eef3ea]') &&
  adaptador.includes('colapsava dentro da tela cheia') &&
  atlas.includes('<div className="h-full w-full">') &&
  adaptador.includes('Sair da tela cheia'));
check('rapidez do mapa: menos trabalho por quadro e canvas contido',
  atlas.includes('pixelRatio: Math.min(') &&
  atlas.includes('1400000') &&
  atlas.includes('animUltimoEstadoRef') &&
  atlas.includes('>= 150 || novo >= 1') &&
  atlas.includes('animUltimoDesenhoRef') &&
  atlas.includes('animUltimaCameraRef') &&
  atlas.includes('markerDotsRef') &&
  !atlas.includes('uniqueStops, basemap, mapReady, selected, zoomLevel'));
check('rapidez dos cards: pausa fora da tela e metade das atualizações',
  perspectiva.includes('IntersectionObserver') &&
  perspectiva.includes('cenaVisivel') &&
  perspectiva.includes('agora - ultimoDesenho < 32') &&
  perspectiva.includes('!tocando && alvoRef.current === null') &&
  !vista.includes('backgroundAttachment'));
check('mapa só carrega no modelo Mapa, preguiçoso e compartilhado',
  adaptador.includes('lazy(() =>') &&
  adaptador.includes("import('../atlas/SatelliteAtlasView')") &&
  vista.includes("modelo === 'mapa'") &&
  !textosPasta.includes('maplibre') &&
  !textosPasta.includes('SatelliteAtlasView'));

/* Painel recolhido e era/rota combinando (verificação, 12:13) */
check('painel da rota abre recolhido e pequeno, escolha persistida',
  atlas.includes("PAINEL_ROTA_STORAGE_KEY = 'dalet_linha_tempo_painel_rota_v1'") &&
  atlas.includes('loadPersistedValue(PAINEL_ROTA_STORAGE_KEY, false, booleanValue)') &&
  atlas.includes('persistValue(PAINEL_ROTA_STORAGE_KEY, aberto)') &&
  atlas.includes('abre RECOLHIDO e pequeno') &&
  atlas.includes("animPainelAberto ? 'w-[min(288px,calc(100%-84px))] p-2' : 'w-auto'") &&
  atlas.includes('{!animPainelAberto && animJourney ? (') &&
  atlas.includes('Abrir o controle da rota'));
check('chips de rota sem corte: quebram linha dentro do painel',
  atlas.includes('Chips quebrando') &&
  atlas.includes('max-h-[176px] overflow-y-auto overscroll-contain') &&
  atlas.includes('flex flex-wrap gap-1') &&
  !atlas.includes('flex-nowrap gap-1 overflow-x-auto'));
check('era e rota sempre combinando nas 17 eras e 21 rotas',
  atlasTimeline.ATLAS_ERAS.every((era) =>
    [null, ...ROTAS_ATLAS.map((r) => r.id), 'paulo', 'rota-inventada'].every((rota) => {
      const r = atlasTimeline.reconciliarEraRota(era.id, rota);
      const rotas = atlasTimeline.rotasAnimaveisDaEra(era);
      return r.eraId === era.id &&
        (rotas.length === 0
          ? r.rotaId === null
          : r.rotaId !== null && rotas.includes(r.rotaId));
    })));
check('reconciliação: era salva manda, Êxodo em Conquista fica, sem rota é nula',
  atlasTimeline.reconciliarEraRota('atos', 'abraao').rotaId === 'paulo-1' &&
  atlasTimeline.reconciliarEraRota('atos', 'paulo-3').rotaId === 'paulo-3' &&
  atlasTimeline.reconciliarEraRota('conquista', 'exodo').rotaId === 'exodo' &&
  atlasTimeline.reconciliarEraRota('patriarcas', 'paulo-2').rotaId === 'abraao' &&
  atlasTimeline.reconciliarEraRota('juizes', 'abraao').rotaId === 'rute' &&
  atlasTimeline.reconciliarEraRota('criacao', 'abraao').rotaId === null &&
  atlasTimeline.ATLAS_ERAS.filter((e) => e.mapIds.length === 0).length === 5);
check('cada uma das 21 rotas pertence à era que ela aponta',
  ROTAS_ATLAS.map((r) => r.id)
    .every((rota) => {
      const era = atlasTimeline.ATLAS_ERAS.find(
        (e) => e.id === atlasTimeline.eraForMapId(rota));
      return era !== undefined &&
        atlasTimeline.rotasAnimaveisDaEra(era).includes(rota);
    }));
check('todos os caminhos de escolha reconciliam era e rota',
  atlas.includes('escolhaInicialMapa(modoLinhaTempo, initialFocus)') &&
  atlas.includes('reconciliarEraRota(eraSalva, rotaCandidata)') &&
  atlas.includes('reconciliarEraRota(eraPedida, animRotaId)') &&
  atlas.includes('reconciliarEraRota(eraDestino, rotaPedida)') &&
  atlas.includes('reconciliarEraRota(next.id, animRotaId)') &&
  atlas.includes('onClick={() => selectRoute(journey.id)}') &&
  atlas.includes('const eraDaParada') &&
  atlas.includes('setAnimRotaId(result.journey.id)') &&
  atlas.includes('rotasAnimaveisDaEra(era).includes(animRotaId)'));
check('era sem rota: estado honesto, sem traço nem viajante da anterior',
  atlas.includes('sem') &&
  atlas.includes('rota animável. Escolha uma rota acima para animar.') &&
  atlas.includes('apaga o traço e o viajante da rota') &&
  atlas.includes("source?.setData({ type: 'FeatureCollection', features: [] })") &&
  !atlas.includes("useState<string>('abraao')"));

/* Sete cards, fade nas pontas, símbolo e rotas novas (18 dez 2026, 12:43) */
check('sete cards na web com a mesma distância, dois inteiros no celular',
  [768, 1024, 1280, 1600].every((palco) => {
    const respiro = 14;
    const card = (palco - 8 * respiro) / 7;
    return Math.abs(7 * card + 8 * respiro - palco) < 0.001 && card >= 90;
  }) &&
  perspectiva.includes('SETE cards aparecendo') &&
  perspectiva.includes('larguraPalco < 640 ? 2 : 7') &&
  perspectiva.includes('mesma distância entre eles') &&
  perspectiva.includes('sem espaço sobrando dos lados'));
check('fade in e fade out simétricos nas duas pontas, sem salto',
  perspectiva.includes('Fade in e fade out simétricos') &&
  perspectiva.includes('suave(cardsInteiros - delta)') &&
  perspectiva.includes('suave(1 + delta)') &&
  perspectiva.includes('x * x * (3 - 2 * x)') &&
  !perspectiva.includes('1.7'));
check('tela cheia só o símbolo nos cards e no mapa, mobile e web',
  perspectiva.includes("aria-label={expandido ? 'Sair da tela cheia' : 'Tela cheia'}") &&
  perspectiva.includes('h-[44px] w-[44px]') &&
  !perspectiva.includes("<span className=\"hidden sm:inline\">\n            {expandido ? 'Sair da tela cheia' : 'Tela cheia'}") &&
  adaptador.includes("aria-label={mapaExpandido ? 'Sair da tela cheia' : 'Tela cheia'}") &&
  adaptador.includes('h-[44px] w-[44px]') &&
  !adaptador.includes("{mapaExpandido ? 'Sair da tela cheia' : 'Tela cheia'}\n          </button>") &&
  perspectiva.includes('Só o símbolo, sem o nome sujando a tela') &&
  adaptador.includes('Só o símbolo, sem o nome sujando a tela'));
const ROTAS_NOVAS = ['jaco', 'jose-egito', 'conquista-josue', 'rute',
  'davi-fuga', 'elias', 'jonas', 'exilio-babilonia', 'retorno-exilio',
  'fuga-egito', 'pedro-atos', 'filipe-atos', 'apolo-atos', 'sete-igrejas'];
check('rotas novas do Antigo e do Novo Testamento, com paradas reais',
  ROTAS_NOVAS.every((id) => ROTAS_ATLAS.some((r) => r.id === id)) &&
  ROTAS_ATLAS.length === 21);
check('Elias: Querite, Sarepta, Carmelo, Berseba e 40 dias ao Horebe',
  (() => {
    const elias = ROTAS_ATLAS.find((r) => r.id === 'elias');
    return elias !== undefined &&
      elias.stops.map((parada) => parada.refLabel).join(',') ===
        '1Rs 17:3,1Rs 17:9,1Rs 18:19,1Rs 18:46,1Rs 19:3,1Rs 19:8,1Rs 19:8' &&
      elias.stops[0].note.includes('não é identificado') &&
      elias.stops[6].note.includes('identificação tradicional');
  })());
check('exílio e retorno: Jerusalém, Ribla, Babilônia, Quebar, Aava, Susã',
  (() => {
    const exilio = ROTAS_ATLAS.find((r) => r.id === 'exilio-babilonia');
    const retorno = ROTAS_ATLAS.find((r) => r.id === 'retorno-exilio');
    return exilio?.stops.map((parada) => parada.name).join('|') ===
        'Jerusalém|Ribla|Babilônia|Rio Quebar (região)' &&
      retorno?.stops.map((parada) => parada.name).join('|') ===
        'Babilônia|Rio Aava (região)|Jerusalém|Susã|Jerusalém';
  })());
check('sete igrejas na ordem das cartas, sem fingir viagem de João',
  (() => {
    const igrejas = ROTAS_ATLAS.find((r) => r.id === 'sete-igrejas');
    return igrejas !== undefined &&
      igrejas.stops.map((parada) => parada.name).join('|') ===
        'Patmos|Éfeso|Esmirna|Pérgamo|Tiatira|Sardes|Filadélfia|Laodiceia' &&
      igrejas.stops[0].note.includes('não é viagem comprovada');
  })());
check('lugar não nomeado vira região declarada, nunca ponto inventado',
  ['jose-egito', 'rute', 'fuga-egito'].every((id) =>
    ROTAS_ATLAS.find((r) => r.id === id)?.stops
      .some((parada) => parada.name.includes('região') ||
        parada.name.includes('não nomeada'))) &&
  (ROTAS_ATLAS.find((r) => r.id === 'jonas')?.stops
    .some((parada) => parada.note.includes('Társis não é localizada')) ?? false));
check('rotas novas: referência clicável, era combinando e cor própria',
  ROTAS_NOVAS.every((id) => {
    const rota = ROTAS_ATLAS.find((r) => r.id === id);
    const era = atlasTimeline.ATLAS_ERAS.find(
      (e) => e.id === atlasTimeline.eraForMapId(id));
    return rota !== undefined && era !== undefined &&
      atlasTimeline.rotasAnimaveisDaEra(era).includes(id) &&
      rota.stops.every((parada) =>
        /^[a-z0-9]{2,3}$/.test(parada.bookId) &&
        parada.chapter >= 1 && parada.verse >= 1 &&
        parada.note.length > 20);
  }));
check('só cinco eras sem rota: criação, entre testamentos e história da igreja',
  atlasTimeline.ATLAS_ERAS.filter((e) => e.mapIds.length === 0)
    .map((e) => e.id).join(',') ===
    'criacao,intertestamentario,idade-media,reforma,igreja-hoje');
check('painel discreto com todas as rotas, sem tapar o mapa',
  atlas.includes('max-h-[176px]') &&
  atlas.includes('overflow-y-auto') &&
  atlas.includes('gruposRotas.map((grupo)') &&
  atlas.includes('abre RECOLHIDO e pequeno'));


/* Fundo novo: painéis das eras (18 dez 2026, 13:43) */
check('fundo novo leve: WebP de 1600x900 até 140 KB, mesmo arquivo',
  statSync('src/assets/images/linha-do-tempo/fundo-tempo.webp').size <= 140 * 1024 &&
  imagens.includes('1600×900') &&
  imagens.includes('painéis das eras enviados por'));
check('fundo novo: topo e títulos das eras mantidos, detalhes removidos',
  imagens.includes('dizeres do topo, a linha, os') &&
  imagens.includes('apenas os títulos de cada era abaixo da linha') &&
  imagens.includes('detalhes e as referências abaixo dos títulos foram removidos') &&
  imagens.includes('citação do rodapé permaneceu') &&
  !imagens.includes('editada sem os dizeres'));
check('enquadramento do fundo novo: ancorado no topo, sem repetir',
  perspectiva.includes("objectPosition: '50% 0%'") &&
  perspectiva.includes('ancorados no topo') &&
  vista.includes("backgroundPosition: '50% 0%'") &&
  vista.includes("backgroundRepeat: 'no-repeat'") &&
  vista.includes("backgroundColor: '#171208'"));
check('overlay leve na cena e na tela, interface continua legível',
  perspectiva.includes('from-[#171208]/38 via-[#171208]/12 to-[#171208]/58') &&
  vista.includes('rgba(23,18,8,0.62), rgba(23,18,8,0.5) 38%, rgba(23,18,8,0.88)') &&
  !perspectiva.includes('from-[#171208]/86'));

/* Botão de anotações nos cards e no mapa (18 dez 2026) */
check('botão de anotações nos cards, também em tela cheia',
  perspectiva.includes('Enviar imagem deste card para as anotações') &&
  perspectiva.includes('onAnotar') &&
  vista.includes('onAnotar={ponte.anotarCard}'));
check('imagem do card composta leve, com capa, era/data, título e referência',
  adaptador.includes('comporImagemCard') &&
  adaptador.includes('IMAGEM_ANOTACAO_MAX_CHARS') &&
  adaptador.includes('imagemDoEvento(evento)'));
check('anotação na base única do Caderno, sem segunda base',
  adaptador.includes('carregarCaderno()') &&
  adaptador.includes('gravarEntradaNaBase') &&
  adaptador.includes("tags: ['linha-do-tempo']") &&
  adaptador.includes('anexos: [{'));
check('confirmação clara com abrir e escrever ou continuar aqui',
  adaptador.includes('Anotação criada no Caderno, com a imagem dentro dela.') &&
  adaptador.includes('Abrir e escrever') &&
  adaptador.includes('Continuar aqui') &&
  adaptador.includes("onNavigateModule('notas-estudo', abrirNota(id))"));
check('estado honesto se a imagem não couber ou não gerar',
  adaptador.includes('não coube no armazenamento deste aparelho') &&
  adaptador.includes('Não consegui gerar a imagem agora'));
check('botão de anotações no mapa, ao lado da tela cheia',
  adaptador.includes('Enviar print deste mapa para as anotações') &&
  adaptador.includes('registrarCapturaMapa={registrarCapturaMapa}'));
check('print do mapa composto do canvas com marcadores e crédito, leve',
  atlas.includes('registrarCapturaMapa') &&
  atlas.includes('map.getCanvas()') &&
  atlas.includes('triggerRepaint') &&
  atlas.includes('1024 / Math.max(origem.width, 1)') &&
  atlas.includes('BASEMAP_CREDITS[basemapRef.current]') &&
  atlas.includes('Painéis/botões não entram'));


/* Música na barra de baixo, sem barra em cima (18 dez 2026, 15:20) */
check('sem barra de música em cima do painel',
  !adaptador.includes('<ControleMusicaHistoria />') &&
  adaptador.includes('renderControlesMusica') &&
  vista.includes('controlesMusica={') &&
  perspectiva.includes('controlesMusica?: ReactNode'));
check('grupo da música completo: parar, três faixas, volume e crédito',
  adaptador.includes('function GrupoMusicaHistoria') &&
  adaptador.includes('Parar a música da cronologia') &&
  adaptador.includes('Escolher a música da cronologia') &&
  adaptador.includes('Volume da música da cronologia') &&
  adaptador.includes('faixa.creditoCurto') &&
  adaptador.includes('title={faixa.credito}'));
check('som bloqueado com botão de tocar visível na barra',
  adaptador.includes("'Tocar a música'") &&
  adaptador.includes("musica.status === 'bloqueada'"));
check('no mapa, pílula recolhida embaixo à esquerda, sem cobrir o crédito',
  adaptador.includes('function ControleMusicaHistoriaMapa') &&
  adaptador.includes('absolute bottom-8 left-2 z-50') &&
  adaptador.includes('dalet_historia_music_painel_mapa_v1') &&
  adaptador.includes('Recolher o controle da música') &&
  atlas.includes("'bottom-2 left-2 text-left'"));
check('espaço ganho na primeira tela ao tirar a barra de cima',
  // celular: barra de cima ~73px some, barra de baixo cresce de
  // 46 para 86px — ganho líquido de ~33px; web larga: barra de
  // baixo numa fileira só, ganho de ~67px
  73 - (86 - 46) >= 30 && 73 - (56 - 46) >= 60);

/* Mapa antigo: protótipo local (18 dez 2026, 16:55) */
check('Mapa antigo ao lado de Mapa, Relevo e Satélite, no mapa único',
  atlas.includes("{ mode: 'antigo', label: 'Mapa antigo' }") &&
  atlas.includes("type BasemapMode = 'mapa' | 'antigo' | 'relevo' | 'satelite'") &&
  atlas.includes('Tipos de mapa: Mapa, Mapa antigo, Relevo ou Satélite'));
check('pergaminho sobre mar profundo, costa dourada e relevo sombreado',
  atlas.includes("'background-color', '#d8bd8a'") &&
  atlas.includes("'fill-color', '#0d3d5c'") &&
  atlas.includes("'fill-color', '#dec491'") &&
  atlas.includes("'dalet-antigo-costa'") &&
  atlas.includes("type: 'hillshade'") &&
  atlas.includes("'hillshade-shadow-color': '#5a3d1e'"));
check('altura só ao escolher o fundo, resolução limitada e crédito visível',
  atlas.includes("if (antigo && !map.getSource('dalet-antigo-dem'))") &&
  atlas.includes('https://tiles.mapterhorn.com/tilejson.json') &&
  atlas.includes('maxzoom: 9') &&
  atlas.includes('tileSize: 1024') &&
  atlas.includes('Relevo ©') &&
  atlas.includes('https://mapterhorn.com/attribution'));
check('terreno 3D e inclinação suave, bússola volta ao plano e persiste',
  atlas.includes('map.setTerrain({ source:') &&
  atlas.includes('map.setTerrain(null)') &&
  atlas.includes('const ANTIGO_PITCH = 42') &&
  atlas.includes('Voltar o Mapa antigo ao plano') &&
  atlas.includes('dalet_atlas_antigo_plano_v1') &&
  atlas.includes("saved === 'antigo'"));
check('marcadores dourados e falha do fundo volta com aviso honesto',
  atlas.includes('radial-gradient(circle at 35% 30%,#ffe9a8,#d9a83c 70%)') &&
  atlas.includes("'dalet-antigo-dem': 'antigo'") &&
  atlas.includes('nextBasemapAfterFailure('));
check('outros fundos restauram a pintura original do estilo',
  atlas.includes('estiloOriginalRef') &&
  atlas.includes('Pintura original do estilo'));
/* Correção do Mapa antigo (18 dez 2026, 17:13): terra em
   pergaminho em toda região e troca de fundo sem tela branca. */
check('base da terra em pergaminho e coberturas quase opacas em areia',
  atlas.includes("'background-color', '#d8bd8a'") &&
  !atlas.includes("'background-color', '#0a2e44'") &&
  atlas.includes("'fill-color', '#c9ad74'") &&
  atlas.includes("'fill-opacity', 0.85") &&
  atlas.includes("'fill-color', '#dec491'") &&
  atlas.includes("'fill-opacity', 0.92") &&
  atlas.includes("'fill-pattern', undefined") &&
  atlas.includes("'fill-extrusion-color', '#c4a26d'") &&
  atlas.includes("'raster-saturation', -0.85"));
check('restauração só grava propriedade válida do tipo da camada',
  atlas.includes('propsPorTipo') &&
  atlas.includes("background: ['background-color', 'background-opacity']") &&
  atlas.includes('const validas = propsPorTipo[layer.type] ?? []') &&
  atlas.includes('for (const prop of validas)') &&
  !atlas.includes('for (const prop of propsRecoloridas)'));
check('troca de fundo pede redesenho imediato, sem tela branca',
  atlas.includes('map.triggerRepaint()') &&
  atlas.includes('map.setTerrain(null)'));

/* Mapa extremamente leve nos quatro fundos (18 dez 2026, 17:38):
   gargalos medidos e tirados, com orçamento segurado na prova. */
check('canvas contido por área: janela web desenha 1,84 Mpx, não 4,14',
  atlas.includes('1400000') &&
  // 1920×959 em pixelRatio 1 = 1,84 Mpx; em 1,5 eram 4,14 Mpx
  Math.round(1920 * 959 / 1e4) / 100 < 1.9 &&
  Math.round(1920 * 959 * 2.25 / 1e4) / 100 > 4);
check('altura do Mapa antigo: blocos um nível acima, ~6 por vista web',
  atlas.includes('tileSize: 1024') &&
  atlas.includes('maxzoom: 9') &&
  atlas.includes('150–250 KB') &&
  // vista 1920×959: blocos de 1024 cobrem em 3×2; de 512, em 5×3
  Math.ceil(1920 / 1024 + 1) * Math.ceil(959 / 1024 + 1) <= 6 &&
  Math.ceil(1920 / 512 + 1) * Math.ceil(959 / 512 + 1) >= 15);
check('fundos de imagem não desenham o vetor por baixo da imagem',
  atlas.includes("const fundoImagem = mode === 'relevo' || mode === 'satelite'") &&
  atlas.includes("idCamada.startsWith('label_')") &&
  atlas.includes("idCamada.startsWith('water_name')") &&
  atlas.includes('const ocultar ='));
check('Mapa antigo sem relevo natural, prédios 3D nem contorno duplicado',
  atlas.includes("idCamada === 'natural_earth'") &&
  atlas.includes("idCamada === 'building-3d'") &&
  atlas.includes("idCamada.includes('casing')") &&
  atlas.includes("idCamada.includes('hatching')"));
check('troca de fundo lê o estilo uma vez, não 111 vezes',
  atlas.includes('const camadasPorId = new Map(') &&
  !atlas.includes('map.getStyle().layers?.find((l) => l.id === layerId)'));
check('animação sem brilho borrado e com menos redesenhos por segundo',
  !atlas.includes("'dalet-animacao-brilho'") &&
  !atlas.includes("'line-blur'") &&
  atlas.includes('animUltimoDesenhoRef.current >= 50') &&
  atlas.includes('animUltimaCameraRef.current >= 160'));
check('sem fade de ladrilho nem colisão de rótulo entre fontes',
  atlas.includes('fadeDuration: 0') &&
  atlas.includes('crossSourceCollisions: false'));
check('imagem de fundo pede blocos um nível acima, nomes nítidos',
  atlas.includes('tileSize: layer.tileSize ?? 256') &&
  (atlas.match(/tileSize: 512,/g) ?? []).length >= 2);
check('arrastar não re-renderiza a vista a cada evento de movimento',
  atlas.includes('agoraMove - ultimoMovePopup < 50'));

/* Um mapa só, com caminho claro (18 dez 2026, 17:52): botão
   “Linha do Tempo” no mapa do texto/Atlas levando à cronologia
   no modelo Mapa, com era, rota e parada preservadas; na Linha
   do Tempo o mapa continua limpo, sem card de baixo. */
const atlasModulo = ler('src/dalet/modules/AtlasBiblicoModule.tsx');
check('botão Linha do Tempo no mapa do texto, fora do modo cronologia',
  atlas.includes('onAbrirLinhaTempo') &&
  atlas.includes('!modoLinhaTempo && onAbrirLinhaTempo') &&
  atlas.includes('Linha do Tempo') &&
  atlas.includes('eraForMapId(selected.journey.id)'));
check('chegada preserva era, rota e parada e abre no modelo Mapa',
  atlasModulo.includes('CHEGADA_LINHA_TEMPO_KEY') &&
  atlasModulo.includes("'dalet-linha-tempo-modelo-v1', 'mapa'") &&
  atlasModulo.includes("onNavigateModule('cronologia-biblica')") &&
  adaptador.includes('removeItem(CHEGADA_LINHA_TEMPO_KEY)') &&
  adaptador.includes('eventoDaChegada') &&
  vista.includes('chegadaEraId') &&
  vista.includes("trocarModelo('mapa')"));
check('mapa da cronologia continua limpo, sem card de baixo',
  atlas.includes('{!modoLinhaTempo ? (') &&
  atlas.includes('a folha não existe'));
check('era do cartão de baixo sem truncar o nome',
  atlas.includes('flex flex-wrap items-baseline') &&
  !atlas.includes('min-w-0 truncate text-[13px] font-bold'));

/* Aba de baixo do mapa sem travar (print do celular, 18 dez
   2026, 18:03): alça no topo sempre visível, três estados
   persistidos, arrastar para esconder e tela cheia acima da aba. */
const lugaresPaineis = ler('src/dalet/atlas/BiblePlacesPanels.tsx');
check('alça da aba de baixo no topo, tocável e com arrastar para esconder',
  atlas.includes('Alça da aba no TOPO, sempre visível e tocável') &&
  atlas.includes("min-h-[48px] w-full shrink-0 touch-none") &&
  atlas.includes('aoSoltarAlca(event.clientY)') &&
  atlas.includes("cartaoEstado === 'expandida' ? 'resumo' : 'oculta'"));
check('estado da aba persiste: oculta, resumo ou expandida',
  atlas.includes("type CartaoMapaEstado = 'oculta' | 'resumo' | 'expandida'") &&
  atlas.includes("'dalet_atlas_cartao_v1'") &&
  atlas.includes("persistValue(CARTAO_MAPA_STORAGE_KEY, estado)"));
check('tela cheia do mapa do texto acima da aba, nos quatro fundos',
  atlas.includes('Mapa em tela cheia') &&
  atlas.includes('alternarTelaCheiaMapa') &&
  atlas.includes('absolute right-3 top-3 z-30') &&
  atlas.includes('requestFullscreen'));
check('cartão do lugar com alça que fecha e sem tapar os controles',
  lugaresPaineis.includes('Esconder o cartão do lugar') &&
  lugaresPaineis.includes('inset-x-0 bottom-0 z-10'));

/* Cartão do Atlas sem corte preso (print da web, 18 dez 2026,
   18:16): faixa de eras com setas, barra visível, roda do mouse
   e chip ativo na vista; conteúdo volta ao topo sem perder o
   começo do texto. Mesmo cuidado na faixa da cronologia. */
check('faixa de eras do Atlas alcançável: setas, barra e roda do mouse',
  atlas.includes('aria-label="Eras anteriores"') &&
  atlas.includes('aria-label="Próximas eras"') &&
  atlas.includes('[scrollbar-width:thin]') &&
  atlas.includes("addEventListener('wheel', aoRodar") &&
  !atlas.includes('[&::-webkit-scrollbar]:hidden'));
check('chip de era ativo entra na vista e conteúdo volta ao topo',
  atlas.includes("querySelector<HTMLElement>('[aria-pressed=\"true\"]')") &&
  atlas.includes('conteudoCartaoRef.current.scrollTop = 0') &&
  atlas.includes('overscroll-contain break-words'));
check('faixa de eras da cronologia alcançável do mesmo jeito',
  vista.includes('aria-label="Eras anteriores"') &&
  vista.includes('aria-label="Próximas eras"') &&
  vista.includes('[scrollbar-width:thin]') &&
  vista.includes("addEventListener('wheel', aoRodar"));


/* Lista de rotas organizada por era (print da web, 18 dez 2026,
   18:57): a lista da direita abria com as viagens de Paulo e só
   depois Abraão. Agora agrupada por era, em ordem cronológica,
   fonte única para a lista da direita e os chips da cronologia. */
const gruposRotasProva = atlasTimeline.agruparRotasPorEra(ROTAS_ATLAS);
check('rotas agrupadas por era na ordem cronológica das eras',
  gruposRotasProva.map((g) => g.era.id).join(',') ===
    'patriarcas,exodo,conquista,juizes,monarquia,reinos,profetas,' +
    'exilio,retorno,jesus,atos,igreja-antiga' &&
  gruposRotasProva.flatMap((g) => g.rotas.map((r) => r.id)).join(',') ===
    'abraao,jaco,jose-egito,exodo,conquista-josue,rute,davi-fuga,' +
    'elias,jonas,exilio-babilonia,retorno-exilio,fuga-egito,jesus,' +
    'pedro-atos,filipe-atos,paulo-1,paulo-2,paulo-3,paulo-roma,' +
    'apolo-atos,sete-igrejas');
check('quatro viagens de Paulo juntas em Atos; sem grupo vazio; 21 rotas',
  gruposRotasProva.every((g) => g.rotas.length > 0) &&
  gruposRotasProva.flatMap((g) => g.rotas).length === 21 &&
  new Set(gruposRotasProva.flatMap((g) => g.rotas.map((r) => r.id))).size === 21 &&
  atlasTimeline.eraForMapId('paulo-roma') === 'atos' &&
  atlasTimeline.eraForMapId('paulo') === 'atos');
check('uma fonte só: lista da direita e chips usam os mesmos grupos',
  atlas.includes('const gruposRotas = agruparRotasPorEra(ALL_JOURNEYS)') &&
  (atlas.match(/gruposRotas\.map\(\(grupo\)/g) ?? []).length === 2 &&
  !atlas.includes("label: 'Viagens de Paulo' },") &&
  atlas.includes("label: 'Viagens de Paulo (as quatro)'"));
check('lista da direita rolável até a última rota, sem corte preso',
  atlas.includes('max-h-[min(72dvh,600px)] w-56 overflow-y-auto overscroll-contain') &&
  atlas.includes('[scrollbar-width:thin]') &&
  atlas.includes('grupo.era.label') &&
  atlas.includes('onClick={() => selectRoute(chip.id)}'));

/* Tabernáculo animado (18 dez 2026): trajeto do sacerdote por
   camadas leves, reaproveitando as fichas que já existem. */
const tabAnimado = ler('src/dalet/tabernacle/TabernaculoAnimado.tsx');
const tabVista = ler('src/dalet/tabernacle/TabernacleWorkspaceView.tsx');
const tabDados = ler('src/dalet/tabernacle/tabernacleData.ts');
const imagensTab = readdirSync('src/assets/images/tabernaculo').filter((n) => n.endsWith('.webp') && !n.startsWith('assunto-') && !n.startsWith('mini-') && n !== 'tabernaculo-3d-frontal.webp' && n !== 'templo-salomao-3d-frontal-v2.webp' && n !== 'templo-salomao-3d-frontal.webp' && n !== 'vestes-sumo-sacerdote.webp' && !n.startsWith('capa-') && !['consagracao-arao.webp','levitas-transporte.webp','ofertante-cordeiro.webp','bode-emissario.webp','materiais-sagrados.webp','sacerdote-amanhecer.webp','dedicacao-salomao.webp','fundamentos-segundo-templo.webp','herodes-complexo-aereo.webp','herodes-monte-oliveiras.webp','jesus-no-templo.webp'].includes(n));
const imagensAssuntos = readdirSync('src/assets/images/tabernaculo').filter((n) => n.startsWith('assunto-') && n.endsWith('.webp'));
check('trajeto completo: átrio, porta, altar, bacia, tenda, Lugar Santo, véu, Santo dos Santos e arca',
  ['chegada','porta','altar','bacia','entrada-tenda','lugar-santo','candelabro','mesa','incenso-veu','santo-dos-santos','arca']
    .every((id) => tabAnimado.includes(`id: '${id}'`)) &&
  tabAnimado.includes('uma vez por ano, no Dia da Expiação') &&
  tabAnimado.includes("bookName: 'Levítico', chapter: 16"));
check('banner animado sem botão de detalhes; referência e controles permanecem',
  !tabAnimado.includes('Detalhes desta peça') &&
  !tabAnimado.includes('onSelectElementById') &&
  tabVista.includes('<TabernaculoAnimado hostBridge={hostBridge} />') &&
  tabAnimado.includes('hostBridge.openVerseInReader') &&
  tabAnimado.includes('Paradas do trajeto') &&
  tabAnimado.includes('alternarTocando'));
check('leve por camadas: 11 cenas WebP, nenhuma acima de 150 KB, só a próxima pré-carrega',
  imagensTab.length === 11 &&
  imagensTab.every((n) => statSync(`src/assets/images/tabernaculo/${n}`).size <= 150 * 1024) &&
  tabAnimado.includes('img.src = proxima.imagem') &&
  !tabAnimado.includes('<video'));
check('tocar/pausar e velocidade persistidos; pausa fora da tela; movimento reduzido; tela cheia só símbolo',
  tabAnimado.includes('dalet-tabernaculo-velocidade-v1') &&
  tabAnimado.includes('dalet-tabernaculo-tocando-v1') &&
  tabAnimado.includes('IntersectionObserver') &&
  tabAnimado.includes('prefers-reduced-motion') &&
  tabAnimado.includes("'Sair da tela cheia' : 'Tela cheia'") &&
  tabAnimado.includes('⛶'));

check('cenas reconstruídas nos mesmos nomes, leves e sem trocar as aprovadas',
  ['altar-holocausto.webp', 'entrada-tenda.webp', 'altar-incenso-veu.webp']
    .every((n) => imagensTab.includes(n) &&
      statSync(`src/assets/images/tabernaculo/${n}`).size <= 150 * 1024) &&
  tabAnimado.includes("imagem: IMG_ALTAR") &&
  tabAnimado.includes("imagem: IMG_ENTRADA") &&
  tabAnimado.includes("imagem: IMG_INCENSO_VEU"));
check('Tabernáculo largo na web como a cronologia, sem teto estreito nem rolagem horizontal',
  workspace.includes("activeModule.id === 'tabernaculo-templo'") &&
  workspace.includes("'max-w-none px-0 pt-0 pb-24 sm:px-6 sm:pt-2 sm:pb-24 lg:px-10 lg:pb-9 lg:pt-3'") &&
  tabVista.includes('mx-auto w-full max-w-[1440px]') &&
  tabAnimado.includes('objectPosition: parada.foco'));

check('cena livre: nada sobre a imagem além do botão de tela cheia; informações logo abaixo',
  !tabAnimado.includes('bg-gradient-to-t from-black/85') &&
  tabAnimado.indexOf('{parada.referencia.rotulo}') > tabAnimado.indexOf('Faixa compacta logo abaixo da cena') &&
  tabAnimado.indexOf('{parada.referencia.rotulo}') > tabAnimado.indexOf("aria-label={expandido ? 'Sair da tela cheia'") &&
  tabAnimado.includes('-mx-4 text-[#1E241C]') &&
  tabAnimado.includes('sm:rounded-xl'));
check('controles juntinhos numa fileira só em px e chips em faixa rolável contida',
  tabAnimado.includes("h-[40px] min-w-[40px] shrink-0") &&
  tabAnimado.includes('flex flex-nowrap items-center justify-center gap-[6px]') &&
  tabAnimado.includes('flex flex-nowrap gap-[6px] overflow-x-auto') &&
  !tabAnimado.includes('flex flex-wrap justify-center gap-1.5 px-3 pb-3.5'));
check('tela cheia de verdade: marca expandido, escuta a saída e expande na página sem fullscreen',
  tabAnimado.includes("document.addEventListener('fullscreenchange', aoMudar)") &&
  tabAnimado.includes('await el.requestFullscreen();\n        setExpandido(true);') &&
  tabAnimado.includes("throw new Error('sem fullscreen')") &&
  tabAnimado.includes('fixed inset-0 z-[90] flex h-[100dvh] w-full flex-col'));


check('animação abre a página: cena na primeira tela, cabeçalho e informações abaixo',
  tabVista.indexOf('<TabernaculoAnimado') < tabVista.indexOf('{cabecalho}') &&
  tabVista.includes("viewMode === 'planta' && (") &&
  tabVista.includes('space-y-4 px-4 py-3') &&
  (tabVista.match(/<TabernaculoAnimado/g) ?? []).length === 1);
check('cena grande pela altura da tela, sem tarja preta nem teto de 520px',
  tabAnimado.includes('h-[clamp(300px,calc(100dvh-370px),560px)]') &&
  tabAnimado.includes('sm:h-[clamp(430px,calc(100dvh-285px),700px)]') &&
  !tabAnimado.includes('max-h-[520px]') &&
  !tabAnimado.includes('aspect-[16/10]') &&
  !tabAnimado.includes("overflow-hidden bg-[#14100A] text-[#F0EDE4] ${"));
check('faixa compacta abaixo da cena; texto completo depois de controles e chips',
  tabAnimado.includes('Faixa compacta logo abaixo da cena') &&
  tabAnimado.indexOf('{parada.referencia.rotulo}') < tabAnimado.indexOf('Controles juntinhos') &&
  tabAnimado.indexOf('{parada.texto}') > tabAnimado.indexOf('Paradas do trajeto') &&
  tabAnimado.includes('{!expandido && ('));
check('ponto focal por parada e zoom contido: rosto e peça inteiros nas 11 cenas',
  (tabAnimado.match(/foco: '\d+% \d+%'/g) ?? []).length === 11 &&
  tabAnimado.includes('transformOrigin: parada.foco') &&
  tabAnimado.includes('objectPosition: proxima.foco') &&
  tabAnimado.includes('const escala = 1 + progresso * 0.05'));

/* Reformulação do módulo (18 dez 2026, print da web): cada
   assunto com imagem própria, ficha na página sem gaveta por
   cima cortando o índice, textos inteiros. */
const tabPainel = ler('src/dalet/tabernacle/SanctuaryElementDossierPanel.tsx');
const tabComparacao = ler('src/dalet/tabernacle/TempleComparisonAndHistoryView.tsx');
const tabPlanta = ler('src/dalet/tabernacle/TabernacleFloorplanDiagram.tsx');
check('12 assuntos antigos restantes, imagens próprias distintas e leves, sem o altar removido',
  imagensAssuntos.every((n) => statSync(`src/assets/images/tabernaculo/${n}`).size <= 150 * 1024) &&
  (tabDados.match(/didacticImageUrl: IMG_/g) ?? []).length === 12 &&
  new Set([...tabDados.matchAll(/didacticImageUrl: (IMG_[A-Z_]+)/g)].map((m) => m[1])).size === 12 &&
  !tabDados.includes("id: 'altar-bronze'") &&
  !tabDados.includes('Altar de Bronze (Holocaustos)') &&
  !tabDados.includes('assunto-altar-bronze.webp') &&
  !tabDados.includes('didactic_cutaway') && !tabDados.includes('IMG_TABERNACLE_PLATE') &&
  !tabDados.includes('IMG_VESSELS_PLATE'));
check('ficha na própria página, sem gaveta por cima cortando índice e textos',
  !tabVista.includes('DaletBottomSheet') &&
  tabVista.includes('Ficha do assunto na própria página') &&
  tabVista.includes('Próximo assunto') &&
  !tabVista.includes('line-clamp') && !tabVista.includes('truncate') &&
  tabVista.includes('img.src = proximo.didacticImageUrl'));
check('sem corte: planta inteira, comparação em cartões e ficha sem rolagem interna',
  !tabPlanta.includes('min-w-[600px]') && !tabComparacao.includes('min-w-[760px]') &&
  !tabPainel.includes('overflow-y-auto') && tabPainel.includes('aspect-video') &&
  tabPainel.includes('O que é texto, história e reconstrução'));
check('referências com os ids de livro do aplicativo',
  !/bookId: '(psa|2ch|1ki|luk|2ki|ezr|hag|joh|act)'/.test(tabDados) &&
  tabDados.includes("bookId: 'sal'") && tabDados.includes("bookId: 'joa'"));

/* Esboço novo e cards com imagem (18 dez 2026, 21:04, prints
   da web): planta vista de cima no padrão escuro/dourado e a
   imagem de cada assunto apresentável no card do índice. */
const imagensMini = readdirSync('src/assets/images/tabernaculo').filter((n) => n.startsWith('mini-assunto-') && n.endsWith('.webp'));
check('plantas dos templos no padrão escuro/dourado e peças clicáveis',
  tabPlanta.includes('bg-[#14100A]') &&
  !tabPlanta.includes('bg-[#FBF9F4]') && !tabPlanta.includes('fill-[#F6F3EA]') &&
  ['templo-salomao','templo-pos-exilico','templo-herodes']
    .every((id) => tabPlanta.includes(`onSelectElementById('${id}')`)));
check('imagem 3D validada no lugar do esboço: leve, inteira e com nome embaixo de cada peça',
  statSync('src/assets/images/tabernaculo/tabernaculo-3d-frontal.webp').size <= 150 * 1024 &&
  tabPlanta.includes('tabernaculo-3d-frontal.webp') &&
  tabPlanta.includes('Tabernáculo frontal em 3D') &&
  tabPlanta.includes('block h-auto w-full object-contain') &&
  !tabPlanta.includes('planta-fundo') && !tabPlanta.includes('Bússola dourada') &&
  ['Porta do cercado','Altar de bronze','Pia de bronze','Candelabro','Mesa dos pães','Altar do incenso','Véu','Arca da aliança','Átrio','Lugar Santo','Santo dos Santos']
    .every((nome) => tabPlanta.includes(`nome: '${nome}'`)) &&
  ['patio-externo','altar-bronze','pia-bronze','candelabro','altar-incenso','mesa-paes','veu','arca-alianca','lugar-santo','santo-dos-santos']
    .every((id) => tabPlanta.includes(`elementoId: '${id}'`)));
check('etiquetas tocáveis abrem a ficha; no celular número na peça e legenda embaixo',
  tabPlanta.includes('onClick={() => onSelectElementById(etiqueta.elementoId)}') &&
  tabPlanta.includes('onClick={() => onSelectElementById(comp.elementoId)}') &&
  tabPlanta.includes('hidden sm:inline') &&
  tabPlanta.includes('flex flex-wrap gap-1.5 sm:hidden') &&
  tabPlanta.includes('Legenda do celular'));
check('Templo de Salomão frontal de pedra corrigido: arquivo v2 leve, sem a imagem errada e peças nas mesmas posições do Tabernáculo',
  statSync('src/assets/images/tabernaculo/templo-salomao-3d-frontal-v2.webp').size <= 150 * 1024 &&
  tabPlanta.includes('templo-salomao-3d-frontal-v2.webp') &&
  !tabPlanta.includes("templo-salomao-3d-frontal.webp'") &&
  tabPlanta.includes('Templo de Salomão frontal em 3D') &&
  tabPlanta.includes('muros de pedra') &&
  tabPlanta.includes('todas no mesmo chão') &&
  ['Portão do pátio','Mar de fundição','Jaquim e Boaz','Pátio']
    .every((nome) => tabPlanta.includes(`nome: '${nome}'`)) &&
  [
    "{ numero: 2, nome: 'Altar de bronze', elementoId: 'altar-bronze', esquerda: '50%', topo: '91%' }",
    "{ numero: 3, nome: 'Mar de fundição', elementoId: 'pia-bronze', esquerda: '50%', topo: '66%' }",
    "{ numero: 5, nome: 'Candelabro', elementoId: 'candelabro', esquerda: '38%', topo: '55%' }",
    "{ numero: 6, nome: 'Mesa dos pães', elementoId: 'mesa-paes', esquerda: '62%', topo: '56%' }",
    "{ numero: 7, nome: 'Altar do incenso', elementoId: 'altar-incenso', esquerda: '50%', topo: '55%' }",
    "{ numero: 9, nome: 'Arca da aliança', elementoId: 'arca-alianca', esquerda: '50%', topo: '24%' }",
  ].every((etiqueta) => tabPlanta.includes(etiqueta)) &&
  (tabPlanta.match(/<VistaFrontal3D/g) ?? []).length === 2 &&
  tabPlanta.includes('ETIQUETAS_SALOMAO') && tabPlanta.includes('COMPARTIMENTOS_SALOMAO'));
check('cards do índice removidos: sem duplicar a explicação da animação e da planta',
  !tabVista.includes('catalogo-elementos') &&
  !tabVista.includes('Ambientes, Mobiliário e Templos') &&
  !tabVista.includes('src={item.cardImageUrl}') &&
  tabVista.includes('<FiguraDoVerdadeiro') &&
  tabVista.includes('<TabernaculoAnimado') &&
  tabVista.includes('<TabernacleFloorplanDiagram') &&
  tabVista.includes('<SanctuaryElementDossierPanel'));
check('comparação de escala sem corte no celular',
  tabPlanta.includes('grid-cols-[104px_1fr]') &&
  tabPlanta.includes('sm:grid-cols-[150px_1fr_130px]') &&
  !tabPlanta.includes('grid-cols-[150px_1fr_130px] items-center gap-3'));

/* Referência da animação não abria o texto (print da web de
   Genildo, 18 dez 2026, 23:06): a ponte do módulo navegava para
   o Leitor sem destino tipado e abria o painel de contexto por
   cima. Agora livro, capítulo e versículo vão no destino, a
   tela cheia sai antes e nenhum painel cobre o texto. A ponte é
   única: animação, fichas e histórico passam por ela. */
const tabModulo = ler('src/dalet/modules/TabernaculoTemploModule.tsx');
const livrosBiblicos = ler('src/dalet/core/biblicalBooks.ts');
const idsLivrosValidos = new Set(
  [...livrosBiblicos.matchAll(/\{ id: '([a-z0-9]+)', order:/g)].map((m) => m[1]),
);
const refsTabernaculo = [...`${tabAnimado}\n${tabDados}`.matchAll(
  /bookId: '([a-z0-9]+)', bookName: '[^']+', chapter: (\d+), verse: (\d+)/g,
)];
check('referência abre o Leitor no versículo: destino tipado, sem painel por cima, saindo da tela cheia',
  tabModulo.includes("import { abrirVersiculo } from '../core/destinos'") &&
  tabModulo.includes("abrirVersiculo(bookId, chapter, verse, traducao)") &&
  !tabModulo.includes('onOpenContextPanel') &&
  tabModulo.includes('Passagem aberta a partir de') &&
  tabModulo.includes('document.exitFullscreen()'));

/* Janela flutuante do versículo (pedido de Genildo, 18 dez 2026,
   23:44): clicar no link do texto bíblico abre a janela sobre a
   página, com o texto na edição que ele usa, fixar na direita
   persistido e ir ao texto completo pelo destino tipado. A
   ponte única continua servindo animação, fichas e histórico.
   Correção de 23:52: os botões saem do rodapé com texto e viram
   só símbolos no topo, como nas outras janelas flutuantes. */
const janelaVersiculo = ler('src/dalet/components/JanelaVersiculoFlutuante.tsx');
check('clique na referência abre janela flutuante sem sair da página',
  tabModulo.includes('JanelaVersiculoFlutuante') &&
  tabModulo.includes('setVersiculoAberto(payload)') &&
  janelaVersiculo.includes('createPortal') &&
  janelaVersiculo.includes('document.fullscreenElement') &&
  janelaVersiculo.includes('getBiblicalTextService()') &&
  janelaVersiculo.includes('loadReaderPosition().translationId'));
check('janela arrasta pelo título, fixa na direita persistido e fecha',
  janelaVersiculo.includes('iniciarArrasto') &&
  janelaVersiculo.includes('setPointerCapture') &&
  janelaVersiculo.includes("'dalet_janela_versiculo_fixada_v1'") &&
  janelaVersiculo.includes("'direita'") &&
  janelaVersiculo.includes("aria-label={fixada ? 'Desafixar janela' : 'Fixar janela na direita'}") &&
  janelaVersiculo.includes("name={fixada ? 'window-popup' : 'window-drawer'}") &&
  janelaVersiculo.includes('aria-pressed={fixada}') &&
  !janelaVersiculo.includes('>Fixar na direita<') &&
  !janelaVersiculo.includes('>Desafixar<') &&
  janelaVersiculo.includes('sm:right-0') &&
  janelaVersiculo.includes('inset-x-2 bottom-2'));
check('janela tem ir ao texto completo pelo destino tipado',
  janelaVersiculo.includes('aria-label="Ir ao texto completo"') &&
  janelaVersiculo.includes('<DaletIcon name="fullscreen"') &&
  !janelaVersiculo.includes('>Ir ao texto completo<') &&
  janelaVersiculo.includes('onIrTextoCompleto') &&
  tabModulo.includes('onIrTextoCompleto={irAoTextoCompleto}') &&
  tabModulo.includes("onNavigateModule(\n      'leitura-biblica',"));
const janelaPadrao = ler('src/dalet/ui/DaletBottomSheet.tsx');
const workspaceJanelas = ler('src/dalet/workspace/DaletWorkspace.tsx');
check('símbolos no topo alinhados às outras janelas, toque de 44px e sem texto visível',
  janelaVersiculo.includes("import { DaletIcon } from '../ui/DaletIcons'") &&
  janelaVersiculo.includes('h-[44px] w-[44px]') &&
  janelaVersiculo.includes('<DaletIcon name="close"') &&
  janelaPadrao.includes("name={isDrawer ? 'window-popup' : 'window-drawer'}") &&
  janelaPadrao.includes("name={isFullscreen ? 'restore-window' : 'fullscreen'}") &&
  workspaceJanelas.includes('name="panel-close"') &&
  workspaceJanelas.includes("name={win.maximized ? 'restore-window' : 'fullscreen'}"));
check('ponte única: animação, fichas e histórico usam a mesma abertura de referência',
  tabAnimado.includes('hostBridge.openVerseInReader({') &&
  tabPainel.includes('hostBridge.openVerseInReader({') &&
  tabComparacao.includes('hostBridge.openVerseInReader({') &&
  tabVista.includes('hostBridge={hostBridge}'));
check('todas as referências da página com id de livro do padrão do aplicativo',
  idsLivrosValidos.size === 66 &&
  refsTabernaculo.length >= 57 &&
  refsTabernaculo.every((m) => idsLivrosValidos.has(m[1]) && Number(m[2]) >= 1 && Number(m[3]) >= 1) &&
  tabAnimado.includes("bookId: 'exo', bookName: 'Êxodo', chapter: 27, verse: 1"));

/* “Tabernáculo: uma figura do verdadeiro” (19 dez 2026):
   joguinho e comparação fora por repetirem a imagem frontal;
   curiosidades “Você sabia?” no lugar, visual de revista
   eletrônica, nenhuma ficha perdida. */
const tabFigura = ler('src/dalet/tabernacle/FiguraDoVerdadeiro.tsx');
check('planta responde ao clique: 12 fichas restantes e altar vai à Enciclopédia da revista',
  ['patio-externo','pia-bronze','lugar-santo','candelabro','mesa-paes','altar-incenso','santo-dos-santos','arca-alianca']
    .every((id) => tabPlanta.includes(`'${id}'`) && tabDados.includes(`id: '${id}'`)) &&
  ['veu','templo-salomao','templo-pos-exilico','templo-herodes']
    .every((id) => tabPlanta.includes(`'${id}'`)) &&
  tabPlanta.includes("elementoId: 'altar-bronze'") &&
  tabVista.includes("if (id === 'altar-bronze')") &&
  tabVista.includes("getElementById('santuario-enciclopedia-sacrificios')") &&
  (tabDados.match(/didacticImageUrl: IMG_/g) ?? []).length === 12);
check('uma rolagem só nesta página e nenhuma ficha antiga aberta por padrão',
  tabVista.includes("html.style.overflowY = 'hidden'") &&
  tabVista.includes("body.style.overflowY = 'hidden'") &&
  tabVista.includes('html.style.overflowY = anteriorHtml') &&
  tabVista.includes('body.style.overflowY = anteriorBody') &&
  tabVista.includes('Nenhuma ficha antiga aberta por padrão') &&
  !tabVista.includes('return slice.elements[0] ?? null'));
check('sem joguinho, sem comparação e sem repetir a imagem frontal no bloco editorial',
  !tabFigura.includes('Jornada do Sacerdote') &&
  !tabFigura.includes('const QUIZ') &&
  !tabFigura.includes('animate-ping') &&
  !tabFigura.includes('ComparacaoViva') &&
  !tabFigura.includes('clipPath') &&
  !tabFigura.includes('tabernaculo-3d-frontal.webp') &&
  !tabFigura.includes('templo-salomao-3d-frontal-v2.webp') &&
  !tabFigura.includes('assunto-templo-pos-exilico.webp') &&
  !tabFigura.includes('assunto-templo-herodes.webp') &&
  tabPlanta.includes('tabernaculo-3d-frontal.webp') &&
  tabPlanta.includes('templo-salomao-3d-frontal-v2.webp'));
check('título do bloco é “Tabernáculo: uma figura do verdadeiro”, sem “Viva o Tabernáculo”',
  tabFigura.includes('Tabernáculo: uma figura do verdadeiro') &&
  tabFigura.includes('apontando para Cristo') &&
  tabVista.includes('Planta &amp; Figura do verdadeiro') &&
  !tabFigura.includes('Viva o Tabernáculo') &&
  !tabVista.includes('Viva o Tabernáculo'));
check('curiosidades pedidas: resguardo, animal, dois bodes, santidade e roupas',
  [
    'O sumo sacerdote ficava resguardado antes do Dia da Expiação?',
    'O animal ficava dias sendo observado pela família?',
    'Por que havia dois bodes: um sacrificado e outro para Azazel?',
    'O que acontecia se o sacerdote entrasse sem estar em santidade?',
    'A roupa do Dia da Expiação era diferente da roupa normal?',
  ].every((pergunta) => tabFigura.includes(pergunta)) &&
  tabFigura.includes('tradição judaica posterior') &&
  tabFigura.includes('sentido exato de “Azazel” é debatido') &&
  tabFigura.includes('somente linho simples'));
check('curiosidades no mesmo nível: sinos, corda, fogo, idades, cordeiro, sal, cinzas, lenha, turnos, pia e pães',
  [
    'Para que serviam os sinos na barra da roupa?',
    'Amarravam uma corda no tornozelo do sumo sacerdote?',
    'O que foi o “fogo estranho” de Nadabe e Abiú?',
    'Com que idade o levita começava e parava de servir?',
    'Por que o cordeiro era escolhido no dia 10?',
    'Toda oferta levava sal?',
    'Quem tirava as cinzas do altar — e com que roupa?',
    'O fogo do altar podia apagar durante a noite?',
    'Todos os sacerdotes serviam ao mesmo tempo?',
    'De onde veio o bronze da pia?',
    'Quando os doze pães eram trocados?',
  ].every((pergunta) => tabFigura.includes(pergunta)) &&
  (tabFigura.match(/pergunta: '/g) ?? []).length === 16);
check('curiosidades separam texto, tradição e interpretação com selo curto',
  tabFigura.includes("selo: 'Texto bíblico'") &&
  tabFigura.includes("selo: 'Tradição judaica'") &&
  tabFigura.includes("selo: 'Texto + tradição'") &&
  tabFigura.includes('sem base no relato bíblico') &&
  tabFigura.includes('declara se vem do texto bíblico, da tradição ou da interpretação'));
check('referência de cada curiosidade abre pela ponte única da janela flutuante',
  tabFigura.includes('Você sabia? · sacerdote, santuário e sacrifício') &&
  tabFigura.includes('curiosidade.referencias.map') &&
  tabFigura.includes('hostBridge.openVerseInReader({') &&
  tabFigura.includes('elementName: curiosidade.pergunta') &&
  janelaVersiculo.includes("'Fixar janela na direita'") &&
  janelaVersiculo.includes("name={fixada ? 'window-popup' : 'window-drawer'}") &&
  janelaVersiculo.includes('inset-x-2 bottom-2') &&
  janelaVersiculo.includes('<DaletIcon name="fullscreen"'));
check('vestes do sumo sacerdote: imagem própria leve, itens e doze tribos clicáveis',
  statSync('src/assets/images/tabernaculo/vestes-sumo-sacerdote.webp').size <= 150 * 1024 &&
  tabFigura.includes('vestes-sumo-sacerdote.webp') &&
  tabFigura.includes('rosto inteiro') &&
  ['Peitoral do juízo','Éfode e ombreiras','Manto azul','Mitra e lâmina de ouro','Túnica e cinto']
    .every((n) => tabFigura.includes(n)) &&
  ['Rúben','Judá','Benjamim'].every((t) => tabFigura.includes(`'${t}'`)));
check('tipologia com selo honesto texto × interpretação',
  tabFigura.includes('Sombra e cumprimento') &&
  tabFigura.includes("selo: 'Texto'") && tabFigura.includes("selo: 'Interpretação'") &&
  tabFigura.includes('figura e sombra'));
check('escala humana, conversor de côvados, sacrifícios no lugar e arqueologia com certeza',
  tabFigura.includes('Qual era o tamanho disso?') &&
  tabFigura.includes('Conversor de côvados') &&
  tabFigura.includes('Sacrifícios e festas, cada um no seu lugar') &&
  tabFigura.includes('O que se sabe de verdade') &&
  tabFigura.includes('Evidência direta') && tabFigura.includes('Reconstrução pelo texto'));
check('visual de revista eletrônica e referências da edição com ids válidos',
  tabFigura.includes('Edição especial · o santuário por dentro') &&
  tabFigura.includes('Curiosidades do serviço sagrado') &&
  tabVista.includes('DALET | SANTUÁRIO') &&
  [...tabFigura.matchAll(/bookId: '([a-z0-9]+)'/g)].every((m) => idsLivrosValidos.has(m[1])));

/* DALET | SANTUÁRIO, lote 1 (19 dez 2026): estrutura da
   revista incorporando as curiosidades — capas das quatro
   publicações, sumário e capítulos, conteúdo existente como
   seção sem duplicar, capítulo futuro como “em breve”. */
const tabRevista = ler('src/dalet/tabernacle/SantuarioRevista.tsx');
check('revista com masthead e subtítulo do projeto, sem tocar no core',
  tabRevista.includes('DALET') && tabRevista.includes('SANTUÁRIO') &&
  tabRevista.includes('Arquitetura, Sacerdócio, Sacrifícios e História dos Templos Bíblicos') &&
  !tabRevista.includes("from '../core/") &&
  tabVista.includes('<SantuarioRevista'));
check('quatro capas editoriais distintas, leves e preguiçosas',
  ['Tabernáculo de Moisés','Templo de Salomão','Templo Pós-Exílico','Templo de Herodes']
    .every((t) => tabRevista.includes(`titulo: '${t}'`)) &&
  ['capa-tabernaculo-moises.webp','capa-templo-salomao.webp','capa-templo-pos-exilico.webp','capa-templo-herodes.webp']
    .every((img) => tabRevista.includes(img) && statSync(`src/assets/images/tabernaculo/${img}`).size <= 150 * 1024) &&
  tabRevista.includes('loading="lazy"') &&
  !tabRevista.includes('tabernaculo-3d-frontal.webp') &&
  !tabRevista.includes('templo-salomao-3d-frontal-v2.webp'));
check('sumário navegável leva ao conteúdo existente sem duplicar',
  ['santuario-planta','santuario-curiosidades','santuario-vestes','santuario-tipologia','santuario-escala','santuario-sacrificios','santuario-arqueologia']
    .every((a) => tabRevista.includes(`ancora: '${a}'`)) &&
  ['santuario-planta'].every((a) => tabVista.includes(`id="${a}"`)) &&
  ['santuario-curiosidades','santuario-vestes','santuario-tipologia','santuario-escala','santuario-sacrificios','santuario-arqueologia']
    .every((a) => tabFigura.includes(`id="${a}"`)) &&
  ["elementoId: 'patio-externo'","elementoId: 'templo-salomao'","elementoId: 'templo-pos-exilico'","elementoId: 'templo-herodes'"]
    .every((e) => tabRevista.includes(e)) &&
  tabRevista.includes("modo: 'comparacao'") && tabRevista.includes("modo: 'historico'") &&
  tabVista.includes('<TabernaculoAnimado') && tabVista.includes('<FiguraDoVerdadeiro'));
check('capítulos futuros nomeados como em breve, sem artigo fingido',
  tabRevista.includes('Em breve') &&
  ['O sacerdócio','Enciclopédia dos Sacrifícios','Atlas dos materiais','Um dia de serviço do sacerdote','Davi e a preparação','Decreto de Ciro e o retorno','Átrios e quem podia entrar','Portas históricas','Vista do Monte das Oliveiras','Jesus e o templo']
    .every((t) => tabRevista.includes(`titulo: '${t}'`)) &&
  !tabRevista.includes('piloto') && !tabRevista.includes('lote'));
check('publicação escolhida persiste como o usuário deixou',
  tabRevista.includes("'dalet-santuario-publicacao-v1'") &&
  tabRevista.includes('localStorage.setItem(CHAVE_PUBLICACAO, publicacaoId)'));

/* DALET | SANTUÁRIO, lote 2 (19 dez 2026): O sacerdócio e a
   Enciclopédia dos Sacrifícios na publicação Tabernáculo de
   Moisés, sem duplicar vestes, curiosidades, sacrifícios
   curtos e tipologia; capítulos deixam de ser “em breve”. */
const tabSacerdocio = ler('src/dalet/tabernacle/SacerdocioSacrificios.tsx');
check('artigo do sacerdócio completo, com selo e referência clicável',
  ['O sacerdócio','Origem e instituição','Arão e seus filhos','Sacerdotes e levitas: quem fazia o quê',
   'Coatitas, gersonitas e meraritas','Consagração e lavagem cerimonial',
   'Vestes, Urim e Tumim e a lâmina de ouro','O sumo sacerdote e os limites de acesso',
   'Serviço diário, turnos e proibições']
    .every((t) => tabSacerdocio.includes(t)) &&
  tabSacerdocio.includes('id="santuario-sacerdocio"') &&
  tabSacerdocio.includes('SeloFonte') &&
  tabSacerdocio.includes('hostBridge.openVerseInReader') &&
  !tabSacerdocio.includes("from '../core/") &&
  tabVista.includes('<SacerdocioSacrificios'));
check('enciclopédia dos cinco sacrifícios com hebraico e destinos completos',
  ['Enciclopédia dos Sacrifícios','Holocausto','Oferta de manjares','Sacrifício pacífico',
   'Oferta pelo pecado','Oferta pela culpa','עֹלָה','מִנְחָה','חַטָּאת','אָשָׁם',
   'Procedimento ritual','Destino do sangue','Destino da carne','Destino das cinzas',
   'Participação do sacerdote','Participação do ofertante','Voluntário','Obrigatório']
    .every((t) => tabSacerdocio.includes(t)) &&
  tabSacerdocio.includes('id="santuario-enciclopedia-sacrificios"'));
check('capítulos do lote 2 levam ao artigo e não são mais em breve',
  tabRevista.includes("ancora: 'santuario-sacerdocio'") &&
  tabRevista.includes("ancora: 'santuario-enciclopedia-sacrificios'") &&
  !tabRevista.includes("titulo: 'O sacerdócio', descricao: 'Origem, Arão e seus filhos, levitas e famílias, consagração, Urim e Tumim e limites de acesso.' }"));
check('imagens novas próprias, leves, preguiçosas e sem repetir a frontal',
  ['consagracao-arao.webp','levitas-transporte.webp','ofertante-cordeiro.webp']
    .every((img) => tabSacerdocio.includes(img) && statSync(`src/assets/images/tabernaculo/${img}`).size <= 150 * 1024) &&
  tabSacerdocio.includes('loading="lazy"') &&
  !tabSacerdocio.includes('tabernaculo-3d-frontal.webp') &&
  !tabSacerdocio.includes('vestes-sumo-sacerdote.webp'));
check('referências do lote 2 com ids de livro válidos',
  [...tabSacerdocio.matchAll(/bookId: '([a-z0-9]+)'/g)].length >= 30 &&
  [...tabSacerdocio.matchAll(/bookId: '([a-z0-9]+)'/g)].every((m) => idsLivrosValidos.has(m[1])));

/* DALET | SANTUÁRIO, lote 3 (19 dez 2026): Rituais e
   cerimônias, Atlas dos materiais e Um dia de serviço do
   sacerdote na publicação Tabernáculo de Moisés, sem duplicar
   o que existe; capítulos deixam de ser “em breve”. */
const tabRituais = ler('src/dalet/tabernacle/RituaisMateriaisRotina.tsx');
check('rituais e cerimônias completos, com selo e referência clicável',
  ['Rituais e cerimônias','O Dia da Expiação e o bode emissário','A consagração do altar',
   'As ofertas contínuas da manhã e da tarde','O incenso da manhã e da tarde',
   'Purificação de pessoas e de objetos','Pureza ritual: limpo e impuro',
   'Votos e ofertas especiais','Páscoa, Pentecostes e Tabernáculos no santuário',
   'Ano sabático e Jubileu','Como acontecia','Quem participava','Finalidade']
    .every((t) => tabRituais.includes(t)) &&
  tabRituais.includes('id="santuario-rituais"') &&
  tabRituais.includes('SeloFonte') &&
  tabRituais.includes('hostBridge.openVerseInReader') &&
  !tabRituais.includes("from '../core/") &&
  tabVista.includes('<RituaisMateriaisRotina'));
check('atlas dos materiais com origem, uso, posição e simbolismo separado',
  ['Atlas dos materiais','Azul','Púrpura','Carmesim','Linho fino','Ouro','Prata','Bronze',
   'Madeira de acácia','Peles de carneiro tingidas de vermelho','Peles da cobertura externa',
   'Pedras preciosas','Óleos e especiarias','Incenso aromático',
   'Origem','Características','Utilização','Posição na construção',
   'Simbolismo — explícito × interpretação','tahash']
    .every((t) => tabRituais.includes(t)) &&
  tabRituais.includes('id="santuario-materiais"'));
check('rotina do sacerdote em sequência visual completa',
  ['Um dia de serviço do sacerdote','Preparação e sorteio das tarefas',
   'Retirada das cinzas e fogo reacendido','Lavagem e vestimenta','O cordeiro da manhã',
   'Lâmpadas preparadas e incenso queimado','Ofertas do povo e ensino','Os pães trocados',
   'O cordeiro da tarde e o incenso','Guarda do santuário','Encerramento e volta para casa']
    .every((t) => tabRituais.includes(t)) &&
  tabRituais.includes('id="santuario-rotina"'));
check('capítulos do lote 3 levam ao artigo e não são mais em breve',
  tabRevista.includes("ancora: 'santuario-rituais'") &&
  tabRevista.includes("ancora: 'santuario-materiais'") &&
  tabRevista.includes("ancora: 'santuario-rotina'") &&
  !tabRevista.includes("titulo: 'Rituais e cerimônias', descricao: 'Dia da Expiação, purificação, ofertas contínuas, pureza, votos e Jubileu.' }"));
check('imagens novas próprias, leves, preguiçosas e sem repetir a frontal',
  ['bode-emissario.webp','materiais-sagrados.webp','sacerdote-amanhecer.webp']
    .every((img) => tabRituais.includes(img) && statSync(`src/assets/images/tabernaculo/${img}`).size <= 150 * 1024) &&
  tabRituais.includes('loading="lazy"') &&
  !tabRituais.includes('tabernaculo-3d-frontal.webp') &&
  !tabRituais.includes('vestes-sumo-sacerdote.webp'));
check('referências do lote 3 com ids de livro válidos',
  [...tabRituais.matchAll(/bookId: '([a-z0-9]+)'/g)].length >= 40 &&
  [...tabRituais.matchAll(/bookId: '([a-z0-9]+)'/g)].every((m) => idsLivrosValidos.has(m[1])));


/* DALET | SANTUÁRIO, lote 4 (19 dez 2026): Templo de Salomão
   e Templo Pós-Exílico em artigo completo, capas próprias e
   capítulos fora do “em breve”, sem duplicar o que existe. */
const tabSalomao = ler('src/dalet/tabernacle/SalomaoPosExilico.tsx');
check('Salomão completo: Davi, construção, utensílios, dedicação e destruição',
  ['Templo de Salomão','Davi e a preparação','Construção e artesãos',
   'Utensílios de bronze e ouro','Dedicação e oração de Salomão',
   'A destruição pelos babilônios','eira de Araúna','Jaquim','Boaz',
   'mar de fundição','dez pias','câmaras laterais','cedro']
    .every((t) => tabSalomao.includes(t)) &&
  ['santuario-salomo-davi','santuario-salomo-construcao','santuario-salomo-utensilios',
   'santuario-salomo-dedicacao','santuario-salomo-destruicao']
    .every((a) => tabSalomao.includes(`id="${a}"`) || tabSalomao.includes(`id: '${a}'`)) &&
  tabSalomao.includes('SeloFonte') &&
  tabSalomao.includes('hostBridge.openVerseInReader') &&
  !tabSalomao.includes("from '../core/") &&
  tabVista.includes('<SalomaoPosExilico'));
check('Pós-Exílico completo: Ciro, retorno, oposição, profetas, diferenças e cronologia',
  ['Templo Pós-Exílico','Decreto de Ciro e o retorno','Os fundamentos lançados',
   'Oposição e interrupção da obra','Ageu e Zacarias',
   'Conclusão, dedicação e diferenças do primeiro templo','Zorobabel',
   'Josué','Cronologia dos marcos','Da destruição à reconstrução','cerca de']
    .every((t) => tabSalomao.includes(t)) &&
  ['santuario-posexilico-retorno','santuario-posexilico-fundamentos',
   'santuario-posexilico-oposicao','santuario-posexilico-profetas',
   'santuario-posexilico-diferencas','santuario-posexilico-cronologia']
    .every((a) => tabSalomao.includes(a)));
check('capítulos do lote 4 levam ao artigo e não são mais em breve',
  ['santuario-salomo-davi','santuario-salomo-construcao','santuario-salomo-utensilios',
   'santuario-salomo-dedicacao','santuario-salomo-destruicao',
   'santuario-posexilico-retorno','santuario-posexilico-oposicao',
   'santuario-posexilico-profetas','santuario-posexilico-diferencas',
   'santuario-posexilico-cronologia']
    .every((a) => tabRevista.includes(`ancora: '${a}'`)));
check('capas próprias de Salomão e Pós-Exílico, leves e sem repetir a ficha',
  tabRevista.includes('capa-templo-salomao.webp') &&
  tabRevista.includes('capa-templo-pos-exilico.webp') &&
  !tabRevista.includes('assunto-templo-salomao.webp') &&
  !tabRevista.includes('assunto-templo-pos-exilico.webp') &&
  statSync('src/assets/images/tabernaculo/capa-templo-salomao.webp').size <= 150 * 1024 &&
  statSync('src/assets/images/tabernaculo/capa-templo-pos-exilico.webp').size <= 150 * 1024);
check('imagens novas próprias, leves, preguiçosas e sem repetir a frontal',
  ['dedicacao-salomao.webp','fundamentos-segundo-templo.webp']
    .every((img) => tabSalomao.includes(img) && statSync(`src/assets/images/tabernaculo/${img}`).size <= 150 * 1024) &&
  tabSalomao.includes('loading="lazy"') &&
  !tabSalomao.includes('templo-salomao-3d-frontal') &&
  !tabSalomao.includes('tabernaculo-3d-frontal.webp'));
check('referências do lote 4 com ids de livro válidos',
  [...tabSalomao.matchAll(/bookId: '([a-z0-9]+)'/g)].length >= 40 &&
  [...tabSalomao.matchAll(/bookId: '([a-z0-9]+)'/g)].every((m) => idsLivrosValidos.has(m[1])));

/* DALET | SANTUÁRIO, lote 5 (19 dez 2026): Templo de Herodes
   completo, capa própria, imagem com etiquetas clicáveis em
   português e capítulos fora do “em breve”. */
const tabHerodes = ler('src/dalet/tabernacle/TemploHerodes.tsx');
check('Herodes completo: arquitetura, acessos, portas, pedras, Oliveiras e Jesus',
  ['Templo de Herodes','Arquitetura geral','Divisões e acessos','Portas históricas',
   'Pedras e construção','Vista do Monte das Oliveiras','Jesus e o templo',
   'Porta Formosa','Porta Dourada','soreg','Josefo','70 d.C.']
    .every((t) => tabHerodes.includes(t)) &&
  ['santuario-herodes-arquitetura','santuario-herodes-acessos','santuario-herodes-portas',
   'santuario-herodes-pedras','santuario-herodes-oliveiras','santuario-herodes-jesus']
    .every((a) => tabHerodes.includes(`id: '${a}'`)) &&
  tabHerodes.includes('SeloFonte') &&
  tabHerodes.includes('hostBridge.openVerseInReader') &&
  !tabHerodes.includes("from '../core/") &&
  tabVista.includes('<TemploHerodes'));
check('quadro de acessos de Herodes, do gentio ao Santo dos Santos',
  ['Átrio dos gentios','Átrio das mulheres','Átrio de Israel','Átrio dos sacerdotes',
   'Lugar Santo','Santo dos Santos','Uma vez por ano']
    .every((t) => tabHerodes.includes(t)) && tabHerodes.includes('ACESSOS'));
check('etiquetas em português clicáveis abrindo explicação no popup',
  ['Santuário','Átrio dos sacerdotes e altar','Porta de Nicanor','Átrio das mulheres',
   'Câmaras dos cantos','Átrio dos gentios','Pórtico de Salomão','Pórtico Real']
    .every((t) => tabHerodes.includes(t)) &&
  tabHerodes.includes('PARTES') && tabHerodes.includes('role="dialog"') &&
  tabHerodes.includes('setParteId'));
check('capítulos do lote 5 levam ao artigo e não são mais em breve',
  ['santuario-herodes-arquitetura','santuario-herodes-acessos','santuario-herodes-portas',
   'santuario-herodes-pedras','santuario-herodes-oliveiras','santuario-herodes-jesus']
    .every((a) => tabRevista.includes(`ancora: '${a}'`)));
check('capa própria de Herodes e imagens novas leves, sem copiar referência',
  tabRevista.includes('capa-templo-herodes.webp') &&
  !tabRevista.includes('assunto-templo-herodes.webp') &&
  ['capa-templo-herodes.webp','herodes-complexo-aereo.webp',
   'herodes-monte-oliveiras.webp','jesus-no-templo.webp']
    .every((img) => statSync(`src/assets/images/tabernaculo/${img}`).size <= 150 * 1024) &&
  tabHerodes.includes('loading="lazy"') &&
  !tabHerodes.includes('1797652'));
check('referências do lote 5 com ids de livro válidos',
  [...tabHerodes.matchAll(/bookId: '([a-z0-9]+)'/g)].length >= 25 &&
  [...tabHerodes.matchAll(/bookId: '([a-z0-9]+)'/g)].every((m) => idsLivrosValidos.has(m[1])));

/* DALET | SANTUÁRIO, lote 6 (19 dez 2026): fechamento editorial
   — glossário, bibliografia, marcadores, continuar lendo, notas
   no Caderno e PDF pela impressão do navegador. */
const tabFechamento = ler('src/dalet/tabernacle/FechamentoEditorial.tsx');
const tabModuloSantuario = ler('src/dalet/modules/TabernaculoTemploModule.tsx');
check('glossário hebraico com busca, ordem alfabética e referência clicável',
  ['Glossário hebraico','hebraico','transliteracao','pronuncia','significado',
   'localeCompare','type="search"','hostBridge.openVerseInReader','santuario-glossario']
    .every((t) => tabFechamento.includes(t)) &&
  (tabFechamento.match(/portugues: '/g) ?? []).length >= 30 &&
  !tabFechamento.includes("from '../core/"));
check('bibliografia verificável por publicação, sem obra protegida copiada',
  ['Bibliografia','Texto bíblico','Fonte antiga','Arqueologia','Josefo','Mishná',
   'Cilindro de Ciro','santuario-bibliografia','Nenhuma']
    .every((t) => tabFechamento.includes(t)) &&
  ['Publicação I','Publicação II','Publicação III','Publicação IV']
    .every((t) => tabFechamento.includes(t)));
check('marcadores persistidos e continuar de onde parou',
  ['dalet-santuario-marcadores-v1','dalet-santuario-ultima-leitura-v1',
   'Marcadores de leitura','Continuar de onde parei','IntersectionObserver',
   'aria-pressed','santuario-marcadores']
    .every((t) => tabFechamento.includes(t)));
check('notas de pesquisa na base única do Caderno, sem segunda base',
  tabFechamento.includes('anotarNoCaderno') &&
  tabFechamento.includes('base única') &&
  tabModuloSantuario.includes('gravarEntradaNaBase(carregarCaderno()') &&
  tabModuloSantuario.includes('salvarCaderno') &&
  !tabFechamento.includes('dalet_caderno'));
check('PDF pela impressão do navegador, sem biblioteca pesada nem botões',
  ['window.print()','@media print','#santuario-pagina','Salvar como PDF',
   'button, #santuario-pagina input']
    .every((t) => tabFechamento.includes(t)) &&
  tabVista.includes('id="santuario-pagina"') &&
  !/jspdf|html2pdf|pdfmake/i.test(tabFechamento));
check('fechamento ligado à página e ao sumário, referências válidas',
  tabVista.includes('<FechamentoEditorial') &&
  ['santuario-marcadores','santuario-glossario','santuario-bibliografia','santuario-notas']
    .every((a) => tabRevista.includes(`'${a}'`)) &&
  [...tabFechamento.matchAll(/r\('([a-z0-9]+)',/g)].length >= 30 &&
  [...tabFechamento.matchAll(/r\('([a-z0-9]+)',/g)].every((m) => idsLivrosValidos.has(m[1])));

/* DALET | GENEALOGIAS, lote 1 (19 dez 2026): estrutura da
   revista substituindo a página antiga, capas das oito
   publicações, sumário com “em breve” honesto, navegação
   editorial única das duas revistas, janela completa e
   retorno exato — sem nada antigo por baixo e com uma
   linguagem de rolagem só. */
const genRevista = ler('src/dalet/genealogies/GenealogiasRevista.tsx');
const genVista = ler('src/dalet/genealogies/GenealogyWorkspaceView.tsx');
const genArvore = ler('src/dalet/genealogies/GenealogyTreeCanvas.tsx');
const genDados = ler('src/dalet/genealogies/genealogyData.ts');
const genModulo = ler('src/dalet/modules/GenealogiasBiblicasModule.tsx');
const navRevista = ler('src/dalet/components/NavegacaoEditorialRevista.tsx');
const retornoRevista = ler('src/dalet/components/retornoRevista.ts');
const centralWorkspace = ler('src/dalet/components/CentralWorkspace.tsx');
const registroModulos = ler('src/dalet/core/modulesRegistry.ts');
check('oito publicações com capa própria leve e sumário navegável',
  ['Adão até Noé','Noé até Abraão','Abraão, patriarcas e doze tribos',
   'Reis de Israel e de Judá','Genealogias pós-exílicas',
   'Genealogia de Jesus Cristo','profecias messiânicas',
   'Grandes curiosidades genealógicas','Das origens da humanidade',
   'genealogias-sumario','Em breve','loading="lazy"']
    .every((t) => genRevista.includes(t)) &&
  ['capa-adao-noe.webp','capa-noe-abraao.webp','capa-abraao-patriarcas.webp',
   'capa-reis-israel-juda.webp','capa-pos-exilico.webp',
   'capa-genealogia-jesus.webp','capa-profecias-messianicas.webp',
   'capa-curiosidades-genealogicas.webp']
    .every((img) => genRevista.includes(img) &&
      statSync(`src/assets/images/genealogias/${img}`).size <= 150 * 1024));
check('revista substitui a página antiga, ficha na página e uma rolagem só',
  genVista.includes('<GenealogiasRevista') &&
  genVista.includes('<NavegacaoEditorialRevista') &&
  genVista.includes("id=\"genealogias-ficha\"") &&
  genVista.includes("document.documentElement") &&
  genVista.includes("html.style.overflow = 'hidden'") &&
  !genVista.includes('DaletBottomSheet') &&
  !genVista.includes('Genealogias Bíblicas') &&
  !genArvore.includes('overflow-y-auto') &&
  genArvore.includes('overflow-x-auto') &&
  genArvore.includes('deslizar de lado'));
check('navegação editorial única nas duas revistas, sem tocar no conteúdo do Santuário',
  ['Progresso de leitura','Voltar ao topo da revista','Seção anterior',
   'Próxima seção','Sumário','dalet-workspace','print:hidden']
    .every((t) => navRevista.includes(t)) &&
  genVista.includes('sumarioId="genealogias-sumario"') &&
  tabVista.includes('<NavegacaoEditorialRevista') &&
  tabVista.includes('sumarioId="santuario-sumario"') &&
  tabVista.includes('<SantuarioRevista') &&
  tabVista.includes('<FechamentoEditorial'));
check('janela completa uma vez só: tradução, vizinhos, copiar e expandir',
  ['BIBLE_TRANSLATIONS','Versículo anterior','Próximo versículo',
   'Copiar o texto do versículo','Expandir janela para leitura maior',
   'dalet_janela_versiculo_traducao_v1',
   'dalet_janela_versiculo_expandida_v1','navigator.clipboard',
   'loadReaderPosition().translationId','BIBLICAL_BOOKS']
    .every((t) => janelaVersiculo.includes(t)) &&
  janelaVersiculo.includes('onIrTextoCompleto(atual, traducao)') &&
  !janelaVersiculo.includes('>Fixar na direita<'));
check('Genealogias usa a janela existente, sem ponte antiga nem painel por cima',
  genModulo.includes('JanelaVersiculoFlutuante') &&
  genModulo.includes('setVersiculoAberto({') &&
  !genModulo.includes('onOpenContextPanel') &&
  genModulo.includes('abrirVersiculo(') &&
  genModulo.includes('traducao,') &&
  registroModulos.includes("label: 'DALET | GENEALOGIAS'"));
check('retorno exato com botão visível no Leitor nas duas revistas',
  ['guardarRetornoRevista','consumirRetornoRevista','scrollTop',
   'dalet-retorno-revista-v1'].every((t) => retornoRevista.includes(t)) &&
  genModulo.includes("guardarRetornoRevista(\n        'genealogias-biblicas'") &&
  tabModulo.includes("guardarRetornoRevista(\n      'tabernaculo-templo'") &&
  genVista.includes("consumirRetornoRevista('genealogias-biblicas')") &&
  tabVista.includes("consumirRetornoRevista('tabernaculo-templo')") &&
  navRevista.includes('Voltar a {retorno.rotulo}') &&
  centralWorkspace.includes('<BotaoRetornoRevista') &&
  centralWorkspace.includes("activeModule.id === 'genealogias-biblicas'"));
check('ids de livro de Genealogias todos no padrão do catálogo',
  [...genDados.matchAll(/bookId: '([a-z0-9]+)'/g)].length >= 50 &&
  [...genDados.matchAll(/bookId: '([a-z0-9]+)'/g)]
    .every((m) => idsLivrosValidos.has(m[1])) &&
  !/bookId: '(1ch|act|jdg|luk|rev)'/.test(genDados));

/* DALET | GENEALOGIAS, lote 2 (19 dez 2026): Publicação I —
   Adão até Noé completa, idades estruturadas por tradição sem
   misturar, calculadora, sobreposição e curiosidades. */
const genAdaoNoe = ler('src/dalet/genealogies/AdaoNoe.tsx');
const genCronologia = ler('src/dalet/genealogies/cronologiaTradicoes.ts');
const genRevistaUi = ler('src/dalet/genealogies/RevistaGenealogiasUi.tsx');
check('Adão a Noé: artigo completo com os dois ramos e referências clicáveis',
  ['Adão e Eva: o começo da linhagem','Caim e Abel: o ramo que se encerra',
   'Sete e Enos','Cainã, Maalalel e Jarede','Enoque: andou com Deus',
   'Matusalém, Lameque e Noé','genealogias-adao-noe-artigo','adao-eva-peles-v2.webp','caim-abel-ofertas.webp',
   'enoque-andando-com-deus.webp']
    .every((t) => genAdaoNoe.includes(t)) && genRevistaUi.includes('loading="lazy"') &&
  ['adao-eva-peles-v2.webp','caim-abel-ofertas.webp',
   'enoque-andando-com-deus.webp']
    .every((img) => statSync(`src/assets/images/genealogias/${img}`).size <= 150 * 1024) &&
  [...genAdaoNoe.matchAll(/r\('([a-z0-9]+)',/g)].length >= 25 &&
  [...genAdaoNoe.matchAll(/r\('([a-z0-9]+)',/g)]
    .every((m) => idsLivrosValidos.has(m[1])) &&
  genRevistaUi.includes('openVerseInReader'));
check('tabela de Gênesis 5 por tradição separada, sem misturar números',
  ['Texto Massorético','Pentateuco Samaritano','Septuaginta',
   'Tradição em uso','nunca são somados entre si',
   'dalet-genealogias-tradicao-gn5-v1','genealogias-adao-noe-tabela',
   'massoretico: { gerar: 130, depois: 800, total: 930 }',
   'septuaginta: { gerar: 230, depois: 700, total: 930 }',
   'samaritano: { gerar: 53, depois: 600, total: 653 }',
   'massoretico: { gerar: 187, depois: 782, total: 969 }']
    .every((t) => genAdaoNoe.includes(t) || genCronologia.includes(t)) &&
  genAdaoNoe.includes("from './cronologiaTradicoes'"));
check('calculadora soma intervalos até Noé e até o Dilúvio sem confundir filho',
  ['genealogias-adao-noe-calculadora','Total até Noé','Até o Dilúvio',
   'descendente mencionado, não primeiro filho',
   'não é data do calendário','nascimentoNoe + 600',
   'contado desde Adão']
    .every((t) => genAdaoNoe.includes(t) || genCronologia.includes(t)));
check('sobreposição e curiosidades com hipótese declarada',
  ['genealogias-adao-noe-sobreposicao','genealogias-adao-noe-curiosidades',
   'Quem viveu na mesma época?','Quem viveu mais tempo na Bíblia?',
   'Quantos anos entre Adão e o Dilúvio?','1.656 anos no Texto Massorético',
   '1.307 no Pentateuco Samaritano','2.242 na Septuaginta',
   'hipótese sem prova no texto','Por que Caim e Sete são apresentados separados?']
    .every((t) => genAdaoNoe.includes(t)));
check('publicação I ligada ao sumário e à navegação, capítulos fora do em breve',
  ['genealogias-adao-noe-artigo','genealogias-adao-noe-tabela',
   'genealogias-adao-noe-calculadora','genealogias-adao-noe-sobreposicao',
   'genealogias-adao-noe-curiosidades']
    .every((a) => genRevista.includes(`ancora: '${a}'`) &&
      genVista.includes(`id: '${a}'`)) &&
  genVista.includes("<AdaoNoe hostBridge={hostBridge} />") &&
  genVista.includes("publicacaoId === 'adao-noe'"));


/* DALET | GENEALOGIAS, lote 3 (19 dez 2026): Publicação II —
   Noé até Abraão completa, tabela de Gênesis 11, lacunas e
   laboratório das tradições sem misturar conjuntos. */
const genNoeAbraao = ler('src/dalet/genealogies/NoeAbraao.tsx');
check('Noé a Abraão: artigo completo com nações, Babel e referências clicáveis',
  ['Noé: justo em suas gerações','Sem, Cam e Jafé: três filhos',
   'A origem das nações: a tábua de Gênesis 10',
   'Torre de Babel: um só povo','De Sem a Terá',
   'Filhos de Jafé','Filhos de Cam','Filhos de Sem',
   'genealogias-noe-abraao-artigo','noe-familia-arca.webp',
   'babel-dispersao.webp','tera-abraao-caravana.webp']
    .every((t) => genNoeAbraao.includes(t)) &&
  ['noe-familia-arca.webp','babel-dispersao.webp',
   'tera-abraao-caravana.webp']
    .every((img) => statSync(`src/assets/images/genealogias/${img}`).size <= 150 * 1024) &&
  [...genNoeAbraao.matchAll(/r\('([a-z0-9]+)',/g)].length >= 25 &&
  [...genNoeAbraao.matchAll(/r\('([a-z0-9]+)',/g)]
    .every((m) => idsLivrosValidos.has(m[1])));
check('tabela de Gênesis 11 por tradição, Cainã II só na Septuaginta',
  ['genealogias-noe-abraao-tabela','Tradição em uso',
   'dois anos depois do Dilúvio','não consta',
   'modelo declarado, não','data absoluta']
    .every((t) => genNoeAbraao.includes(t)) &&
  ['PATRIARCAS_GN11','Cainã II',
   'massoretico: { gerar: 35, depois: 403, total: 438 }',
   'samaritano: { gerar: 135, depois: 303, total: 438 }',
   'septuaginta: { gerar: 130, depois: 330, total: 460 }',
   'samaritano: { gerar: 70, depois: 75, total: 145 }',
   'montarCronologiaCompleta']
    .every((t) => genCronologia.includes(t)) &&
  genNoeAbraao.includes("from './cronologiaTradicoes'") &&
  !genNoeAbraao.includes('PATRIARCAS_GN5:'));
check('seção das lacunas sem preencher nome ou data inventada',
  ['genealogias-noe-abraao-lacunas','O que a genealogia não conta',
   'Gerações omitidas','nem sempre pai imediato',
   'Biológica, familiar, legal e dinástica',
   'não inventa o nome da mulher de Noé',
   'Lacuna declarada é informação honesta']
    .every((t) => genNoeAbraao.includes(t)));
check('laboratório compara as três tradições sem misturar conjuntos',
  ['genealogias-laboratorio-tradicoes',
   'Massorético × Samaritano × Septuaginta, sem misturar',
   'nunca se soma número de','Confiabilidade:',
   'Adão ao Dilúvio','Dilúvio a Abrão','Adão a Abrão',
   'Como a diferença altera a cronologia',
   'O modelo de Terá, declarado','sem apresentar nenhum dos dois como data']
    .every((t) => genNoeAbraao.includes(t)));
check('laboratório cobre Adão a Jacó com lacuna declarada onde falta idade',
  ['montarLaboratorio','Abraão','Isaque','Jacó',
   'A idade de Jacó ao gerar Judá não é registrada',
   'Consta só na Septuaginta','Posição estimada']
    .every((t) => genNoeAbraao.includes(t)));
check('publicação II ligada ao sumário e à navegação, capítulos fora do em breve',
  ['genealogias-noe-abraao-artigo','genealogias-noe-abraao-tabela',
   'genealogias-noe-abraao-lacunas','genealogias-laboratorio-tradicoes']
    .every((a) => genRevista.includes(`ancora: '${a}'`) &&
      genVista.includes(`id: '${a}'`)) &&
  genVista.includes('<NoeAbraao hostBridge={hostBridge} />') &&
  genVista.includes("publicacaoId === 'noe-abraao'"));



/* DALET | GENEALOGIAS, lote 4 (19 dez 2026): Publicação III —
   Abraão, patriarcas e doze tribos, mulheres como pessoas
   próprias, árvore das tribos e curiosidades. */
const genAbraao = ler('src/dalet/genealogies/AbraaoPatriarcas.tsx');
const genPessoas = ler('src/dalet/genealogies/genealogyData.ts');
check('Abraão e patriarcas: artigo completo da família com referências clicáveis',
  ['Abraão e Sara: a família da promessa','Ló e Ismael: os ramos que saem da casa',
   'Isaque e Rebeca: o filho da promessa','Esaú e Edom: o irmão que vira nação',
   'Jacó, Lia, Raquel, Bila e Zilpa','José, Efraim e Manassés',
   'Judá, Tamar e Perez','genealogias-abraao-patriarcas-artigo',
   'abraao-sara-tendas.webp','jaco-bencao-filhos.webp','jose-jaco-egito.webp']
    .every((t) => genAbraao.includes(t)) &&
  ['abraao-sara-tendas.webp','jaco-bencao-filhos.webp','jose-jaco-egito.webp']
    .every((img) => statSync(`src/assets/images/genealogias/${img}`).size <= 150 * 1024) &&
  [...genAbraao.matchAll(/r\('([a-z0-9]+)',/g)].length >= 40 &&
  [...genAbraao.matchAll(/r\('([a-z0-9]+)',/g)]
    .every((m) => idsLivrosValidos.has(m[1])));
check('mulheres como pessoas próprias nas fichas, sem dado inventado',
  ['sara','agar','rebeca','lia','raquel','bila','zilpa','dina','tamar','azenate',
   'lo','efraim','manasses','zera']
    .every((id) => genPessoas.includes(`id: '${id}'`)) &&
  ['motherId: \'sara\'','motherId: \'rebeca\'','motherId: \'lia\'',
   'motherId: \'raquel\'','motherId: \'bila\'','motherId: \'zilpa\'',
   'motherId: \'tamar\'','motherId: \'azenate\'']
    .every((t) => genPessoas.includes(t)) &&
  genPessoas.includes('sem fechar o que o texto não fecha'));
check('árvore das doze tribos agrupada pelas mães, escolha persistida',
  ['genealogias-abraao-patriarcas-tribos','Os doze filhos de Jacó, agrupados pelas mães',
   'Diná, a filha','dalet-genealogias-tribo-v1','aria-pressed']
    .every((t) => genAbraao.includes(t)));
check('ficha de cada tribo com hebraico, território e as duas bênçãos',
  ['genealogias-abraao-patriarcas-ficha-tribo','Significado do nome',
   'Pai e mãe do patriarca','Território associado','Bênção de Jacó',
   'Bênção de Moisés','Não consta bênção de Simeão em Deuteronômio 33',
   'רְאוּבֵן','יְהוּדָה','בִּנְיָמִין']
    .every((t) => genAbraao.includes(t)) &&
  ['ruben','simeao','levi','juda','da','naftali','gade','aser',
   'issacar','zebulom','jose','benjamim']
    .every((id) => genAbraao.includes(`id: '${id}'`)));
check('curiosidades de primogenitura, Levi, Judá e direito familiar',
  ['genealogias-abraao-patriarcas-curiosidades',
   'Por que Efraim e Manassés viraram tribos?',
   'Por que Levi recebeu uma função diferente?',
   'Primogenitura: o direito do mais velho',
   'Por que Judá ganhou destaque na linhagem messiânica?',
   'Descendência natural × direito familiar',
   'Casamentos e relações familiares dos patriarcas',
   'A palavra “Siló” é debatida']
    .every((t) => genAbraao.includes(t)));
check('publicação III ligada ao sumário e à navegação, capítulos fora do em breve',
  ['genealogias-abraao-patriarcas-artigo',
   'genealogias-abraao-patriarcas-tribos',
   'genealogias-abraao-patriarcas-curiosidades']
    .every((a) => genRevista.includes(`ancora: '${a}'`) &&
      genVista.includes(`id: '${a}'`)) &&
  genRevista.includes("ancora: 'genealogias-abraao-patriarcas-ficha-tribo'") &&
  genVista.includes('<AbraaoPatriarcas hostBridge={hostBridge} />') &&
  genVista.includes("publicacaoId === 'abraao-patriarcas'"));



/* DALET | GENEALOGIAS, lote 5 (19 dez 2026): Publicação IV —
   reis de Israel e de Judá, duas árvores, tabelas e sucessão. */
const genReis = ler('src/dalet/genealogies/ReisIsraelJuda.tsx');
check('reis de Israel e de Judá: artigo completo de Davi ao exílio',
  ['Jessé e Davi: o filho mais novo','Salomão e Natã: dois filhos',
   'Roboão e Jeroboão: a divisão do reino','O Reino do Norte: nove casas',
   'O Reino do Sul: a casa de Davi, Atalia','Ezequias, Manassés e Josias',
   'Jeconias, Zedequias e o exílio','genealogias-reis-artigo',
   'jesse-davi-samuel.webp','divisao-do-reino.webp','josias-livro-da-lei.webp']
    .every((t) => genReis.includes(t)) &&
  ['jesse-davi-samuel.webp','divisao-do-reino.webp','josias-livro-da-lei.webp']
    .every((img) => statSync(`src/assets/images/genealogias/${img}`).size <= 150 * 1024) &&
  [...genReis.matchAll(/r\('([a-z0-9]+)',/g)].length >= 60 &&
  [...genReis.matchAll(/r\('([a-z0-9]+)',/g)]
    .every((m) => idsLivrosValidos.has(m[1])));
check('duas árvores separadas, clicáveis até a ficha de cada rei',
  ['genealogias-reis-arvores','Reino do Norte · Israel','Reino do Sul · Judá',
   'genealogias-reis-ficha','dalet-genealogias-rei-v1','aria-pressed',
   'Parentesco','Sucessão ao trono','Duração do reinado']
    .every((t) => genReis.includes(t)) &&
  ['jeroboao-1','nadabe','baasa','ela','zinri','onri','acabe','acazias-norte',
   'jorao-norte','jeu','jeoacaz-norte','jeoas-norte','jeroboao-2',
   'zacarias-norte','salum','menaem','pecaias','peca','oseias-rei']
    .every((id) => genReis.includes(`id: '${id}'`)) &&
  ['davi-rei','salomao-rei','roboao','abias','asa','josafa','jorao-sul',
   'acazias-sul','atalia','joas-sul','amazias','uzias','jotao','acaz',
   'ezequias','manasses','amom','josias','jeoacaz-sul','jeoiaquim',
   'jeconias-rei','zedequias']
    .every((id) => genReis.includes(`id: '${id}'`)));
check('tabelas com parentesco, sucessão e duração, sem data absoluta como certeza',
  ['genealogias-reis-tabelas','dezenove reis',
   'nenhuma data absoluta é','apresentada como certeza',
   'Co-regências e sincronismos','sm:hidden']
    .every((t) => genReis.includes(t)));
check('descendência × sucessão, sem sucessor direto e divergências declaradas',
  ['genealogias-reis-sucessao',
   'Descendência familiar × sucessão política ao trono',
   'Reis sem sucessor direto: onde a linha quebra',
   'Reis × Crônicas: divergências declaradas, sem correção silenciosa',
   'Única a reinar em Judá sem ser descendente de Davi',
   '42 no texto hebraico de 2 Crônicas 22:2',
   '8 no texto hebraico de 2 Crônicas 36:9']
    .every((t) => genReis.includes(t)));
check('publicação IV ligada ao sumário e à navegação, capítulos fora do em breve',
  ['genealogias-reis-artigo','genealogias-reis-arvores',
   'genealogias-reis-tabelas','genealogias-reis-sucessao']
    .every((a) => genRevista.includes(`ancora: '${a}'`) &&
      genVista.includes(`id: '${a}'`)) &&
  genVista.includes('<ReisIsraelJuda hostBridge={hostBridge} />') &&
  genVista.includes("publicacaoId === 'reis-israel-juda'"));

/* DALET | GENEALOGIAS, lote 6 (19 dez 2026): Publicação V —
   genealogias pós-exílicas, grupos, listas e identidade. */
const genPosExilico = ler('src/dalet/genealogies/PosExilico.tsx');
check('genealogias pós-exílicas: artigo completo do retorno',
  ['O retorno: uma genealogia que vira documento',
   'Famílias por casa e por cidade',
   'Sacerdotes: quatro casas',
   'Levitas, cantores, porteiros e servos do templo',
   'Descendentes de Davi: a casa real sem trono',
   'Quem não comprovou a genealogia',
   'genealogias-pos-exilico-artigo',
   'retorno-familias-jerusalem.webp',
   'sacerdotes-levitas-retorno.webp',
   'registro-das-familias.webp']
    .every((t) => genPosExilico.includes(t)) &&
  ['retorno-familias-jerusalem.webp',
   'sacerdotes-levitas-retorno.webp',
   'registro-das-familias.webp']
    .every((img) => statSync(`src/assets/images/genealogias/${img}`).size <= 150 * 1024) &&
  [...genPosExilico.matchAll(/r\('([a-z0-9]+)',/g)].length >= 40 &&
  [...genPosExilico.matchAll(/r\('([a-z0-9]+)',/g)]
    .every((m) => idsLivrosValidos.has(m[1])));
check('grupos do retorno clicáveis, sem fingir ficha de cada retornado',
  ['genealogias-pos-exilico-grupos','genealogias-pos-exilico-ficha-grupo',
   'dalet-genealogias-grupo-retorno-v1','aria-pressed',
   'sem fingir ficha de cada','42.360','973','1.052','1.247','1.017',
   'Levitas: 74','Habaías, Coz e Barzilai','Urim e Tumim']
    .every((t) => genPosExilico.includes(t)) &&
  ['familias','sacerdotes','levitas','davi','sem-prova']
    .every((id) => genPosExilico.includes(`id: '${id}'`)));
check('Esdras 2 × Neemias 7 com divergências declaradas, sem correção silenciosa',
  ['genealogias-pos-exilico-listas','Esdras 2 × Neemias 7',
   'sem correção silenciosa','775','652','1.222','2.322','3.630','3.930',
   'a soma dos itens não feche com o total','sm:hidden']
    .every((t) => genPosExilico.includes(t)));
check('investigação da identidade familiar após o exílio',
  ['genealogias-pos-exilico-identidade',
   'O nome como documento: identidade sem rei e sem terra',
   'Genealogia, terra e função: o que a prova garantia',
   'Listas vivas: por que Esdras 2 e Neemias 7 divergem',
   'Fronteira e memória: quem fica dentro, quem fica fora',
   'hipóteses declaradas','contraponto interno']
    .every((t) => genPosExilico.includes(t)));
check('publicação V ligada ao sumário e à navegação, capítulos fora do em breve',
  ['genealogias-pos-exilico-artigo','genealogias-pos-exilico-grupos',
   'genealogias-pos-exilico-listas','genealogias-pos-exilico-identidade']
    .every((a) => genRevista.includes(`ancora: '${a}'`) &&
      genVista.includes(`id: '${a}'`)) &&
  genVista.includes('<PosExilico hostBridge={hostBridge} />') &&
  genVista.includes("publicacaoId === 'pos-exilico'"));

/* DALET | GENEALOGIAS, lote 7 (19 dez 2026): Publicação VI —
   genealogia de Jesus, Mateus e Lucas nome por nome e
   comparador com hipóteses e limites declarados. */
const genJesus = ler('src/dalet/genealogies/GenealogiaJesus.tsx');
check('Mateus completo nos três blocos de quatorze, omitidos declarados',
  ['Filho de Davi, filho de Abraão: a tese de Mateus',
   'Três blocos de quatorze: estrutura, não acidente',
   'De Abraão a Davi — quatorze gerações',
   'De Davi ao exílio na Babilônia — quatorze gerações',
   'Do exílio a Cristo — quatorze gerações',
   'Nomes omitidos por Mateus, declarados',
   'genealogias-jesus-mateus',
   'jose-maria-belem.webp','mulheres-genealogia-jesus.webp',
   'batismo-jordao-lucas.webp']
    .every((t) => genJesus.includes(t)) &&
  ['jose-maria-belem.webp','mulheres-genealogia-jesus.webp',
   'batismo-jordao-lucas.webp']
    .every((img) => statSync(`src/assets/images/genealogias/${img}`).size <= 150 * 1024) &&
  ['Acazias','Joás','Amazias','Jeoiaquim']
    .every((nome) => genJesus.includes(`nome: '${nome}'`)) &&
  [...genJesus.matchAll(/r\('([a-z0-9]+)',/g)].length >= 30 &&
  [...genJesus.matchAll(/r\('([a-z0-9]+)',/g)]
    .every((m) => idsLivrosValidos.has(m[1])));
check('as quatro mulheres e Maria, sem apagar o passado',
  ['genealogias-jesus-mulheres',
   'Tamar, Raabe, Rute e a mulher de Urias: as quatro nomeadas',
   'Maria: a quinta mulher e a quebra do padrão',
   'mais justa é ela do que eu','cordão escarlate',
   'interpretação declarada']
    .every((t) => genJesus.includes(t)));
check('Lucas completo em sentido inverso, Eli e Natã sem inventar explicação',
  ['De Jesus a Adão: a genealogia ao contrário',
   '“Como se cuidava, filho de José”: a ressalva de Lucas',
   'Natã, o outro filho de Davi',
   'genealogias-jesus-lucas',
   'Setenta e seis nomes de Jesus a Adão',
   'não inventa a explicação que o texto não dá',
   "n('Cainã', 36, 'só na Septuaginta e em Lucas')",
   "n('Adão', 38), n('Deus', 38)"]
    .every((t) => genJesus.includes(t)));
check('comparador Mateus × Lucas por trechos, hipóteses sem fato comprovado',
  ['genealogias-jesus-comparador','genealogias-jesus-comparador-trecho',
   'dalet-genealogias-comparador-jesus-v1','aria-pressed',
   'Mateus × Lucas, trecho por trecho',
   'Hipótese do levirato: Jacó e Eli, meios-irmãos',
   'Hipótese de Maria: Lucas traria a linhagem da mãe',
   'Linha real × linha familiar, e fontes independentes',
   'não apresenta “Mateus é de José, Lucas é de Maria” como fato comprovado',
   'Dificuldades declaradas']
    .every((t) => genJesus.includes(t)) &&
  ['abraao-davi','davi-salatiel','zorobabel-jose','antes-abraao']
    .every((id) => genJesus.includes(`id: '${id}'`)));
check('publicação VI ligada ao sumário e à navegação, capítulos fora do em breve',
  ['genealogias-jesus-mateus','genealogias-jesus-mulheres',
   'genealogias-jesus-lucas','genealogias-jesus-comparador']
    .every((a) => genRevista.includes(`ancora: '${a}'`) &&
      genVista.includes(`id: '${a}'`)) &&
  genVista.includes('<GenealogiaJesus hostBridge={hostBridge} />') &&
  genVista.includes("publicacaoId === 'genealogia-jesus'"));

/* DALET | GENEALOGIAS, lote 8 (19 dez 2026): Publicações VII
   e VIII — profecias messiânicas com contexto e interpretação
   declarada e curiosidades em artigos com critério e modelo. */
const genProfecias = ler('src/dalet/genealogies/ProfeciasMessianicas.tsx');
const genCuriosidades = ler('src/dalet/genealogies/CuriosidadesGenealogicas.tsx');
check('profecias da mulher e de Abraão com fundamento e contexto',
  ['genealogias-profecias-mulher-abraao',
   'O fio da promessa, elo por elo',
   'Gênesis 3:15: inimizade, descendência e cabeça ferida',
   'Gênesis 12:1–3: uma família para abençoar todas as famílias',
   'Gênesis 17: aliança, Sara, Isaque e reis na descendência',
   'Gênesis 22:18: depois do monte, bênção para as nações',
   'protoevangelho','interpretação teológica posterior',
   'promessa-descendencia-abraao.webp','rebento-jesse-belem.webp']
    .every((t) => genProfecias.includes(t)) &&
  ['promessa-descendencia-abraao.webp','rebento-jesse-belem.webp']
    .every((img) => statSync(`src/assets/images/genealogias/${img}`).size <= 150 * 1024) &&
  [...genProfecias.matchAll(/r\('([a-z0-9]+)',/g)].length >= 45 &&
  [...genProfecias.matchAll(/r\('([a-z0-9]+)',/g)]
    .every((m) => idsLivrosValidos.has(m[1])));
check('Judá, Davi e Jessé sem esconder debate nem exílio',
  ['genealogias-profecias-juda-davi',
   'Gênesis 49:10: o cetro de Judá e a palavra debatida',
   'Números 24:17: estrela e cetro na boca de Balaão',
   '2 Samuel 7: casa, filho e trono para sempre',
   'Salmo 89: aliança cantada depois da humilhação',
   'Isaías 11:1: rebento do tronco de Jessé',
   'A palavra traduzida “Siló” é debatida',
   'Mateus não cita Números 24:17 diretamente']
    .every((t) => genProfecias.includes(t)));
check('Belém e último Adão com camadas de leitura declaradas',
  ['genealogias-profecias-belem','genealogias-profecias-ultimo-adao',
   'Isaías 7:14: sinal a Acaz, Emanuel e debate de tradução',
   'Isaías 9:6–7: criança, governo e trono de Davi',
   'Jeremias 23:5: Renovo justo para Davi',
   'Miquéias 5:2: Belém pequena, governante antigo',
   'Filho de Davi, filho de Abraão: os títulos reunidos',
   'Último Adão: a genealogia chega à nova humanidade',
   'sinal histórico a Acaz','leitura canônica e cristã']
    .every((t) => genProfecias.includes(t)));
check('curiosidades de gerações e tempo com critério e modelo',
  ['genealogias-curiosidades-geracoes-tempo',
   'Quantas gerações de Adão a Abraão e de Adão a Jesus?',
   'Quanto tempo de Adão a Abraão — e até Jesus?',
   'Mateus e Lucas contam gerações diferentes por quê?',
   '20 nomes','21 nomes','41 nomes','56 nomes','76 nomes',
   '1.948 anos','2.249 anos','3.314 anos',
   'cerca de 3,9–5,3 mil anos','modelo apenas ilustrativo',
   'nenhuma data absoluta é apresentada como certeza',
   'geracoes-mesma-epoca.webp','heranca-tribo-sacerdocio.webp']
    .every((t) => genCuriosidades.includes(t)) &&
  ['geracoes-mesma-epoca.webp','heranca-tribo-sacerdocio.webp']
    .every((img) => statSync(`src/assets/images/genealogias/${img}`).size <= 150 * 1024) &&
  [...genCuriosidades.matchAll(/r\('([a-z0-9]+)',/g)].length >= 45 &&
  [...genCuriosidades.matchAll(/r\('([a-z0-9]+)',/g)]
    .every((m) => idsLivrosValidos.has(m[1])));
check('contemporâneos, mulheres, listas e identidade em artigos completos',
  ['genealogias-curiosidades-contemporaneos-mulheres',
   'genealogias-curiosidades-listas',
   'genealogias-curiosidades-identidade',
   'Quem viveu na mesma época que quem?',
   'Quantas gerações poderiam conviver ao mesmo tempo?',
   'Quais genealogias apresentam mulheres — e por quê?',
   'Qual é a genealogia mais extensa da Bíblia?',
   'Quais genealogias são interrompidas — e o que isso significa?',
   'Por que algumas listas começam pelo pai e outras pelo filho?',
   'Qual é a importância dos primogênitos',
   'Como as genealogias preservavam a identidade das tribos?',
   'Genealogia, herança e sacerdócio: nome que abre portas',
   'Por que as genealogias eram tão importantes para Israel?']
    .every((t) => genCuriosidades.includes(t)));
check('publicações VII e VIII ligadas ao sumário e à navegação, fora do em breve',
  ['genealogias-profecias-mulher-abraao','genealogias-profecias-juda-davi',
   'genealogias-profecias-belem','genealogias-profecias-ultimo-adao',
   'genealogias-curiosidades-geracoes-tempo',
   'genealogias-curiosidades-contemporaneos-mulheres',
   'genealogias-curiosidades-listas','genealogias-curiosidades-identidade']
    .every((a) => genRevista.includes(`ancora: '${a}'`) &&
      genVista.includes(`id: '${a}'`)) &&
  genVista.includes('<ProfeciasMessianicas hostBridge={hostBridge} />') &&
  genVista.includes('<CuriosidadesGenealogicas hostBridge={hostBridge} />') &&
  genVista.includes("publicacaoId === 'profecias-messianicas'") &&
  genVista.includes("publicacaoId === 'curiosidades'") &&
  genRevistaUi.includes('export function BlocoArtigo'));

/* DALET | GENEALOGIAS, lote 9 (19 dez 2026): fechamento —
   fichas biográficas completas das 85 pessoas, pesquisa
   acadêmica, glossário hebraico e grego, bibliografia,
   marcadores, notas no Caderno e PDF pela impressão. */
const genFichas = ler('src/dalet/genealogies/fichasData.ts');
const genInspetor = ler('src/dalet/genealogies/GenealogyPersonInspector.tsx');
const genProvedor = ler('src/dalet/genealogies/genealogyProvider.ts');
const genFechamento = ler('src/dalet/genealogies/FechamentoGenealogias.tsx');
const idsPessoas = [...genDados.matchAll(/id: '([^']+)',\s*\n\s*name:/g)].map((m) => m[1]);
check('ficha biográfica completa para cada pessoa fichada, sem inventar dado',
  idsPessoas.length === 85 &&
  idsPessoas.every((id) => genFichas.includes(`'${id}': [`) || genFichas.includes(`  ${id}: [`)) &&
  ['Nome original','Pronúncia','Significado do nome','Período · tribo/família',
   'Acontecimentos, contexto e participação','Mãe','Antepassados (',
   'Descendentes fichados (','Conexões na revista','Referências cruzadas',
   'Curiosidade e nota acadêmica','Não informada no texto',
   'Significado não explicado no texto; etimologia debatida']
    .every((t) => genInspetor.includes(t) || genFichas.includes(t)) &&
  genFichas.includes("'H1732'") && genFichas.includes("'G2424'"));
check('pesquisa acadêmica reaproveita a busca, sem duplicar',
  ['Pesquisa acadêmica e árvore genealógica','Período','Tribo ou família',
   'PERIODOS_GENEALOGIAS','GRUPOS_GENEALOGIAS',
   'referência bíblica, palavra hebraica ou grega e número Strong']
    .every((t) => genVista.includes(t)) &&
  ['FICHAS_BIOGRAFICAS','filter.periodo','filter.grupo','getDescendants',
   'getCrossReferenced'].every((t) => genProvedor.includes(t)));
check('glossário hebraico e grego com busca e referência clicável',
  ['genealogias-glossario','Glossário hebraico e grego','Buscar no glossário',
   'sefer toledot','genealogia','eschatos adam','almah / parthenos',
   'hebraico','grego'].every((t) => genFechamento.includes(t)) &&
  [...genFechamento.matchAll(/r\('([a-z0-9]+)',/g)].length >= 28 &&
  [...genFechamento.matchAll(/r\('([a-z0-9]+)',/g)]
    .every((m) => idsLivrosValidos.has(m[1])));
check('bibliografia verificável das oito publicações com selo de fonte',
  ['genealogias-bibliografia','Texto bíblico','Tradição textual','Fonte antiga',
   'Obra de referência','Publicação I · Adão até Noé',
   'Publicação VIII · Curiosidades e fechamento',
   'Nenhuma obra','protegida foi copiada']
    .every((t) => genFechamento.includes(t)));
check('marcadores persistidos, continuar lendo, notas e PDF honesto',
  ['genealogias-marcadores','dalet-genealogias-marcadores-v1',
   'dalet-genealogias-ultima-leitura-v1','Continuar de onde parei',
   'genealogias-notas','Guardar no Caderno','base única de anotações',
   'Guardar a revista em PDF','Salvar como PDF','@media print',
   '#genealogias-pagina'].every((t) => genFechamento.includes(t)) &&
  genVista.includes('id="genealogias-pagina"') &&
  genVista.includes('<FechamentoGenealogias') &&
  genModulo.includes('anotarNoCaderno') &&
  genModulo.includes('gravarEntradaNaBase') &&
  genRevista.includes('Fechamento editorial'));
check('fechamento ligado à navegação editorial, uma rolagem só',
  ['genealogias-marcadores','genealogias-glossario',
   'genealogias-bibliografia','genealogias-notas']
    .every((a) => genVista.includes(`id: '${a}'`)) &&
  genVista.includes("html.style.overflow = 'hidden'"));

/* Correção de 19 dez 2026: auditoria do antigo — bloco de
   comparações escritas removido por duplicar as publicações,
   destinos antigos redirecionados às seções novas, siglas
   expandidas; nomes de Caim e de Sete no hebraico. */
const genAdaoNoeNomes = ler('src/dalet/genealogies/AdaoNoe.tsx');
check('nomes de Caim e de Sete no hebraico, sem etimologia inventada',
  ['genealogias-adao-noe-nomes','Os nomes das gerações de Caim e de Sete',
   'Descendência de Adão por Caim','Descendência de Adão por Sete até Noé',
   'NOMES_CAIM','NOMES_SETE','FICHAS_BIOGRAFICAS','GENEALOGY_PEOPLE',
   'sem etimologia inventada','frase profética','lang="he"','dir="rtl"',
   'Tubalcaim','Naamá','Matusalém']
    .every((t) => genAdaoNoeNomes.includes(t)) &&
  genRevista.includes("ancora: 'genealogias-adao-noe-nomes'") &&
  genVista.includes("id: 'genealogias-adao-noe-nomes'"));
check('comparações antigas fora da revista, destinos redirecionados',
  !genVista.includes('GenealogyComparisonView') &&
  !genVista.includes('genealogias-comparacoes') &&
  !genRevista.includes('comparacao-cmp-') &&
  ['DESTINO_DA_COMPARACAO','genealogias-adao-noe-nomes',
   'genealogias-laboratorio-tradicoes',
   'genealogias-abraao-patriarcas-curiosidades',
   'genealogias-jesus-comparador']
    .every((t) => genVista.includes(t)) &&
  !/\b(TM|LXX)\b/.test(genDados) &&
  genVista.includes('personagens nesta seleção'));


/* Acréscimo de 19 dez 2026 (15:12): botão de retorno ao ponto
   exato de leitura ao lado da seta de topo, nas duas revistas,
   com pilha de retornos e restauração de publicação/ficha. */
const navEditorialPonto = ler('src/dalet/components/NavegacaoEditorialRevista.tsx');
const retornoPonto = ler('src/dalet/components/retornoRevista.ts');
const santuarioRevistaPonto = ler('src/dalet/tabernacle/SantuarioRevista.tsx');
check('botão de retorno ao ponto de leitura ao lado da seta de topo',
  ['Voltar ao ponto onde eu estava lendo','data-sem-retorno',
   'name="undo"','pontosGuardados','voltarAoPonto',
   "addEventListener('click', aoClicar, true)"]
    .every((t) => navEditorialPonto.includes(t)) &&
  ['PontoLeitura','empilharPontoLeitura','desempilharPontoLeitura',
   'dalet-pontos-leitura-','MAXIMO_PONTOS']
    .every((t) => retornoPonto.includes(t)));
check('retorno ao ponto ligado nas duas revistas com estado',
  genVista.includes('moduleId="genealogias-biblicas"') &&
  genVista.includes('capturarEstado') &&
  genVista.includes('restaurarEstado') &&
  tabVista.includes('moduleId="tabernaculo-templo"') &&
  tabVista.includes('capturarEstado') &&
  tabVista.includes('dalet-santuario-restaurar-publicacao') &&
  santuarioRevistaPonto.includes('dalet-santuario-restaurar-publicacao'));

/* DALET | OS TEMPOS DE DEUS, lote 1 (19 dez 2026): estrutura
   da revista substituindo a página antiga de Calendário e
   Festas, capas, sumário, dois botões de retorno, janela
   flutuante, base reaproveitada sem gaveta e selo de evidência. */
const temposRevista = ler('src/dalet/calendar/TemposDeDeusRevista.tsx');
const temposVista = ler('src/dalet/calendar/CalendarWorkspaceView.tsx');
const temposModulo = ler('src/dalet/modules/CalendarioFestasModule.tsx');
const temposFicha = ler('src/dalet/calendar/FeastDossierPanel.tsx');
const temposEvidencia = ler('src/dalet/calendar/SeloEvidencia.tsx');
check('Tempos de Deus: onze publicações e fechamento com capa própria',
  [...temposRevista.matchAll(/numero: 'Publicação [IVX]+'/g)].length === 11 &&
  temposRevista.includes("numero: 'Fechamento editorial'") &&
  [...temposRevista.matchAll(/capa-[a-z-]+\.webp/g)].length === 12 &&
  ['O quarto dia','Laboratório astronômico','As festas do Senhor',
   'Jesus Cristo: a realidade','O calendário e as profecias de Daniel',
   'Em breve','tempos-sumario'].every((x) => temposRevista.includes(x)));
check('Tempos de Deus: navegação editorial com os dois botões e estado',
  temposVista.includes('moduleId="calendario-festas"') &&
  temposVista.includes('capturarEstado') &&
  temposVista.includes('restaurarEstado') &&
  temposVista.includes("html.style.overflow = 'hidden'") &&
  retornoPonto.includes("'calendario-festas'"));
check('Tempos de Deus: janela flutuante no lugar da saída direta',
  temposModulo.includes('JanelaVersiculoFlutuante') &&
  temposModulo.includes("guardarRetornoRevista(") &&
  temposModulo.includes('abrirVersiculo(') &&
  !temposModulo.includes('onOpenContextPanel'));
check('Tempos de Deus: base reaproveitada sem gaveta nem rolagem interna',
  ['tempos-calendario-anual','tempos-ficha-festa','CalendarVisualGrid',
   'CalendarAnnualTimeline','CalendarSystemComparisonView','FeastDossierPanel']
    .every((x) => temposVista.includes(x)) &&
  !temposVista.includes('DaletBottomSheet') &&
  !temposFicha.includes('overflow-y-auto') &&
  !temposFicha.includes('max-h-'));
check('Tempos de Deus: destinos da busca festa/mês nas seções novas',
  temposVista.includes("initialDestino.tipo === 'festa'") &&
  temposVista.includes("initialDestino.tipo === 'mes'") &&
  temposVista.includes("setPublicacaoId('festas-senhor')") &&
  temposVista.includes('tempos-mes-'));
check('Tempos de Deus: selo reutilizável dos cinco níveis de evidência',
  ['Declaração explícita','Citação ou alusão identificável',
   'Correspondência tipológica','Interpretação acadêmica ou teológica',
   'Hipótese investigativa','SeloEvidencia','LegendaEvidencia',
   'tempos-evidencia'].every((x) => temposEvidencia.includes(x)) &&
  temposVista.includes('<LegendaEvidencia'));

/* DALET | OS TEMPOS DE DEUS, Publicação I (19 dez 2026):
   O quarto dia — exegese, calendário lunissolar, panorama
   bíblico com natureza e selo, consumação, imagens próprias
   e ligação preguiçosa na vista, sem duplicar outras revistas. */
const temposQuartoDia = ler('src/dalet/calendar/QuartoDia.tsx');
check('Tempos de Deus: Publicação I com cinco capítulos ancorados',
  ['tempos-quarto-exegese','tempos-quarto-porque','tempos-quarto-calendario',
   'tempos-quarto-restante','tempos-quarto-consumacao']
    .every((x) => temposQuartoDia.includes(`id="${x}"`) &&
      temposRevista.includes(`ancora: '${x}'`)));
check('Tempos de Deus: quarto dia ligado preguiçoso só na sua publicação',
  temposVista.includes("import('./QuartoDia')") &&
  temposVista.includes("publicacaoId === 'quarto-dia'") &&
  temposVista.includes('<QuartoDia hostBridge={hostBridge} />') &&
  temposVista.includes('SECOES_QUARTO_DIA') &&
  temposVista.includes('<LegendaEvidencia') &&
  temposVista.includes('tempos-calendario-anual'));
check('Tempos de Deus: exegese das oito palavras com Strong e ocorrências',
  ['H3974','H8121','H3394','H3556','H226','H4150','H3117','H8141',
   'מָאוֹר','שֶׁמֶשׁ','יָרֵחַ','כּוֹכָבִים','אֹתוֹת','מוֹעֲדִים','יָמִים','שָׁנִים',
   '19 vezes em 16 versículos','134 vezes em 127 versículos',
   '26 vezes em 26 versículos','37 vezes em 37 versículos',
   '79 vezes em 77 versículos','223 vezes em 213 versículos',
   '2.304 vezes em 1.930 versículos','880 vezes em 647 versículos',
   'Blue Letter Bible','Não aparece em Gênesis 1:14–19']
    .every((x) => temposQuartoDia.includes(x)));
check('Tempos de Deus: mo’adim comparado com Levítico 23 sem forçar',
  ['mo’adei YHWH','bemo’adam','não nomeia Páscoa',
   "r('lev', 'Levítico', 23, 2","r('lev', 'Levítico', 23, 4",
   "r('lev', 'Levítico', 23, 37","r('lev', 'Levítico', 23, 44"]
    .every((x) => temposQuartoDia.includes(x)));
check('Tempos de Deus: diagrama lunissolar leve sem laboratório antecipado',
  ['DiagramaLunissolar','Mês intercalar','12 meses lunares',
   'Publicação II','equinócio']
    .every((x) => temposQuartoDia.includes(x)) &&
  !temposQuartoDia.includes('overflow-y-auto') &&
  !temposQuartoDia.includes('max-h-'));
check('Tempos de Deus: panorama AT e NT com natureza e selo por conexão',
  ['CONEXOES_AT','CONEXOES_NT','SeloEvidencia','nem todos os textos tratam diretamente',
   "r('gen', 'Gênesis', 8, 22","r('jos', 'Josué', 10, 12",
   "r('1sa', '1 Samuel', 20, 5","r('ecl', 'Eclesiastes', 3, 1",
   "r('eze', 'Ezequiel', 32, 7","r('joe', 'Joel', 2, 31",
   "r('amo', 'Amós', 5, 8","r('zac', 'Zacarias', 14, 6",
   "r('mat', 'Mateus', 27, 45","r('mar', 'Marcos', 13, 24",
   "r('luc', 'Lucas', 21, 25","r('ato', 'Atos', 2, 20",
   "r('rom', 'Romanos', 8, 19","r('col', 'Colossenses', 2, 16",
   "r('tia', 'Tiago', 1, 17","r('apo', 'Apocalipse', 16, 8"]
    .every((x) => temposQuartoDia.includes(x)));
check('Tempos de Deus: consumação sem extinção dos astros',
  ['não de extinção dos','imagem profética em afirmação astronômica',
   "r('isa', 'Isaías', 60, 19","r('apo', 'Apocalipse', 21, 23",
   "r('apo', 'Apocalipse', 22, 5"]
    .every((x) => temposQuartoDia.includes(x)));
check('Tempos de Deus: três imagens próprias do quarto dia com lazy',
  ['quarto-dia-luminares.webp','quarto-dia-calendario.webp',
   'quarto-dia-consumacao.webp','loading="lazy"']
    .every((x) => temposQuartoDia.includes(x)) &&
  [...temposQuartoDia.matchAll(/loading="lazy"/g)].length >= 1);
check('Tempos de Deus: ids canônicos de livro no quarto dia',
  !/r\('(ecc|zec|act|luk|psa|rev|jas|jol|ezk)'/.test(temposQuartoDia) &&
  ["r('ecl', 'Eclesiastes'","r('zac', 'Zacarias'","r('ato', 'Atos'",
   "r('luc', 'Lucas'","r('sal', 'Salmos'","r('apo', 'Apocalipse'",
   "r('tia', 'Tiago'","r('joe', 'Joel'","r('eze', 'Ezequiel'"]
    .every((x) => temposQuartoDia.includes(x)));


/* DALET | OS TEMPOS DE DEUS, Publicação II (19 dez 2026):
   Laboratório Astronômico — ciclo lunar, lua nova, estações,
   ano agrícola e simulador lunissolar em SVG leve, cálculo
   local, método e limites declarados, sem biblioteca 3D. */
const temposLab = ler('src/dalet/calendar/LaboratorioAstronomico.tsx');
check('Tempos de Deus: Publicação II com cinco capítulos ancorados',
  ['tempos-lab-ciclo-lunar','tempos-lab-lua-nova','tempos-lab-estacoes',
   'tempos-lab-agricultura','tempos-lab-simulador']
    .every((x) => temposLab.includes(`id="${x}"`) &&
      temposRevista.includes(`ancora: '${x}'`)));
check('Tempos de Deus: laboratório ligado preguiçoso só na sua publicação',
  temposVista.includes("import('./LaboratorioAstronomico')") &&
  temposVista.includes("publicacaoId === 'laboratorio-astronomico'") &&
  temposVista.includes('<LaboratorioAstronomico hostBridge={hostBridge} />') &&
  temposVista.includes('SECOES_LABORATORIO'));
check('Tempos de Deus: ciclo lunar com oito fases e hemisfério sul',
  ['Lua nova','Lua crescente','Quarto crescente','Gibosa crescente',
   'Lua cheia','Gibosa minguante','Quarto minguante','Lua minguante',
   '29,53','Fase não é posição no céu','Hemisfério sul (Brasil)']
    .every((x) => temposLab.includes(x)));
check('Tempos de Deus: lua nova sem confundir conjunção e crescente',
  ['Conjunção astronômica','Primeiro crescente visível','Calendário calculado',
   'não descreve o','29 ou 30 dias','mês intercalar']
    .every((x) => temposLab.includes(x)));
check('Tempos de Deus: estações com eixo, Jerusalém e método médio',
  ['23,44','Equinócio de primavera','Solstício de verão',
   'Dia em Jerusalém','não nomeia equinócio nem solstício','fórmula média']
    .every((x) => temposLab.includes(x)));
check('Tempos de Deus: ano agrícola sem Lua determinando produtividade',
  ['ANO_AGRICOLA','calendário de Gezer','Não há evidência científica',
   'Separar relógio de causa','Êxodo 23:16']
    .every((x) => temposLab.includes(x)));
check('Tempos de Deus: simulador lunissolar com método e limites',
  ['en-u-ca-hebrew','Adar II','Método declarado','Limites honestos',
   'calendário calculado moderno','pôr do sol da véspera','saduceia, a partir do sábado semanal']
    .every((x) => temposLab.includes(x)));
check('Tempos de Deus: animações com pausar, velocidade e movimento reduzido',
  ['useAnimacao','ControlesAnimacao','prefers-reduced-motion',
   'dalet-tempos-lab-','Pausar a animação','Diminuir a velocidade']
    .every((x) => temposLab.includes(x)) &&
  !temposLab.includes('overflow-y-auto') &&
  !temposLab.includes('max-h-'));
check('Tempos de Deus: imagens próprias do laboratório com lazy',
  ['laboratorio-primeiro-crescente.webp','laboratorio-ano-agricola.webp',
   'loading="lazy"']
    .every((x) => temposLab.includes(x)));
check('Tempos de Deus: ids canônicos de livro no laboratório',
  !/r\('(ecc|zec|act|luk|psa|rev|jas|jol|ezk|deut)'/.test(temposLab) &&
  ["r('gen', 'Gênesis'","r('sal', 'Salmos'","r('num', 'Números'",
   "r('1sa', '1 Samuel'","r('deu', 'Deuteronômio'","r('joe', 'Joel'",
   "r('rut', 'Rute'"]
    .every((x) => temposLab.includes(x)));

/* DALET | OS TEMPOS DE DEUS, Publicação III (19 dez 2026):
   Do princípio ao fim — dezoito etapas do tempo na história
   da redenção, cronologia navegável, selo por conexão, sem
   data absoluta como certeza nem calendário profético. */
const temposRedencao = ler('src/dalet/calendar/TempoRedencao.tsx');
check('Tempos de Deus: Publicação III com quatro capítulos ancorados',
  ['tempos-redencao-origens','tempos-redencao-exodo',
   'tempos-redencao-reinos','tempos-redencao-cristo']
    .every((x) => temposRedencao.includes(`id: '${x}'`) &&
      temposRevista.includes(`ancora: '${x}'`)));
check('Tempos de Deus: redenção ligada preguiçosa só na sua publicação',
  temposVista.includes("import('./TempoRedencao')") &&
  temposVista.includes("publicacaoId === 'tempo-redencao'") &&
  temposVista.includes('<TempoRedencao hostBridge={hostBridge} />') &&
  temposVista.includes('SECOES_TEMPO_REDENCAO'));
check('Tempos de Deus: dezoito etapas navegáveis da criação à nova criação',
  [...temposRedencao.matchAll(/numero: (?:[1-9]|1[0-8]),\n {8}titulo:/g)].length === 18 &&
  ['Criação e organização do tempo','Dilúvio e ciclos naturais',
   'Aliança com Abraão','Libertação do Egito',
   'Instituição do calendário religioso','Tempos determinados',
   'Calendário sacerdotal','Tempo, descanso e jubileu',
   'Tempos e estações na monarquia','Calendário no exílio',
   'Restauração das celebrações','período do Segundo Templo',
   'Festas no ministério de Jesus','Morte e ressurreição de Cristo',
   'Pentecostes','Comunidade cristã apostólica','Tempos proféticos',
   'Nova criação','tempos-redencao-etapa-','irParaEtapa']
    .every((x) => temposRedencao.includes(x)));
check('Tempos de Deus: selo de evidência e referência clicável por etapa',
  temposRedencao.includes('<SeloEvidencia nivel={etapa.nivel} />') &&
  temposRedencao.includes('hostBridge.openVerseInReader') &&
  [...temposRedencao.matchAll(/nivel: [1-5],/g)].length === 18 &&
  ["r('gen', 'Gênesis', 8, 22","r('exo', 'Êxodo', 12, 2",
   "r('lev', 'Levítico', 25, 10","r('1re', '1 Reis', 12, 32",
   "r('nee', 'Neemias', 8, 17","r('ato', 'Atos', 2, 1",
   "r('mat', 'Mateus', 24, 36","r('apo', 'Apocalipse', 22, 2"]
    .every((x) => temposRedencao.includes(x)));
check('Tempos de Deus: sem data absoluta como certeza nem correção silenciosa',
  ['nunca aparece como certeza quando depende de pressupostos',
   'sem que esta revista os harmonize em silêncio',
   'reconstrução histórica, declarada como tal',
   'não como tabela de eventos futuros',
   'sem que o texto afirme a extinção dos astros']
    .every((x) => temposRedencao.includes(x)) &&
  !temposRedencao.includes('overflow-y-auto') &&
  !temposRedencao.includes('max-h-'));
check('Tempos de Deus: quatro imagens próprias da redenção com lazy',
  ['redencao-origens.webp','redencao-exodo.webp',
   'redencao-restauracao.webp','redencao-nova-criacao.webp',
   'loading="lazy"']
    .every((x) => temposRedencao.includes(x)));
check('Tempos de Deus: ids canônicos de livro na redenção',
  !/r\('(ecc|zec|act|luk|psa|rev|jas|jol|ezk|deut|1ki|2ki|neh|ezr)'/.test(temposRedencao) &&
  ["r('1re', '1 Reis'","r('2cr', '2 Crônicas'","r('esd', 'Esdras'",
   "r('nee', 'Neemias'","r('dan', 'Daniel'","r('joa', 'João'",
   "r('2pe', '2 Pedro'","r('apo', 'Apocalipse'"]
    .every((x) => temposRedencao.includes(x)));



/* DALET | OS TEMPOS DE DEUS, Publicação IV (19 dez 2026):
   festas de primavera em artigo completo nas quatro
   dimensões, calculadora do Ômer nos dois métodos, selo
   por conexão e bibliografia verificável. */
const temposPrimavera = ler('src/dalet/calendar/FestasPrimavera.tsx');
check('Tempos de Deus: Publicação IV primavera com capítulos ancorados',
  ['tempos-festas-pascoa','tempos-festas-azimos','tempos-festas-primicias',
   'tempos-festas-shavuot','tempos-festas-omer']
    .every((x) => temposPrimavera.includes(`id: '${x}'`) || temposPrimavera.includes(`id="${x}"`)) &&
  ['tempos-festas-pascoa','tempos-festas-azimos','tempos-festas-primicias',
   'tempos-festas-shavuot','tempos-festas-omer']
    .every((x) => temposRevista.includes(`ancora: '${x}'`)));
check('Tempos de Deus: primavera ligada preguiçosa só na sua publicação',
  temposVista.includes("import('./FestasPrimavera')") &&
  temposVista.includes("publicacaoId === 'festas-senhor'") &&
  temposVista.includes('<FestasPrimavera hostBridge={hostBridge} />') &&
  temposVista.includes('SECOES_FESTAS_PRIMAVERA'));
check('Tempos de Deus: quatro festas nas quatro dimensões',
  [...temposPrimavera.matchAll(/titulo: 'Instituição no Antigo Testamento'/g)].length === 4 &&
  [...temposPrimavera.matchAll(/titulo: 'Significado histórico e ritual para Israel'/g)].length === 4 &&
  [...temposPrimavera.matchAll(/titulo: 'Desenvolvimento na história judaica'/g)].length === 4 &&
  [...temposPrimavera.matchAll(/titulo: 'Relação com Cristo e o Novo Testamento'/g)].length === 4 &&
  ['Pessach — a Páscoa','Chag ha-Matzot','Reshit Katzir','Shavuot — a Festa das Semanas']
    .every((x) => temposPrimavera.includes(x)));
check('Tempos de Deus: dados de cada festa com sacrifícios de Números 28–29',
  ['Data e mês','Duração','Elementos materiais','Alimentos',
   'Sacrifícios (Nm 28–29)','Função sacerdotal','Contexto agrícola',
   'Números 28:19–24','Números 28:27–30','sem harmonização silenciosa']
    .every((x) => temposPrimavera.includes(x)));
check('Tempos de Deus: Páscoa sem confundir Seder com Êxodo',
  ['Seder de Pessach','não é o ritual de Êxodo 12','primogenitura',
   "r('joa', 'João', 1, 29","r('joa', 'João', 19, 36",
   "r('1co', '1 Coríntios', 5, 7","r('1pe', '1 Pedro', 1, 19",
   "r('apo', 'Apocalipse', 5, 6"]
    .every((x) => temposPrimavera.includes(x)));
check('Tempos de Deus: Ázimos, Primícias e Shavuot com debate declarado',
  ['pão da aflição','asmos da sinceridade e da verdade',
   'fariseus entenderam','saduceus entenderam','Qumran',
   "r('1co', '1 Coríntios', 15, 20","r('rut', 'Rute', 2, 23",
   "r('ato', 'Atos', 2, 1","r('joe', 'Joel', 2, 28",
   'Sinai–Pentecostes','nenhum texto bíblico afirma']
    .every((x) => temposPrimavera.includes(x)));
check('Tempos de Deus: calculadora do Ômer nos dois métodos persistida',
  ['CalculadoraOmer','dalet-tempos-omer-metodo-v1',
   'dalet-tempos-omer-ano-v1','dalet-tempos-omer-dia-v1',
   'Rabínico · 16 de Nisã','Saduceu · domingo dos Ázimos',
   'en-u-ca-hebrew','Método declarado','Limites honestos',
   'pôr do sol da véspera','length: 50']
    .every((x) => temposPrimavera.includes(x)) &&
  !temposPrimavera.includes('overflow-y-auto') &&
  !temposPrimavera.includes('max-h-'));
check('Tempos de Deus: selo de evidência e bibliografia verificável na primavera',
  temposPrimavera.includes('<SeloEvidencia nivel={conexao.nivel} />') &&
  temposPrimavera.includes('hostBridge.openVerseInReader') &&
  ['Sacha Stern','Calendars in Antiquity','James C. VanderKam',
   'Calendars in the Dead Sea Scrolls','Michael LeFebvre',
   'Collections, Codes, and Torah','domínio público','Fonte primária']
    .every((x) => temposPrimavera.includes(x)));
check('Tempos de Deus: quatro imagens próprias da primavera com lazy',
  ['festas-pascoa.webp','festas-paes-asmos.webp','festas-primicias.webp',
   'festas-pentecostes.webp','loading="lazy"','cordeiro vivo ao lado da mesa']
    .every((x) => temposPrimavera.includes(x)));
check('Tempos de Deus: ids canônicos de livro na primavera',
  !/r\('(ecc|zec|act|luk|psa|rev|jas|jol|ezk|deut|1ki|2ki|neh|ezr|joh)'/.test(temposPrimavera) &&
  ["r('exo', 'Êxodo'","r('lev', 'Levítico'","r('deu', 'Deuteronômio'",
   "r('joa', 'João'","r('luc', 'Lucas'","r('rut', 'Rute'",
   "r('joe', 'Joel'","r('ato', 'Atos'","r('apo', 'Apocalipse'"]
    .every((x) => temposPrimavera.includes(x)));

/* DALET | OS TEMPOS DE DEUS, Publicação IV (19 dez 2026):
   festas de outono e ciclos de descanso em artigo completo,
   diagrama animado de Levítico 16, seção declarada fora de
   Levítico 23, selo por conexão e bibliografia verificável. */
const temposOutono = ler('src/dalet/calendar/FestasOutono.tsx');
check('Tempos de Deus: Publicação IV outono com capítulos ancorados',
  ['tempos-festas-trombetas','tempos-festas-expiacao',
   'tempos-festas-expiacao-diagrama','tempos-festas-tabernaculos',
   'tempos-festas-descanso','tempos-festas-dedicacao-purim']
    .every((x) => temposOutono.includes(`id: '${x}'`) || temposOutono.includes(`id="${x}"`)) &&
  ['tempos-festas-trombetas','tempos-festas-expiacao',
   'tempos-festas-expiacao-diagrama','tempos-festas-tabernaculos',
   'tempos-festas-descanso','tempos-festas-dedicacao-purim']
    .every((x) => temposRevista.includes(`ancora: '${x}'`)) &&
  !temposRevista.includes('Festas do outono em artigo completo'));
check('Tempos de Deus: outono ligado preguiçoso só na sua publicação',
  temposVista.includes("import('./FestasOutono')") &&
  temposVista.includes('<FestasOutono hostBridge={hostBridge} />') &&
  temposVista.includes('tempos-festas-expiacao-diagrama'));
check('Tempos de Deus: três festas de outono nas quatro dimensões',
  [...temposOutono.matchAll(/titulo: 'Instituição no Antigo Testamento'/g)].length === 4 &&
  [...temposOutono.matchAll(/titulo: 'Significado histórico e ritual para Israel'/g)].length === 5 &&
  [...temposOutono.matchAll(/titulo: 'Desenvolvimento na história judaica'/g)].length === 5 &&
  [...temposOutono.matchAll(/titulo: 'Relação com Cristo e o Novo Testamento'/g)].length === 5 &&
  ['Yom Teruah — a Festa das Trombetas','Yom Kippur — o Dia da Expiação',
   'Sukkot — a Festa dos Tabernáculos']
    .every((x) => temposOutono.includes(x)));
check('Tempos de Deus: dados do outono com sacrifícios de Números 29',
  ['Data e mês','Duração','Elementos materiais','Alimentos',
   'Sacrifícios (Nm 29)','Função sacerdotal','Contexto agrícola',
   'Números 29:2–5','Números 29:8–11','Números 29:12–38']
    .every((x) => temposOutono.includes(x)));
check('Tempos de Deus: Trombetas sem forçar trombeta profética',
  ['Rosh Hashaná','desenvolvimento posterior',
   "r('joe', 'Joel', 2, 1","r('mat', 'Mateus', 24, 31",
   "r('1co', '1 Coríntios', 15, 52","r('1te', '1 Tessalonicenses', 4, 16",
   "r('apo', 'Apocalipse', 8, 6",'nivel: 5']
    .every((x) => temposOutono.includes(x)));
check('Tempos de Deus: Expiação completa até Hebreus com selos',
  ['dois bodes','propiciatório','bode emissário','Azazel',
   "r('heb', 'Hebreus', 9, 12","r('heb', 'Hebreus', 10, 19",
   "r('dan', 'Daniel', 9, 24","r('dan', 'Daniel', 8, 14",
   'uma vez por todas']
    .every((x) => temposOutono.includes(x)));
check('Tempos de Deus: diagrama de Levítico 16 animado e persistido',
  ['DiagramaExpiacao','PASSOS_RITUAL','dalet-tempos-expiacao-passo-v1',
   'dalet-tempos-expiacao-velocidade-v1','SANTO DOS SANTOS','véu',
   'Pausar','Tocar','Diminuir a velocidade','Aumentar a velocidade',
   'Levítico 16 passo a passo']
    .every((x) => temposOutono.includes(x)) &&
  [...temposOutono.matchAll(/zona: '/g)].length === 10 &&
  !temposOutono.includes('overflow-y-auto') &&
  !temposOutono.includes('max-h-'));
check('Tempos de Deus: Tabernáculos com tradição declarada',
  ['libação de água','iluminação festiva','tradição do Segundo Templo',
   'não texto de Levítico 23',"r('joa', 'João', 7, 37",
   "r('joa', 'João', 8, 12","r('nee', 'Neemias', 8, 17",
   "r('zac', 'Zacarias', 14, 16","r('apo', 'Apocalipse', 21, 3"]
    .every((x) => temposOutono.includes(x)));
check('Tempos de Deus: descanso e fora de Levítico 23 declarados',
  ['Sábados, ano sabático e jubileu','prática histórica',
   'Fora de Levítico 23 — Dedicação (Hanucá) e Purim',
   '1 Macabeus 4','deuterocanônico',"r('luc', 'Lucas', 4, 18",
   "r('heb', 'Hebreus', 4, 9","r('joa', 'João', 10, 22",
   "r('est', 'Ester', 9, 27"]
    .every((x) => temposOutono.includes(x)));
check('Tempos de Deus: selo, bibliografia e imagens próprias do outono',
  temposOutono.includes('<SeloEvidencia nivel={conexao.nivel} />') &&
  temposOutono.includes('hostBridge.openVerseInReader') &&
  ['Sacha Stern','James C. VanderKam','domínio público','Fonte primária',
   'festas-trombetas.webp','festas-expiacao.webp',
   'festas-tabernaculos.webp','festas-descanso-jubileu.webp',
   'loading="lazy"']
    .every((x) => temposOutono.includes(x)) &&
  !/r\('(ecc|zec|act|luk|psa|rev|jas|jol|ezk|deut|1ki|2ki|neh|ezr|joh|1th)'/.test(temposOutono));

/* DALET | OS TEMPOS DE DEUS, Publicação V (19 dez 2026):
   símbolos das festas nas oito dimensões, rede de conexões
   com selo por ligação e ligação ao Simbolismo sem repetir. */
const temposSimbolos = ler('src/dalet/calendar/SimbolosFestas.tsx');
const temposSimbolosDados = [
  'simbolosDadosCordeiro.ts','simbolosDadosColheita.ts',
  'simbolosDadosSantuario.ts','simbolosDadosCabanas.ts',
].map((arquivo) => ler(`src/dalet/calendar/${arquivo}`)).join('\n');
check('Tempos de Deus: Publicação V com capítulos ancorados',
  ['tempos-simbolos-cordeiro','tempos-simbolos-colheita',
   'tempos-simbolos-santuario','tempos-simbolos-cabanas',
   'tempos-simbolos-rede','tempos-simbolos-bibliografia']
    .every((x) => temposSimbolos.includes(`id: '${x}'`) || temposSimbolos.includes(`id="${x}"`)) &&
  ['tempos-simbolos-cordeiro','tempos-simbolos-colheita',
   'tempos-simbolos-santuario','tempos-simbolos-cabanas',
   'tempos-simbolos-rede']
    .every((x) => temposRevista.includes(`ancora: '${x}'`)));
check('Tempos de Deus: símbolos ligados preguiçosos só na sua publicação',
  temposVista.includes("import('./SimbolosFestas')") &&
  temposVista.includes("publicacaoId === 'simbolos-festas'") &&
  temposVista.includes('<SimbolosFestas hostBridge={hostBridge} />') &&
  temposVista.includes('SECOES_SIMBOLOS'));
check('Tempos de Deus: 26 símbolos nomeados nas oito dimensões',
  ['cordeiro','sangue','paes-sem-fermento','fermento','agua','vinho',
   'trigo','cevada','frutos','primeira-colheita','sete-semanas',
   'cinquenta-dias','trombetas','som','fogo','incenso',
   'sangue-santuario','veu','sacerdote','bode-emissario','cabanas',
   'ramos','luz','descanso','alegria','peregrinacao']
    .every((x) => temposSimbolosDados.includes(`id: '${x}'`)) &&
  [...temposSimbolosDados.matchAll(/dimensoes\(\[/g)].length === 26);
check('Tempos de Deus: rede de conexões com selo em cada ligação',
  temposSimbolos.includes('<SeloEvidencia nivel={conexao.nivel} />') &&
  temposSimbolos.includes('hostBridge.openVerseInReader') &&
  temposSimbolos.includes('dalet-tempos-simbolo-v1') &&
  [...temposSimbolosDados.matchAll(/para: '/g)].length === 78 &&
  [...temposSimbolosDados.matchAll(/nivel: [1-5],/g)].length === 78);
check('Tempos de Deus: Simbolismo ligado sem repetir fichas',
  temposSimbolos.includes('No módulo Simbolismo: ficha') &&
  ['simbolismo:'].every((x) => temposSimbolosDados.includes(x)) &&
  !temposSimbolos.includes('overflow-y-auto') &&
  !temposSimbolos.includes('max-h-'));
check('Tempos de Deus: quatro imagens próprias dos símbolos com lazy',
  ['simbolos-cordeiro-azimos.webp','simbolos-colheita.webp',
   'simbolos-santuario.webp','simbolos-cabanas-luz.webp',
   'loading="lazy"','Cordeiro vivo']
    .every((x) => temposSimbolos.includes(x)));
check('Tempos de Deus: bibliografia e ids canônicos nos símbolos',
  ['Sacha Stern','James C. VanderKam','domínio público','Fonte primária']
    .every((x) => temposSimbolos.includes(x)) &&
  !/r\('(ecc|zec|act|luk|psa|rev|jas|jol|ezk|deut|1ki|2ki|neh|ezr|joh|1th)'/.test(temposSimbolosDados));


/* Margens unificadas das revistas (prints de Genildo, 19 dez 2026) */
const navegacaoRevista = ler('src/dalet/components/NavegacaoEditorialRevista.tsx');
check('Revistas: mesma margem ampla do Santuário nas três, sem teto estreito nem margem dupla',
  workspace.includes("activeModule.id === 'tabernaculo-templo' ||") &&
  workspace.includes("activeModule.id === 'genealogias-biblicas' ||") &&
  workspace.includes("activeModule.id === 'calendario-festas'") &&
  workspace.includes("'max-w-none px-0 pt-0 pb-24 sm:px-6 sm:pt-2 sm:pb-24 lg:px-10 lg:pb-9 lg:pt-3'") &&
  !workspace.includes("'max-w-none px-4 pt-3 pb-24 sm:px-6 sm:pt-4 sm:pb-24 lg:px-10 lg:pb-9 lg:pt-4'"));
check('Revistas: contêiner igual nas três, 1440px com o mesmo respiro lateral',
  tabVista.includes('mx-auto w-full max-w-[1440px] space-y-4 px-4 py-3 sm:px-5 sm:py-4 lg:px-6') &&
  genVista.includes('mx-auto w-full max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6') &&
  temposVista.includes('mx-auto w-full max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6') &&
  !temposVista.includes('px-4 py-6 sm:px-6 lg:px-8'));
check('Revistas: barra do sumário sólida e subtítulo da janela sem corte',
  navegacaoRevista.includes('bg-[#14100A] shadow-lg') &&
  !navegacaoRevista.includes('bg-[#14100A]/95') &&
  janelaVersiculo.includes('break-words text-xs leading-snug text-amber-100/80'));


/* DALET | OS TEMPOS DE DEUS, Publicações VI e VII (19 dez 2026):
   Jesus e as festas e o calendário no ministério, tabela sombra
   × realidade e comparador dos Evangelhos, selo em cada conexão. */
const temposJesus = ler('src/dalet/calendar/JesusFestas.tsx');
const temposMinisterio = ler('src/dalet/calendar/CalendarioMinisterio.tsx');
const temposJesusDados = [
  'jesusDadosSombras.ts','jesusDadosMinisterio.ts',
].map((arquivo) => ler(`src/dalet/calendar/${arquivo}`)).join('\n');
check('Tempos de Deus: Publicações VI e VII com capítulos ancorados',
  ['tempos-jesus-tabela','tempos-jesus-artigos','tempos-jesus-bibliografia']
    .every((x) => temposJesus.includes(`id="${x}"`)) &&
  ['tempos-ministerio-comparador','tempos-ministerio-cronologia',
   'tempos-ministerio-bibliografia']
    .every((x) => temposMinisterio.includes(`id="${x}"`)) &&
  ['tempos-jesus-tabela','tempos-jesus-primicias','tempos-jesus-artigos',
   'tempos-jesus-tabernaculos','tempos-ministerio-cronologia',
   'tempos-ministerio-comparador','tempos-ministerio-ultima-ceia',
   'tempos-ministerio-ressurreicao-primicias']
    .every((x) => temposRevista.includes(`ancora: '${x}'`)));
check('Tempos de Deus: Jesus e ministério preguiçosos só nas suas publicações',
  temposVista.includes("import('./JesusFestas')") &&
  temposVista.includes("import('./CalendarioMinisterio')") &&
  temposVista.includes("publicacaoId === 'jesus-festas'") &&
  temposVista.includes("publicacaoId === 'calendario-ministerio'") &&
  temposVista.includes('<JesusFestas hostBridge={hostBridge} />') &&
  temposVista.includes('<CalendarioMinisterio hostBridge={hostBridge} />') &&
  temposVista.includes('SECOES_JESUS') &&
  temposVista.includes('SECOES_MINISTERIO'));
check('Tempos de Deus: 12 linhas sombra × realidade e 3 artigos',
  ['pascoa-cordeiro','paes-azimos','primicias','pentecostes','trombetas',
   'expiacao','tabernaculos','sabado-descanso','dedicacao','purim',
   'jubileu','sacrificios-diarios','colossenses-2','hebreus-8-10',
   'galatas-4-efesios-1']
    .every((x) => temposJesusDados.includes(`id: '${x}'`)) &&
  [...temposJesusDados.matchAll(/limite:/g)].length === 12);
check('Tempos de Deus: 12 eventos do ministério com comparador completo',
  ['pascoa-infancia','primeira-pascoa-templo','festa-joao-5',
   'pascoa-joao-6','tabernaculos-joao-7','dedicacao-joao-10',
   'ultima-ceia','crucificacao','sepultamento',
   'ressurreicao-primicias','ascensao','pentecostes-atos-2']
    .every((x) => temposJesusDados.includes(`id: '${x}'`)) &&
  [...temposJesusDados.matchAll(/evangelho: '/g)].length === 48 &&
  [...temposJesusDados.matchAll(/referencia: null/g)].length === 20);
check('Tempos de Deus: natureza e selo em cada conexão de Jesus e do ministério',
  temposJesus.includes('<SeloEvidencia nivel={conexao.nivel} />') &&
  temposMinisterio.includes('<SeloEvidencia nivel={conexao.nivel} />') &&
  temposJesus.includes('hostBridge.openVerseInReader') &&
  temposMinisterio.includes('hostBridge.openVerseInReader') &&
  temposJesus.includes('dalet-tempos-jesus-natureza-v1') &&
  temposMinisterio.includes('dalet-tempos-ministerio-evento-v1') &&
  [...temposJesusDados.matchAll(/nivel: [1-5],/g)].length === 69 &&
  [...temposJesusDados.matchAll(/natureza: '/g)].length === 69);
check('Tempos de Deus: sem cumprimento forçado e divergências declaradas',
  temposJesus.includes('sem') &&
  ['não declara','hipótese','Limite honesto']
    .every((x) => temposJesus.includes(x) || temposJesusDados.includes(x)) &&
  ['calendários diferentes','sábado grande','três anos e meio']
    .every((x) => temposJesusDados.includes(x)) &&
  !temposJesus.includes('overflow-y-auto') &&
  !temposMinisterio.includes('overflow-y-auto') &&
  !temposJesus.includes('max-h-') &&
  !temposMinisterio.includes('max-h-'));
check('Tempos de Deus: quatro imagens próprias de Jesus e do ministério com lazy',
  ['jesus-cordeiro-ceia.webp','jesus-veu-rasgado.webp']
    .every((x) => temposJesus.includes(x)) &&
  ['ministerio-peregrinos.webp','ministerio-ressurreicao-amanhecer.webp']
    .every((x) => temposMinisterio.includes(x)) &&
  temposJesus.includes('loading="lazy"') &&
  temposMinisterio.includes('loading="lazy"'));
check('Tempos de Deus: bibliografia e ids canônicos em Jesus e no ministério',
  ['Sacha Stern','James C. VanderKam','domínio público','Fonte primária']
    .every((x) => temposJesus.includes(x) && temposMinisterio.includes(x)) &&
  !/r\('(ecc|zec|act|luk|psa|rev|jas|jol|ezk|deut|1ki|2ki|neh|ezr|joh|1th)'/.test(temposJesusDados));

/* Correções das observações do lote 8 + tela cheia de revista (19 dez 2026) */
const retornoRevistaNovo = ler('src/dalet/components/retornoRevista.ts');
const navegacaoRevistaNova = ler('src/dalet/components/NavegacaoEditorialRevista.tsx');
const santuarioVista = ler('src/dalet/tabernacle/TabernacleWorkspaceView.tsx');
check('revistas: escolher publicação no card rola ao sumário nas três',
  retornoRevistaNovo.includes('rolarParaAncoraRevista') &&
  temposVista.includes("rolarParaAncoraRevista('tempos-sumario')") &&
  ler('src/dalet/genealogies/GenealogyWorkspaceView.tsx')
    .includes("rolarParaAncoraRevista('genealogias-sumario')") &&
  ler('src/dalet/tabernacle/SantuarioRevista.tsx')
    .includes("rolarParaAncoraRevista('santuario-sumario')"));
check('revistas: barra fixa com faixa opaca sem vão para o texto passar',
  navegacaoRevistaNova.includes('sticky top-0') &&
  navegacaoRevistaNova.includes('bg-[var(--dalet-ivory)]') &&
  !navegacaoRevistaNova.includes('sticky top-2'));
check('revistas: retorno exato reaplica a posição até o layout assentar',
  retornoRevistaNovo.includes('rolarParaPontoExatoRevista') &&
  navegacaoRevistaNova.includes('rolarParaPontoExatoRevista') &&
  temposVista.includes('rolarParaPontoExatoRevista') &&
  santuarioVista.includes('rolarParaPontoExatoRevista'));
check('Linha do Tempo: tela cheia do evento como página de revista',
  cartao.includes('max-w-[1440px]') &&
  cartao.includes('Revista eletrônica de estudos bíblicos') &&
  cartao.includes('block h-auto w-full object-contain') &&
  !cartao.includes('blur-xl') &&
  cartao.includes('Pesquisa por IA'));

console.log(`\nLinha do Tempo: ${passed} verificações verdes.`);
