/**
 * Prova da Linha do Tempo (lote 0 + piloto, 17 dez 2026): pasta
 * isolada do núcleo, base única com 17 eras, dois modelos leves
 * (mapa dinâmico SVG e perspectiva CSS 3D), sem rede, sem vídeo e
 * sem MapLibre. Roda com `npx tsx scripts/check-linha-tempo.ts`.
 * Tela e celular são teste no aparelho de Genildo.
 */
import { readFileSync, readdirSync } from 'node:fs';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

const dados = await import('../src/dalet/linha-do-tempo/dados');
const motor = await import('../src/dalet/linha-do-tempo/motor');
const { ERAS, EVENTOS, ROTAS, MAPA_IDS_ANTIGOS, SELO_PILOTO } = dados;

const ler = (caminho: string) => readFileSync(caminho, 'utf8');
const arquivosPasta = readdirSync('src/dalet/linha-do-tempo');
const textosPasta = arquivosPasta
  .map((nome) => ler(`src/dalet/linha-do-tempo/${nome}`))
  .join('\n');
const vista = ler('src/dalet/linha-do-tempo/LinhaDoTempoView.tsx');
const mapa = ler('src/dalet/linha-do-tempo/MapaDinamico.tsx');
const perspectiva = ler('src/dalet/linha-do-tempo/PerspectivaTempo.tsx');
const adaptador = ler('src/dalet/modules/CronologiaBiblicaModule.tsx');

/* Base única: eras e cobertura */
check('17 eras da criação até hoje, em ordem', ERAS.length === 17 &&
  ERAS.every((era, i) => era.ordem === i + 1) &&
  ERAS[0].id === 'criacao' && ERAS[16].id === 'igreja-hoje');
check('toda era tem pelo menos 3 eventos no piloto',
  ERAS.every((era) => EVENTOS.filter((e) => e.eraId === era.id).length >= 3));
check('piloto com pelo menos 80 eventos fichados', EVENTOS.length >= 80);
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
check('selo de piloto visível e honesto', SELO_PILOTO.includes('Piloto em expansão') &&
  vista.includes('SELO_PILOTO'));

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
  vista.includes('<strong>Guerra:</strong>') &&
  vista.includes('<strong>Profecia:</strong>'));
check('referências bíblicas clicáveis com bookId do catálogo',
  EVENTOS.filter((e) => e.referencias.length > 0).length >= 60 &&
  EVENTOS.every((e) => e.referencias.every((r) =>
    /^[a-z0-9]{2,3}$/.test(r.bookId) && r.chapter >= 1 && r.verse >= 1)));

/* Rotas do mapa dinâmico */
check('rotas do piloto: Abraão, Êxodo, Jesus e Paulo (4)',
  ROTAS.length === 7 &&
  ['abraao', 'exodo', 'jesus', 'paulo-1', 'paulo-2', 'paulo-3', 'paulo-roma']
    .every((id) => ROTAS.some((r) => r.id === id)));
check('Êxodo com estações expandidas e selo de rota tradicional',
  (ROTAS.find((r) => r.id === 'exodo')?.paradas.length ?? 0) >= 12 &&
  (ROTAS.find((r) => r.id === 'exodo')?.selo ?? '').includes('tradicional'));
check('toda parada tem coordenada, referência e nota',
  ROTAS.every((r) => r.paradas.length >= 5 && r.paradas.every((p) =>
    Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180 &&
    p.referencia.rotulo.length > 2 && p.nota.length > 10)));
check('trechos de mar distinguíveis nas viagens de Paulo',
  ROTAS.filter((r) => r.id.startsWith('paulo'))
    .every((r) => r.paradas.some((p) => p.trecho === 'mar')) &&
  mapa.includes("parada.trecho === 'mar'"));
check('evento com rota ligada aponta para rota existente',
  EVENTOS.filter((e) => e.rotaId)
    .every((e) => ROTAS.some((r) => r.id === e.rotaId)));

/* Motor puro */
check('busca sem acento acha Sansão e exílio',
  motor.filtrarEventos(EVENTOS, { eraId: 'todas', busca: 'sansao' })
    .some((e) => e.id === 'juiz-sansao') &&
  motor.filtrarEventos(EVENTOS, { eraId: 'exilio', busca: 'ezequiel' }).length >= 1);
check('filtro por era e ordenação por ano',
  motor.filtrarEventos(EVENTOS, { eraId: 'juizes', busca: '' }).length >= 8 &&
  motor.ordenarEventos(EVENTOS).every((e, i, lista) =>
    i === 0 || lista[i - 1].anoOrdem <= e.anoOrdem));
check('projeção cabe na caixa do mapa em todas as rotas',
  ROTAS.every((r) => motor.projetarParadas(r.paradas, 800, 520)
    .every((p) => p.x >= 0 && p.x <= 800 && p.y >= 0 && p.y <= 520)));
check('progresso de rota: início, meio e fim coerentes',
  ROTAS.every((r) => {
    const pontos = motor.projetarParadas(r.paradas, 800, 520);
    const fracoes = motor.fracoesParadas(pontos);
    return fracoes[0] === 0 && Math.abs(fracoes[fracoes.length - 1] - 1) < 1e-9 &&
      motor.pontoNaRota(pontos, 0).paradaAtual === 0 &&
      motor.pontoNaRota(pontos, 1).paradaAtual === r.paradas.length - 1;
  }));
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
check('sem MapLibre, sem vídeo e sem imagem externa',
  !/from\s+['\"]maplibre/.test(textosPasta) &&
  !textosPasta.includes('<video') &&
  !/https?:\/\//.test(textosPasta));
check('mapa leve: SVG, dashoffset, rAF, aba escondida e movimento reduzido',
  mapa.includes('<svg') && mapa.includes('strokeDashoffset') &&
  mapa.includes('requestAnimationFrame') &&
  mapa.includes('visibilitychange') &&
  mapa.includes('prefers-reduced-motion') &&
  mapa.includes('Diminuir velocidade') && mapa.includes('Aumentar velocidade'));
check('perspectiva leve: CSS 3D, ilustração própria e movimento reduzido',
  perspectiva.includes('perspective: 900px') &&
  perspectiva.includes('rotateY') &&
  perspectiva.includes('Ilustração esquemática') &&
  perspectiva.includes('prefers-reduced-motion') &&
  perspectiva.includes('onTouchStart'));
check('modelo persiste como o usuário deixou',
  vista.includes("'dalet-linha-tempo-modelo-v1'") &&
  vista.includes('localStorage.setItem(CHAVE_MODELO'));
check('dados locais síncronos: sem espera de rede nem carregamento',
  !vista.includes('useEffect(() => {\n    let cancelled') &&
  !vista.includes('isLoading') &&
  vista.includes('filtrarEventos(EVENTOS'));
check('alvos de toque de pelo menos 44px nos controles',
  (vista.match(/h-\[44px\]|h-\[48px\]/g) ?? []).length >= 8 &&
  (mapa.match(/h-\[44px\]/g) ?? []).length >= 4);
check('prova ligada no npm run check',
  ler('package.json').includes('"linha-tempo": "tsx scripts/check-linha-tempo.ts"') &&
  ler('package.json').includes('npm run linha-tempo && npm run lint'));
check('cerca de fronteiras conhece a pasta isolada',
  ler('scripts/check-fronteiras.mjs').includes("'linha-do-tempo'"));

console.log(`\nLinha do Tempo: ${passed} verificações verdes.`);
