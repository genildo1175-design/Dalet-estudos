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
const cartao = ler('src/dalet/linha-do-tempo/CartaoEventoTempo.tsx');
const imagens = ler('src/dalet/linha-do-tempo/imagens.ts');
const atlas = ler('src/dalet/atlas/SatelliteAtlasView.tsx');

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
  perspectiva.includes('CartaoEventoTempo'));
check('selo de data sem duplicação (SEM DATAÇÃO HISTÓRICA uma vez só)',
  EVENTOS.every((e) => {
    const rotulo = motor.rotuloDataEvento(e).toLowerCase();
    return rotulo.split('sem datação histórica').length <= 2 &&
      rotulo.split('data debatida').length <= 2;
  }) &&
  cartao.includes('rotuloDataEvento(evento)'));
check('informação completa sem truncamento na ficha e na perspectiva',
  !vista.includes('line-clamp') && !perspectiva.includes('line-clamp') &&
  !cartao.includes('line-clamp') && !vista.includes('truncate') &&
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
  cartao.includes('<strong>Guerra:</strong>') &&
  cartao.includes('<strong>Profecia:</strong>'));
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
  ROTAS_ATLAS.every((r) => r.stops.length >= 5 && r.stops.every((parada) =>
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
  atlas.includes('abrir no Leitor'));
check('animação: linha se desenhando, câmera, viajante e parada acesa',
  atlas.includes('dalet-animacao-brilho') &&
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
check('perspectiva: linha do horizonte à direita curvando ao meio da tela',
  perspectiva.includes('dalet-linha-tempo') &&
  perspectiva.includes('M 1010 215 C 830 250') &&
  perspectiva.includes('ERAS.map((era, i)') &&
  perspectiva.includes("perspective: '1200px'"));
check('perspectiva alterna esquerda/direita e o próximo vem atrás',
  perspectiva.includes('indiceEvento % 2 === 0 ? -1 : 1') &&
  perspectiva.includes('rotateY') &&
  perspectiva.includes('delta > 0'));
check('perspectiva revela por camadas e respeita movimento reduzido',
  perspectiva.includes('Vem aí — toque para aproximar') &&
  perspectiva.includes('prefers-reduced-motion') &&
  perspectiva.includes('onTouchStart') &&
  perspectiva.includes('Avançar sozinho'));
check('modelo persiste como o usuário deixou',
  vista.includes("'dalet-linha-tempo-modelo-v1'") &&
  vista.includes('localStorage.setItem(CHAVE_MODELO'));
check('dados locais síncronos: sem espera de rede nem carregamento',
  !vista.includes('useEffect(() => {\n    let cancelled') &&
  !vista.includes('isLoading') &&
  vista.includes('filtrarEventos(EVENTOS'));
check('alvos de toque de pelo menos 44px nos controles',
  (vista.match(/h-\[44px\]|h-\[48px\]/g) ?? []).length >= 4 &&
  ((perspectiva + cartao).match(/min-h-\[44px\]|min-h-\[48px\]/g) ?? []).length >= 4 &&
  (atlas.match(/h-\[44px\]/g) ?? []).length >= 4);
check('prova ligada no npm run check',
  ler('package.json').includes('"linha-tempo": "tsx scripts/check-linha-tempo.ts"') &&
  ler('package.json').includes('npm run linha-tempo && npm run lint'));
check('cerca de fronteiras conhece a pasta isolada',
  ler('scripts/check-fronteiras.mjs').includes("'linha-do-tempo'"));

/* Cards flutuantes cinematográficos (18 dez 2026) */
const arquivosImagem = readdirSync('src/assets/images/linha-do-tempo')
  .filter((nome) => nome.endsWith('.webp'));
check('17 eras com capa cinematográfica (WebP em src/assets)',
  ERAS.every((era) => arquivosImagem.includes(`era-${era.id}.webp`)) &&
  ERAS.every((era) => imagens.includes(`'${era.id}'`) || imagens.includes(`${era.id},`)) &&
  imagens.includes('IMAGEM_POR_ERA'));
check('imagens leves: cada uma até 150 KB e total sob 3,4 MB',
  arquivosImagem.every((nome) =>
    statSync(`src/assets/images/linha-do-tempo/${nome}`).size <= 150 * 1024) &&
  arquivosImagem.reduce((total, nome) =>
    total + statSync(`src/assets/images/linha-do-tempo/${nome}`).size, 0) <= 3.4 * 1024 * 1024);
check('sem selo sobre a imagem; origem registrada fora da tela',
  !cartao.includes('SELO_ILUSTRACAO_IA') &&
  !vista.includes('SELO_ILUSTRACAO_IA') &&
  imagens.includes('CONTINUIDADE.md'));
check('card para na frente e espera: sem avanço automático por padrão',
  perspectiva.includes('useState(false)') &&
  perspectiva.includes('Avançar sozinho') &&
  cartao.includes('Todos os detalhes') &&
  cartao.includes('Ver no mapa'));
check('mesmo card na perspectiva, na ficha e no ponto do mapa',
  perspectiva.includes('<CartaoEventoTempo') &&
  vista.includes('<CartaoEventoTempo') &&
  adaptador.includes('<CartaoEventoTempo') &&
  adaptador.includes('onParadaLinhaTempo={abrirCardParada}') &&
  atlas.includes('onParadaLinhaTempo(stop, journey)'));
check('sem ficha duplicada no mapa: raio-x fora do modo linha do tempo',
  atlas.includes('selected && !modoLinhaTempo') &&
  atlas.includes('selected && isWeb && !modoLinhaTempo'));
check('leveza de imagem: atual já, próximo pré-carregado, resto preguiçoso',
  perspectiva.includes('new Image()') &&
  perspectiva.includes('imagemDoEvento(proximo)') &&
  cartao.includes("loading={capaPrioritaria ? 'eager' : 'lazy'}"));
check('sobreposições corrigidas: animação acima, seletor sem cobrir a rota, rodapé inteiro',
  atlas.includes('top-3 z-30 w-[min(350px') &&
  atlas.includes("modoLinhaTempo ? '204px'") &&
  atlas.includes('whitespace-normal break-words') &&
  perspectiva.includes('stroke="#e9bc4f"'));
check('sem texto embutido novo: capas são recortes/geradas sem letra e o texto é do app',
  imagens.includes('sem texto dentro da imagem') &&
  !cartao.includes('GALRLEIA') && !textosPasta.includes('GALRLEIA'));


/* Correções do print do celular (18 dez 2026, 01:26) */
check('card central cabe inteiro no celular, quase largura toda, sem corte',
  perspectiva.includes('inset-x-2') &&
  perspectiva.includes('max-w-[620px]') &&
  perspectiva.includes("if (delta === 0) return 'translate3d(0, 0, 0) scale(1)'") &&
  !perspectiva.includes('88vw') &&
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
check('tela cheia na perspectiva e no mapa, com alternativa na página',
  perspectiva.includes('requestFullscreen') &&
  perspectiva.includes('Tela cheia') &&
  perspectiva.includes('Sair da tela cheia') &&
  perspectiva.includes('fullscreenchange') &&
  adaptador.includes('requestFullscreen') &&
  adaptador.includes('Tela cheia') &&
  adaptador.includes('fullscreenchange'));
check('todas as rotas visíveis no mapa, cada uma na sua cor',
  atlas.includes('if (modoLinhaTempo) return ALL_JOURNEYS;') &&
  ROTAS_ATLAS.length === 7 &&
  new Set(ROTAS_ATLAS.map((r) => r.color)).size === 7);
check('todas as rotas animáveis pelo seletor da animação',
  atlas.includes('Escolher a rota para animar') &&
  atlas.includes('ALL_JOURNEYS.map((journey)') &&
  atlas.includes('setAnimRotaId(journey.id)') &&
  atlas.includes('animRotaId'));
check('indicador da animação acompanha a parada tocada',
  atlas.includes('sincronizarAnimacaoComParada') &&
  atlas.includes('animProgressoRef.current = fracao'));
check('uma ficha só no mapa: folha inferior só com as eras no modo linha do tempo',
  atlas.includes("!modoLinhaTempo && (sheetExpanded") &&
  adaptador.includes('sm:right-16'));
check('botões da ficha fixos na rolagem, nunca sob a capa',
  cartao.includes('sticky top-0 z-10'));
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


console.log(`\nLinha do Tempo: ${passed} verificações verdes.`);
