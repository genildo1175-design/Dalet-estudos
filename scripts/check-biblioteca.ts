/**
 * Prova da Biblioteca: toda leitura do catálogo tem fonte real e
 * os textos preguiçosos (Mackintosh Gênesis 1–50 e Spurgeon)
 * montam com partes e palavras. Nasceu do erro relatado em
 * 16 dez 2026 (“não foi possível montar esta leitura” no
 * Mackintosh): o texto existia, mas nada provava a ligação
 * catálogo → carregador → texto.
 */
import {
  NOTAS_MACKINTOSH,
  carregarTextoMackintosh,
} from '../src/dalet/biblioteca/notasMackintosh.ts';
import {
  SERMOES_SPURGEON,
  carregarTextoSermao,
} from '../src/dalet/biblioteca/sermoesSpurgeon.ts';
import {
  CLASSICOS_TEXTO_COMPLETO_METAS,
  carregarTextoCompletoClassico,
  minutosTextoCompletoClassico,
} from '../src/dalet/biblioteca/classicosTextoCompleto.ts';
import { readFileSync } from 'node:fs';
import {
  PERSONAGENS_TEXTO_COMPLETO_METAS,
  carregarTextoCompletoPersonagem,
  minutosTextoCompletoPersonagem,
} from '../src/dalet/biblioteca/personagensTextoCompleto.ts';
import {
  BIBLIOTECA_ARTES,
  arteDaChave,
  creditoCompleto,
} from '../src/dalet/biblioteca/bibliotecaCapas.ts';
import {
  arteIdLeituraMackintosh,
  chaveArteLivro,
  chaveArtePovo,
} from '../src/dalet/biblioteca/bibliotecaCatalogo.ts';
import {
  titulosIndiceLeitura,
  usaCapitularLeitura,
} from '../src/dalet/biblioteca/bibliotecaTipos.ts';
import {
  POVOS_TEXTO_COMPLETO_METAS,
  carregarTextoCompletoPovo,
  coberturaTextoCompletoPovos,
  linhaFontePovo,
  metaTextoCompletoPovo,
  minutosAbaPovo,
  minutosResumoPovo,
  minutosTextoCompletoPovo,
  rotuloTemposPovo,
  temTextoCompletoPovo,
} from '../src/dalet/data/povosTextoCompleto.ts';
import {
  indicePovo,
  niveisPartesPovo,
  aberturaTemVerbete,
  EXPLICACAO_VERBETE_POVO,
  separarAberturaPovo,
  tabelaPovo,
} from '../src/dalet/data/povoApresentacao.ts';

// Dados grandes no servidor (29 dez 2026): nesta prova sem navegador,
// /dados/*.json lê o arquivo público local, igual ao que a Vercel entrega.
const fetchOriginal = globalThis.fetch;
globalThis.fetch = (async (entrada: string | URL | Request, init?: RequestInit) => {
  const url = typeof entrada === 'string' ? entrada : entrada instanceof URL ? entrada.href : entrada.url;
  if (url.startsWith('/dados/')) {
    return new Response(readFileSync(`public${url}`, 'utf8'), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  return fetchOriginal(entrada as never, init);
}) as typeof fetch;

let verificacoes = 0;
function afirmar(condicao: boolean, rotulo: string) {
  verificacoes += 1;
  if (!condicao) throw new Error(`FALHOU: ${rotulo}`);
}


// Mackintosh: 30 leituras cobrindo Gênesis 1–50 (livro inteiro), texto completo.
afirmar(NOTAS_MACKINTOSH.length === 30, 'Mackintosh tem 30 leituras');
afirmar(
  NOTAS_MACKINTOSH.every((nota) => nota.textoCompleto),
  'Mackintosh Gênesis 1–50 em texto completo',
);
const capitulos = NOTAS_MACKINTOSH.map((nota) => nota.referencia).join(' ');
for (const esperado of ['Gênesis 1', 'Gênesis 2', 'Gênesis 3', 'Gênesis 4–5', 'Gênesis 6–9', 'Gênesis 10', 'Gênesis 11', 'Gênesis 12', 'Gênesis 13', 'Gênesis 14', 'Gênesis 15', 'Gênesis 16', 'Gênesis 17', 'Gênesis 18', 'Gênesis 19', 'Gênesis 20', 'Gênesis 21', 'Gênesis 22', 'Gênesis 23', 'Gênesis 24', 'Gênesis 25', 'Gênesis 26', 'Gênesis 27', 'Gênesis 28', 'Gênesis 29–31', 'Gênesis 32–34', 'Gênesis 35', 'Gênesis 36–38', 'Gênesis 39–45', 'Gênesis 46–50']) {
  afirmar(capitulos.includes(esperado), `Mackintosh cobre ${esperado}`);
}
for (const nota of NOTAS_MACKINTOSH) {
  const texto = await carregarTextoMackintosh(nota.id);
  afirmar(Boolean(texto), `texto monta: ${nota.id}`);
  afirmar((texto?.partes.length ?? 0) >= 3, `partes de ${nota.id}`);
  const palavras = [
    texto?.abertura ?? '',
    ...(texto?.partes.flatMap((parte) => parte.paragrafos) ?? []),
    texto?.conclusao ?? '',
  ]
    .join(' ')
    .split(/\s+/).filter(Boolean).length;
  afirmar(palavras > 800, `palavras de ${nota.id}: ${palavras}`);
}

// Spurgeon: vizinha com o mesmo desenho preguiçoso.
afirmar(SERMOES_SPURGEON.length === 7, 'Spurgeon tem 7 sermões');
for (const sermao of SERMOES_SPURGEON) {
  const texto = await carregarTextoSermao(sermao.id);
  afirmar(Boolean(texto) && (texto?.partes.length ?? 0) >= 3, `texto monta: ${sermao.id}`);
}
// Spurgeon completo: os 7 sermões da prateleira têm texto
// integral traduzido; "Luz" reaproveita a Pregação e os outros
// seis moram em sermoes-completos/.
afirmar(
  SERMOES_SPURGEON.every((s) => (s.completoPalavras ?? 0) > 6000),
  'os 7 sermões de Spurgeon têm texto completo',
);
for (const arquivo of [
  'spurgeonSenhorMeuPastor',
  'spurgeonAmorImensuravel',
  'spurgeonNenhumaCondenacao',
  'spurgeonRecepcaoProdigo',
  'spurgeonDescansoCansados',
  'spurgeonCoroaDeEspinhos',
]) {
  const fonte = readFileSync(
    new URL(
      `../src/dalet/biblioteca/sermoes-completos/${arquivo}.ts`,
      import.meta.url,
    ),
    'utf8',
  );
  afirmar(fonte.length > 30000, `texto completo existe: ${arquivo}`);
}

// Clássicos da fé em texto completo: Murray, "Abide in Christ"
// completo (31 meditações); Moody lote 1 (23 dez 2026), os dois
// textos de "Short Talks" (1900) da prateleira, completos;
// Moody lote 2 (24 dez 2026), os dois sermões restantes;
// Wesley (24 dez 2026), os quatro sermões da prateleira;
// Spurgeon (24 dez 2026, noite), os seis textos dos Clássicos
// completos — sem eles o cartão mostrava só "1 min de leitura",
// diferente do Wesley (print de Genildo).
// Texto monta, palavras reais batem com o metadado e a
// cobertura declara o que há.
const CLASSICOS_ESPERADOS: Record<string, { partes: number; cobertura: string }> = {
  'murray-permanecer-cristo': {
    partes: 31,
    cobertura: 'Obra completa · 31 meditações',
  },
  'murray-escola-oracao': {
    partes: 7,
    cobertura: 'Texto completo · Lição XXI (1885)',
  },
  'moody-bencao-perdao': {
    partes: 5,
    cobertura: 'Texto completo · Short Talks (1900)',
  },
  'moody-sete-andares': {
    partes: 7,
    cobertura: 'Texto completo · Short Talks (1900)',
  },
  'moody-pedra-removida': {
    partes: 7,
    cobertura: 'Texto completo · New Sermons (1877)',
  },
  'moody-que-farei': {
    partes: 8,
    cobertura: 'Texto completo · The Gospel Awakening (1877)',
  },
  'edwards-pecadores-maos': {
    partes: 7,
    cobertura: 'Texto completo · Enfield, 1741',
  },
  'wesley-novo-nascimento': {
    partes: 4,
    cobertura: 'Texto completo · Sermão 45',
  },
  'wesley-quase-cristao': {
    partes: 7,
    cobertura: 'Texto completo · Sermão 2 (1741)',
  },
  'wesley-salvacao-fe': {
    partes: 3,
    cobertura: 'Texto completo · Sermão 1 (1738)',
  },
  'wesley-meios-graca': {
    partes: 12,
    cobertura: 'Texto completo · Sermão 16',
  },
  'spurgeon-cristo-imutavel': {
    partes: 3,
    cobertura: 'Texto completo · sermão nº 848 (1869)',
  },
  'spurgeon-ganhar-almas': {
    partes: 3,
    cobertura: 'Texto completo · sermão nº 850 (1869)',
  },
  'spurgeon-salvacao-graca': {
    partes: 11,
    cobertura: 'Texto completo · sermão nº 703 (1866)',
  },
  'spurgeon-viuva-importuna': {
    partes: 3,
    cobertura: 'Texto completo · sermão nº 856 (1869)',
  },
  'spurgeon-coracao-aberto': {
    partes: 4,
    cobertura: 'Texto completo · sermão nº 669 (1865)',
  },
  'spurgeon-devocional-descanso': {
    partes: 2,
    cobertura: 'Texto completo · Manhã e Noite, 1º de janeiro (manhã)',
  },
  'finney-avivamento': {
    partes: 5,
    cobertura: 'Texto completo · Palestra I (1835)',
  },
  'finney-oracao-prevalecente': {
    partes: 6,
    cobertura: 'Texto completo · Palestra IV (1835)',
  },
  'finney-crescer-graca': {
    partes: 9,
    cobertura: 'Texto completo · Palestra XXII (1835)',
  },
  'torrey-deus-espirito': {
    partes: 4,
    cobertura: 'Texto completo · Livro I, capítulo I (1898)',
  },
  'torrey-justificacao': {
    partes: 5,
    cobertura: 'Texto completo · Livro IV, capítulo V (1898)',
  },
  'torrey-novo-nascimento': {
    partes: 4,
    cobertura: 'Texto completo · Livro IV, capítulo VI (1898)',
  },
  'nave-estudo-fe': {
    partes: 12,
    cobertura: 'Texto completo · verbete “Fé” (1896)',
  },
  'easton-estudo-oracao': {
    partes: 5,
    cobertura: 'Texto completo · verbete “Oração” (1897)',
  },
};
afirmar(
  CLASSICOS_TEXTO_COMPLETO_METAS.length ===
    Object.keys(CLASSICOS_ESPERADOS).length &&
    CLASSICOS_TEXTO_COMPLETO_METAS.every(
      (meta) =>
        CLASSICOS_ESPERADOS[meta.fonteId]?.cobertura === meta.cobertura,
    ),
  'Clássicos em texto completo registrados com cobertura honesta',
);
for (const meta of CLASSICOS_TEXTO_COMPLETO_METAS) {
  const texto = await carregarTextoCompletoClassico(meta.fonteId);
  afirmar(Boolean(texto), `texto completo monta: ${meta.fonteId}`);
  afirmar(
    (texto?.partes.length ?? 0) ===
      CLASSICOS_ESPERADOS[meta.fonteId]?.partes,
    `partes do texto completo: ${meta.fonteId}`,
  );
  const palavras = [
    texto?.abertura ?? '',
    ...(texto?.partes.flatMap((parte) => [
      parte.titulo,
      parte.citacao ?? '',
      ...parte.paragrafos,
    ]) ?? []),
    texto?.conclusao ?? '',
  ]
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  afirmar(
    palavras === meta.palavras,
    `palavras reais de ${meta.fonteId}: ${palavras} = ${meta.palavras}`,
  );
  afirmar(
    (minutosTextoCompletoClassico(meta.fonteId) ?? 0) >= 2,
    `tempo do texto completo: ${meta.fonteId}`,
  );
  afirmar(
    meta.selo.includes('não revisada') &&
      meta.credito.includes('domínio público') &&
      (meta.credito.includes('Internet Archive') ||
        meta.credito.includes('jonathan-edwards.org') ||
        meta.credito.includes('CCEL')),
    `selo e crédito: ${meta.fonteId}`,
  );
}
const leituraViewFonte = readFileSync(
  'src/dalet/biblioteca/BibliotecaLeituraView.tsx',
  'utf8',
);
afirmar(
  leituraViewFonte.includes('dalet-classicos-aba-v1') &&
    leituraViewFonte.includes('Texto completo') &&
    leituraViewFonte.includes('corpoCompletoClassico'),
  'abas Resumo × Texto completo dos Clássicos na leitura',
);

// Capas no padrão visual da aplicação (22 dez 2026): item de
// autor conhecido usa a arte gerada do próprio autor — Mackintosh
// inclusive, em todas as leituras e no banner — e nenhuma ficha
// de Gênesis promete cena de Êxodo. A arte do Mar Vermelho fica
// só onde o tema é a saída do Egito: a ficha de Êxodo.
for (const nota of NOTAS_MACKINTOSH) {
  const arte = arteDaChave(arteIdLeituraMackintosh(nota.id));
  afirmar(Boolean(arte), `capa existe: ${nota.id}`);
  afirmar(
    arte!.id === 'autor-c-h-mackintosh' &&
      arte!.origem === 'gerada' &&
      !arte!.tituloObra.includes('Sinai') &&
      !arte!.credito.includes('Mar Vermelho'),
    `Mackintosh com a arte do autor, sem cena de Êxodo: ${nota.id}`,
  );
}
for (const chave of ['colecao:mackintosh', 'autor:C. H. Mackintosh']) {
  const arte = arteDaChave(chave);
  afirmar(
    arte?.id === 'autor-c-h-mackintosh' && arte.origem === 'gerada',
    `banner/autor Mackintosh com a arte gerada do autor: ${chave}`,
  );
}
afirmar(
  arteDaChave('colecao:sermoes')?.id === 'autor-charles-spurgeon',
  'banner de Sermões com a arte gerada de Spurgeon',
);
for (const livroId of ['gen', 'lev', 'num', 'deu']) {
  const arte = arteDaChave(chaveArteLivro('pentateuco', livroId));
  afirmar(
    Boolean(arte) &&
      !arte!.credito.includes('Sinai') &&
      !arte!.credito.includes('Mar Vermelho'),
    `ficha ${livroId} sem legenda de cena de Êxodo`,
  );
}
afirmar(
  arteDaChave(chaveArteLivro('pentateuco', 'exo'))?.tituloObra.includes(
    'Mar Vermelho',
  ) === true,
  'ficha de Êxodo com a travessia do Mar Vermelho (tema do livro)',
);

// Origem honesta de cada capa: arte gerada declara que é gerada e
// nunca recebe crédito de domínio público/Wikimedia; arte em
// licença aberta declara a licença e nunca é chamada de gerada.
// Toda arte gerada tem arquivo da casa resolvido em
// bibliotecaCapasImagens.ts, leve para o celular.
{
  const fonteImagens = readFileSync(
    new URL(
      '../src/dalet/biblioteca/bibliotecaCapasImagens.ts',
      import.meta.url,
    ),
    'utf8',
  );
  const importados = [
    ...fonteImagens.matchAll(/from '(\.\.\/\.\.\/assets\/images\/[^']+)'/g),
  ].map((m) => m[1].replace('../../', 'src/'));
  for (const arte of Object.values(BIBLIOTECA_ARTES)) {
    if (arte.origem === 'gerada') {
      afirmar(
        arte.credito.includes('imagem gerada para o Dalet Estudos') &&
          !arte.credito.includes('Wikimedia') &&
          !arte.credito.includes('Domínio público, via'),
        `crédito honesto de arte gerada: ${arte.id}`,
      );
      afirmar(
        fonteImagens.includes(`'${arte.id}':`) ||
          fonteImagens.includes(`${arte.id}:`),
        `arte gerada resolvida no mapa de imagens: ${arte.id}`,
      );
    } else {
      afirmar(
        arte.credito.includes('Wikimedia Commons') &&
          !arte.credito.includes('gerada'),
        `crédito honesto de arte em licença aberta: ${arte.id}`,
      );
    }
  }
  afirmar(
    new Set(importados).size === importados.length &&
      importados.length <=
        Object.values(BIBLIOTECA_ARTES).filter((a) => a.origem === 'gerada')
          .length,
    'arquivos da casa sem import duplicado; reaproveitar a mesma arte em outra capa não duplica binário',
  );
  // Personagens (24 dez 2026): 43 personagens, 43 artes e 43
  // arquivos diferentes — nada de voltar à arte por categoria,
  // que repetia a mesma imagem em vários cartões.
  {
    const ids = (
      JSON.parse(
        readFileSync(
          new URL('../public/dados/personagens-v1.json', import.meta.url),
          'utf8',
        ),
      ) as { dados: { personagens: { id: string }[] } }
    ).dados.personagens.map((pessoa) => pessoa.id);
    afirmar(ids.length === 43, `43 personagens no catálogo: ${ids.length}`);
    const arteIds = ids.map((id) => arteDaChave(`personagens:${id}`)?.id);
    afirmar(
      arteIds.every(Boolean) && new Set(arteIds).size === 43,
      'cada personagem com arte própria, sem repetição',
    );
    const varPorCaminho = new Map(
      [
        ...fonteImagens.matchAll(
          /import (\w+) from '\.\.\/\.\.\/assets\/images\/([^']+)';/g,
        ),
      ].map((m) => [m[1], m[2]]),
    );
    const arquivos = arteIds.map((arteId) => {
      const variavel = fonteImagens.match(
        new RegExp(`'${arteId}': (\\w+),`),
      )?.[1];
      return variavel ? varPorCaminho.get(variavel) : undefined;
    });
    afirmar(
      arquivos.every(Boolean) && new Set(arquivos).size === 43,
      'cada personagem com arquivo de imagem diferente',
    );
    const fonteCatalogo = readFileSync(
      new URL(
        '../src/dalet/biblioteca/bibliotecaCatalogo.ts',
        import.meta.url,
      ),
      'utf8',
    );
    afirmar(
      fonteCatalogo.includes('arteId: `personagens:${pessoa.id}`') &&
        !fonteCatalogo.includes('arteId: `personagens:${categoria}`'),
      'catálogo liga a capa ao personagem, não à categoria',
    );
  }
  // Personagens em texto completo (25 dez 2026): Abraão, Jacó,
  // José do Egito, Moisés, Elias, Isaías, Jeremias, Daniel, Saul, Davi, Salomão, Ezequias, Josias, Arão, Esdras, José Caifás, Zacarias (pai de João Batista), Débora, Gideão, Sansão, Samuel, Simão Pedro, João e Tiago (filhos de Zebedeu), Paulo de Tarso, Estêvão, Barnabé, Timóteo, Sara, Rute, Ester, Maria de Nazaré, Maria Madalena, Priscila, Faraó do Êxodo, Nabucodonosor II, Ciro II, Pôncio Pilatos, Herodes Antipas, Neemias, João Batista, Gamaliel I (o Velho) e Herodes, o Grande — os 43 personagens, cerca de 15–22 min cada, preguiçosos.
  afirmar(
    PERSONAGENS_TEXTO_COMPLETO_METAS.map((m) => m.fonteId).join(',') ===
      'abraao,jaco,jose-egito,moises,elias,isaias,jeremias,daniel,saul,davi,salomao,ezequias,josias,arao,esdras,caifas,zacarias-sacerdote,debora,gideao,sansao,samuel,pedro,joao-apostolo,tiago-zebedeu,paulo,estevao,barnabe,timoteo,sara,rute,ester,maria-nazare,maria-madalena,priscila,farao-exodo,nabucodonosor,ciro,pilatos,herodes-antipas,neemias,joao-batista,gamaliel,herodes-grande',
    'quarenta e três personagens com texto completo (43/43)',
  );
  for (const meta of PERSONAGENS_TEXTO_COMPLETO_METAS) {
    const texto = await carregarTextoCompletoPersonagem(meta.fonteId);
    afirmar(Boolean(texto), `texto completo monta: ${meta.fonteId}`);
    afirmar((texto?.partes.length ?? 0) >= 6, `partes de ${meta.fonteId}`);
    const palavras = [
      texto?.abertura ?? '',
      ...(texto?.partes.flatMap((parte) => [
        parte.titulo,
        ...parte.paragrafos,
      ]) ?? []),
      texto?.conclusao ?? '',
    ]
      .join(' ')
      .split(/\s+/)
      .filter(Boolean).length;
    afirmar(
      palavras >= 2400 && palavras <= 4000,
      `texto profundo: ${meta.fonteId} (${palavras} palavras)`,
    );
    afirmar(
      Math.abs(palavras - meta.palavras) <= 5,
      `palavras registradas de ${meta.fonteId}: ${meta.palavras} × ${palavras}`,
    );
    afirmar(
      (minutosTextoCompletoPersonagem(meta.fonteId) ?? 0) >= 13 &&
        (minutosTextoCompletoPersonagem(meta.fonteId) ?? 0) <= 22,
      `minutos no cartão: ${meta.fonteId}`,
    );
    afirmar(
      texto?.partes.every((parte) => (parte.referencias?.length ?? 0) > 0) ??
        false,
      `referências exatas por parte: ${meta.fonteId}`,
    );
    afirmar(
      meta.selo.includes('IA') && meta.selo.includes('não revisado'),
      `selo honesto: ${meta.fonteId}`,
    );
  }
  for (const caminho of importados) {
    const bytes = readFileSync(
      new URL(`../${caminho}`, import.meta.url),
    ).length;
    afirmar(
      bytes > 0 && bytes < 160_000,
      `arte de capa leve para o celular: ${caminho} (${bytes} bytes)`,
    );
  }
  // Autores das capas são os mesmos arquivos dos cards aprovados.
  for (const autor of [
    'john-wesley',
    'charles-spurgeon',
    'd-l-moody',
    'charles-finney',
    'r-a-torrey',
    'andrew-murray',
    'c-h-mackintosh',
    'orville-nave',
    'm-g-easton',
  ]) {
    afirmar(
      fonteImagens.includes(
        `autores-biblioteca/autor-${autor}.webp`,
      ),
      `capa do autor reaproveita a arte do card: ${autor}`,
    );
  }
  afirmar(
    arteDaChave('autor:Orville J. Nave')!.credito.includes(
      'sem rosto definido',
    ) &&
      arteDaChave('autor:M. G. Easton')!.credito.includes(
        'sem rosto definido',
      ),
    'Nave e Easton sem rosto inventado, declarado no crédito da capa',
  );
}

// Povos do Mundo: uma arte própria por povo (25 dez 2026,
// caminho A aprovado por Genildo) — 15 artes distintas, a mesma
// na Biblioteca e na tela dos Povos, sem repetição entre povos
// e sem reaproveitar arte de outro assunto.
{
  const povosIds = [
    'egipcios', 'assirios', 'babilonios', 'persas', 'gregos',
    'romanos', 'cananeus', 'filisteus', 'amorreus', 'hititas',
    'moabitas', 'amonitas', 'edomitas', 'midianitas', 'fenicios',
  ];
  const fonteImagensPovos = readFileSync(
    new URL('../src/dalet/biblioteca/bibliotecaCapasImagens.ts', import.meta.url),
    'utf8',
  );
  const artesVistas = new Set<string>();
  for (const id of povosIds) {
    const arte = arteDaChave(chaveArtePovo(id));
    afirmar(Boolean(arte), `capa própria do povo existe: ${id}`);
    afirmar(
      arte!.id === `povo-${id}` && arte!.origem === 'gerada',
      `arte do povo é a dele, gerada para o Dalet: ${id}`,
    );
    afirmar(!artesVistas.has(arte!.id), `sem repetição de arte entre povos: ${id}`);
    artesVistas.add(arte!.id);
    afirmar(
      fonteImagensPovos.includes(`povos/povo-${id}-v1.webp`),
      `capa do povo resolve para o arquivo dele: ${id}`,
    );
    const bytes = readFileSync(
      new URL(`../src/assets/images/povos/povo-${id}-v1.webp`, import.meta.url),
    ).length;
    afirmar(
      bytes > 0 && bytes < 160_000,
      `imagem do povo leve para o celular: ${id} (${bytes} bytes)`,
    );
  }
  afirmar(artesVistas.size === 15, 'quinze povos, quinze artes distintas');
  const fontePovos = readFileSync(
    new URL('../src/dalet/data/povos/catalogoPovos.ts', import.meta.url),
    'utf8',
  );
  for (const id of povosIds) {
    afirmar(
      fontePovos.includes(`povos/povo-${id}-v1.webp`),
      `tela dos Povos usa a mesma imagem da Biblioteca: ${id}`,
    );
  }
  afirmar(
    !/civ_|artifact_/.test(fontePovos),
    'tela dos Povos sem as imagens antigas repetidas',
  );
}


// Livros da Bíblia, leva 1 (Gênesis a 1 Reis): uma arte própria
// por livro (25 dez 2026), sem repetição entre os 11 e sem
// reaproveitar arte de outro assunto.
{
  const livrosLeva1: Array<[string, string]> = [
    ['gen', 'pentateuco'], ['exo', 'pentateuco'],
    ['lev', 'pentateuco'], ['num', 'pentateuco'],
    ['deu', 'pentateuco'], ['jos', 'historicos'],
    ['jui', 'historicos'], ['rut', 'historicos'],
    ['1sa', 'historicos'], ['2sa', 'historicos'],
    ['1re', 'historicos'],
  ];
  const fonteImagensLivros = readFileSync(
    new URL('../src/dalet/biblioteca/bibliotecaCapasImagens.ts', import.meta.url),
    'utf8',
  );
  const artesVistas = new Set<string>();
  for (const [id, categoria] of livrosLeva1) {
    const arte = arteDaChave(chaveArteLivro(categoria, id));
    afirmar(Boolean(arte), `capa própria do livro existe: ${id}`);
    afirmar(
      arte!.id === `livro-${id}` && arte!.origem === 'gerada',
      `arte do livro é a dele, gerada para o Dalet: ${id}`,
    );
    afirmar(!artesVistas.has(arte!.id), `sem repetição de arte entre livros da leva 1: ${id}`);
    artesVistas.add(arte!.id);
    afirmar(
      fonteImagensLivros.includes(`livros/livro-${id}-v1.webp`),
      `capa do livro resolve para o arquivo dele: ${id}`,
    );
    const bytes = readFileSync(
      new URL(`../src/assets/images/livros/livro-${id}-v1.webp`, import.meta.url),
    ).length;
    afirmar(
      bytes > 0 && bytes < 160_000,
      `imagem do livro leve para o celular: ${id} (${bytes} bytes)`,
    );
  }
  afirmar(artesVistas.size === 11, 'leva 1: onze livros, onze artes distintas');
}

// Livros da Bíblia, leva 2 (2 Reis a Cantares): uma arte própria
// por livro (25 dez 2026), sem repetição entre os 22 das levas 1-2.
{
  const livrosLeva2: Array<[string, string]> = [
    ['2re', 'historicos'], ['1cr', 'historicos'],
    ['2cr', 'historicos'], ['esd', 'historicos'],
    ['nee', 'historicos'], ['est', 'historicos'],
    ['jo', 'poeticos'], ['sal', 'poeticos'],
    ['pro', 'poeticos'], ['ecl', 'poeticos'],
    ['can', 'poeticos'],
  ];
  const fonteImagensLivros = readFileSync(
    new URL('../src/dalet/biblioteca/bibliotecaCapasImagens.ts', import.meta.url),
    'utf8',
  );
  const artesVistas = new Set<string>();
  for (const [id, categoria] of livrosLeva2) {
    const arte = arteDaChave(chaveArteLivro(categoria, id));
    afirmar(Boolean(arte), `capa própria do livro existe: ${id}`);
    afirmar(
      arte!.id === `livro-${id}` && arte!.origem === 'gerada',
      `arte do livro é a dele, gerada para o Dalet: ${id}`,
    );
    afirmar(!artesVistas.has(arte!.id), `sem repetição de arte entre livros da leva 2: ${id}`);
    artesVistas.add(arte!.id);
    afirmar(
      fonteImagensLivros.includes(`livros/livro-${id}-v1.webp`),
      `capa do livro resolve para o arquivo dele: ${id}`,
    );
    const bytes = readFileSync(
      new URL(`../src/assets/images/livros/livro-${id}-v1.webp`, import.meta.url),
    ).length;
    afirmar(
      bytes > 0 && bytes < 160_000,
      `imagem do livro leve para o celular: ${id} (${bytes} bytes)`,
    );
  }
  afirmar(artesVistas.size === 11, 'leva 2: onze livros, onze artes distintas');
}

// Livros da Bíblia, leva 3 (Isaías a Miquéias): uma arte própria
// por livro (25 dez 2026), sem repetição entre os 33 das levas 1-3.
{
  const livrosLeva3: Array<[string, string]> = [
    ['isa', 'profetas-maiores'], ['jer', 'profetas-maiores'],
    ['lam', 'profetas-maiores'], ['eze', 'profetas-maiores'],
    ['dan', 'profetas-maiores'], ['ose', 'profetas-menores'],
    ['joe', 'profetas-menores'], ['amo', 'profetas-menores'],
    ['oba', 'profetas-menores'], ['jon', 'profetas-menores'],
    ['miq', 'profetas-menores'],
  ];
  const fonteImagensLivros = readFileSync(
    new URL('../src/dalet/biblioteca/bibliotecaCapasImagens.ts', import.meta.url),
    'utf8',
  );
  const artesVistas = new Set<string>();
  for (const [id, categoria] of livrosLeva3) {
    const arte = arteDaChave(chaveArteLivro(categoria, id));
    afirmar(Boolean(arte), `capa própria do livro existe: ${id}`);
    afirmar(
      arte!.id === `livro-${id}` && arte!.origem === 'gerada',
      `arte do livro é a dele, gerada para o Dalet: ${id}`,
    );
    afirmar(!artesVistas.has(arte!.id), `sem repetição de arte entre livros da leva 3: ${id}`);
    artesVistas.add(arte!.id);
    afirmar(
      fonteImagensLivros.includes(`livros/livro-${id}-v1.webp`),
      `capa do livro resolve para o arquivo dele: ${id}`,
    );
    const bytes = readFileSync(
      new URL(`../src/assets/images/livros/livro-${id}-v1.webp`, import.meta.url),
    ).length;
    afirmar(
      bytes > 0 && bytes < 160_000,
      `imagem do livro leve para o celular: ${id} (${bytes} bytes)`,
    );
  }
  afirmar(artesVistas.size === 11, 'leva 3: onze livros, onze artes distintas');
}

// Livros da Bíblia, leva 4 (Naum a Atos): uma arte própria por
// livro (25 dez 2026), sem repetição entre os 44 das levas 1-4.
{
  const livrosLeva4: Array<[string, string]> = [
    ['nau', 'profetas-menores'], ['hab', 'profetas-menores'],
    ['sof', 'profetas-menores'], ['age', 'profetas-menores'],
    ['zac', 'profetas-menores'], ['mal', 'profetas-menores'],
    ['mat', 'evangelhos'], ['mar', 'evangelhos'],
    ['luc', 'evangelhos'], ['joa', 'evangelhos'],
    ['ato', 'historia-igreja'],
  ];
  const fonteImagensLivros = readFileSync(
    new URL('../src/dalet/biblioteca/bibliotecaCapasImagens.ts', import.meta.url),
    'utf8',
  );
  const artesVistas = new Set<string>();
  for (const [id, categoria] of livrosLeva4) {
    const arte = arteDaChave(chaveArteLivro(categoria, id));
    afirmar(Boolean(arte), `capa própria do livro existe: ${id}`);
    afirmar(
      arte!.id === `livro-${id}` && arte!.origem === 'gerada',
      `arte do livro é a dele, gerada para o Dalet: ${id}`,
    );
    afirmar(!artesVistas.has(arte!.id), `sem repetição de arte entre livros da leva 4: ${id}`);
    artesVistas.add(arte!.id);
    afirmar(
      fonteImagensLivros.includes(`livros/livro-${id}-v1.webp`),
      `capa do livro resolve para o arquivo dele: ${id}`,
    );
    const bytes = readFileSync(
      new URL(`../src/assets/images/livros/livro-${id}-v1.webp`, import.meta.url),
    ).length;
    afirmar(
      bytes > 0 && bytes < 160_000,
      `imagem do livro leve para o celular: ${id} (${bytes} bytes)`,
    );
  }
  afirmar(artesVistas.size === 11, 'leva 4: onze livros, onze artes distintas');
}

// Livros da Bíblia, leva 5 (Romanos a 2 Timóteo): uma arte
// própria por livro (25 dez 2026), sem repetição entre os 55
// das levas 1-5. Filemom abre a leva 6, pela auditoria.
{
  const livrosLeva5: Array<[string, string]> = [
    ['rom', 'cartas-paulinas'], ['1co', 'cartas-paulinas'],
    ['2co', 'cartas-paulinas'], ['gal', 'cartas-paulinas'],
    ['efe', 'cartas-paulinas'], ['fil', 'cartas-paulinas'],
    ['col', 'cartas-paulinas'], ['1te', 'cartas-paulinas'],
    ['2te', 'cartas-paulinas'], ['1ti', 'cartas-paulinas'],
    ['2ti', 'cartas-paulinas'],
  ];
  const fonteImagensLivros = readFileSync(
    new URL('../src/dalet/biblioteca/bibliotecaCapasImagens.ts', import.meta.url),
    'utf8',
  );
  const artesVistas = new Set<string>();
  for (const [id, categoria] of livrosLeva5) {
    const arte = arteDaChave(chaveArteLivro(categoria, id));
    afirmar(Boolean(arte), `capa própria do livro existe: ${id}`);
    afirmar(
      arte!.id === `livro-${id}` && arte!.origem === 'gerada',
      `arte do livro é a dele, gerada para o Dalet: ${id}`,
    );
    afirmar(!artesVistas.has(arte!.id), `sem repetição de arte entre livros da leva 5: ${id}`);
    artesVistas.add(arte!.id);
    afirmar(
      fonteImagensLivros.includes(`livros/livro-${id}-v1.webp`),
      `capa do livro resolve para o arquivo dele: ${id}`,
    );
    const bytes = readFileSync(
      new URL(`../src/assets/images/livros/livro-${id}-v1.webp`, import.meta.url),
    ).length;
    afirmar(
      bytes > 0 && bytes < 160_000,
      `imagem do livro leve para o celular: ${id} (${bytes} bytes)`,
    );
  }
  afirmar(artesVistas.size === 11, 'leva 5: onze livros, onze artes distintas');
}

// Livros da Bíblia, leva 6 (Tito a Apocalipse): fecha os 66,
// uma arte própria distinta por livro (25 dez 2026).
{
  const livrosLeva6: Array<[string, string]> = [
    ['tit', 'cartas-paulinas'], ['flm', 'cartas-paulinas'],
    ['heb', 'cartas-gerais'], ['tia', 'cartas-gerais'],
    ['1pe', 'cartas-gerais'], ['2pe', 'cartas-gerais'],
    ['1jo', 'cartas-gerais'], ['2jo', 'cartas-gerais'],
    ['3jo', 'cartas-gerais'], ['jud', 'cartas-gerais'],
    ['apo', 'apocaliptico'],
  ];
  const fonteImagensLivros = readFileSync(
    new URL('../src/dalet/biblioteca/bibliotecaCapasImagens.ts', import.meta.url),
    'utf8',
  );
  const artesVistas = new Set<string>();
  for (const [id, categoria] of livrosLeva6) {
    const arte = arteDaChave(chaveArteLivro(categoria, id));
    afirmar(Boolean(arte), `capa própria do livro existe: ${id}`);
    afirmar(arte!.id === `livro-${id}` && arte!.origem === 'gerada', `arte do livro é a dele: ${id}`);
    afirmar(!artesVistas.has(arte!.id), `sem repetição na leva 6: ${id}`);
    artesVistas.add(arte!.id);
    afirmar(fonteImagensLivros.includes(`livros/livro-${id}-v1.webp`), `arquivo dele: ${id}`);
    const bytes = readFileSync(new URL(`../src/assets/images/livros/livro-${id}-v1.webp`, import.meta.url)).length;
    afirmar(bytes > 0 && bytes < 160_000, `imagem leve: ${id} (${bytes} bytes)`);
  }
  afirmar(artesVistas.size === 11, 'leva 6: onze livros, onze artes distintas');
  const todos66 = ['gen','exo','lev','num','deu','jos','jui','rut','1sa','2sa','1re','2re','1cr','2cr','esd','nee','est','jo','sal','pro','ecl','can','isa','jer','lam','eze','dan','ose','joe','amo','oba','jon','miq','nau','hab','sof','age','zac','mal','mat','mar','luc','joa','ato','rom','1co','2co','gal','efe','fil','col','1te','2te','1ti','2ti','tit','flm','heb','tia','1pe','2pe','1jo','2jo','3jo','jud','apo'];
  const artes66 = new Set(todos66.map((id) => arteDaChave(chaveArteLivro('cartas-gerais', id))!.id));
  afirmar(todos66.length === 66 && artes66.size === 66, '66 livros, 66 artes distintas');
}

// Rodapé de capa sem licença duplicada: o crédito exibido traz a
// licença uma vez só, em todas as artes do acervo, e nenhuma tela
// da Biblioteca acrescenta `licenca` por cima do crédito.
for (const arte of Object.values(BIBLIOTECA_ARTES)) {
  const exibido = creditoCompleto(arte);
  afirmar(
    exibido.split(arte.licenca).length - 1 === 1,
    `licença uma vez só no crédito: ${arte.id}`,
  );
}
for (const tela of [
  'BibliotecaLeituraView.tsx',
  'BibliotecaColecaoView.tsx',
  'BibliotecaLerView.tsx',
]) {
  const fonte = readFileSync(
    new URL(`../src/dalet/biblioteca/${tela}`, import.meta.url),
    'utf8',
  );
  afirmar(
    !fonte.includes('.licenca'),
    `${tela} não acrescenta licença ao crédito`,
  );
}

// Crédito da capa uma vez só na tela de leitura: ele fica no
// cabeçalho, junto da capa, e não se repete no rodapé.
{
  const fonteLeitura = readFileSync(
    new URL('../src/dalet/biblioteca/BibliotecaLeituraView.tsx', import.meta.url),
    'utf8',
  );
  afirmar(
    fonteLeitura.split('creditoCompleto(arte)').length - 1 === 1,
    'crédito da capa uma vez só na leitura (cabeçalho, sem repetir no rodapé)',
  );
}

// Índice "Nesta leitura" inclui a Conclusão quando ela existe.
const indice = titulosIndiceLeitura({
  partes: [
    { titulo: 'Parte um', paragrafos: [] },
    { titulo: 'Parte dois', paragrafos: [] },
  ],
  conclusao: 'Fecho da leitura.',
});
afirmar(
  indice.join('|') === 'Parte um|Parte dois|Conclusão',
  'índice com Conclusão no fim',
);
afirmar(
  titulosIndiceLeitura({ partes: [{ titulo: 'Só parte', paragrafos: [] }] })
    .length === 1,
  'índice sem conclusão inventada',
);

// Capitular não cola palavra de uma letra na seguinte ("EDeus").
afirmar(!usaCapitularLeitura('“E Deus disse a Jacó'), 'sem capitular: “E Deus');
afirmar(!usaCapitularLeitura('O livro de Gênesis'), 'sem capitular: O livro');
afirmar(usaCapitularLeitura('Este capítulo apresenta'), 'com capitular: Este');
afirmar(usaCapitularLeitura('“Depois destas coisas'), 'com capitular: “Depois');

// Povos em texto completo (piloto Persas + lotes 1, 2, 3, 4, 5, 6,
// 7, 8 e 9, 17 dez 2026): 15 povos, metadado de Persas, Cananeus,
// Filisteus, Amorreus, Assírios, Babilônios, Egípcios,
// Hititas, Fenícios, Moabitas, Edomitas, Amonitas,
// Midianitas, Gregos e Romanos, cobertura calculada 15 de 15
// (Povos fechado), textos montam com palavras conferindo com
// o metadado.
const fontePovos = readFileSync(
  new URL('../src/dalet/data/povos/catalogoPovos.ts', import.meta.url),
  'utf8',
);
const idsPovos = [...fontePovos.matchAll(/^ {4}id: '([a-z]+)',$/gm)].map(
  (m) => m[1],
);
afirmar(idsPovos.length === 15, `15 povos no catálogo: ${idsPovos.length}`);
afirmar(new Set(idsPovos).size === 15, '15 ids de povos únicos');
afirmar(idsPovos.includes('persas'), 'persas está entre os 15');
const COM_TEXTO = ['persas', 'cananeus', 'filisteus', 'amorreus', 'assirios', 'babilonios', 'egipcios', 'hititas', 'fenicios', 'moabitas', 'edomitas', 'amonitas', 'midianitas', 'gregos', 'romanos'];
afirmar(
  POVOS_TEXTO_COMPLETO_METAS.length === 15 &&
    COM_TEXTO.every((id) =>
      POVOS_TEXTO_COMPLETO_METAS.some((meta) => meta.povoId === id),
    ),
  'metadado de texto completo: persas + lotes 1, 2, 3, 4, 5, 6, 7, 8 e 9 (romanos)',
);
const cobertura = coberturaTextoCompletoPovos(idsPovos.length);
afirmar(
  cobertura.comTexto === 15 && cobertura.total === 15,
  `cobertura calculada 15 de 15: ${cobertura.comTexto} de ${cobertura.total}`,
);
const metaPersas = metaTextoCompletoPovo('persas');
afirmar(Boolean(metaPersas), 'metadado de persas existe');
afirmar(
  metaPersas!.selo === 'Tradução por IA · não revisada' &&
    metaPersas!.credito.includes('W. St. Clair Tisdall') &&
    metaPersas!.credito.includes('1915') &&
    metaPersas!.credito.includes('2335–2337'),
  'selo e crédito de persas com obra/autor/ano e aviso de 1915',
);
afirmar(
  minutosTextoCompletoPovo('persas') ===
    Math.max(1, Math.round(metaPersas!.palavras / 180)),
  'minutos de persas recalculados das palavras reais',
);
// Tempo do cabeçalho acompanha a aba aberta (correção de
// 17 dez 2026: Persas ficava "1 min" no Texto completo). Fonte
// única minutosAbaPovo: Resumo é o tempo da ficha nossa, Texto
// completo é o das palavras reais, povo sem texto mantém o Resumo.
afirmar(
  minutosAbaPovo('persas', 'resumo', 1) === 1,
  'tempo da aba Resumo de persas é o do resumo',
);
afirmar(
  minutosAbaPovo('persas', 'completo', 1) ===
    minutosTextoCompletoPovo('persas') &&
    minutosAbaPovo('persas', 'completo', 1) === 11,
  'tempo da aba Texto completo de persas é 11 min, das palavras reais',
);
for (const id of idsPovos.filter((id) => !COM_TEXTO.includes(id))) {
  afirmar(
    minutosAbaPovo(id, 'completo', 2) === 2 &&
      minutosAbaPovo(id, 'resumo', 2) === 2,
    `povo sem texto mantém o tempo do resumo nas duas abas: ${id}`,
  );
}
// Tempo no cartão (correção de 17 dez 2026: o cartão da
// prateleira mostrava só "1 min de leitura", o Resumo, mesmo nos
// povos com texto completo). Fonte única rotuloTemposPovo: com
// texto, os dois tempos; sem texto, só o Resumo nomeado.
for (const id of COM_TEXTO) {
  afirmar(
    rotuloTemposPovo(id, 1) ===
      `Resumo 1 min · Texto completo ${minutosTextoCompletoPovo(id)} min`,
    `cartão de ${id} mostra Resumo e Texto completo`,
  );
}
afirmar(
  rotuloTemposPovo('cananeus', 1) ===
    'Resumo 1 min · Texto completo 19 min' &&
    rotuloTemposPovo('filisteus', 1) ===
      'Resumo 1 min · Texto completo 23 min' &&
    rotuloTemposPovo('amorreus', 1) ===
      'Resumo 1 min · Texto completo 9 min' &&
    rotuloTemposPovo('persas', 1) ===
      'Resumo 1 min · Texto completo 11 min' &&
    rotuloTemposPovo('assirios', 1) ===
      'Resumo 1 min · Texto completo 29 min' &&
    rotuloTemposPovo('babilonios', 1) ===
      'Resumo 1 min · Texto completo 11 min' &&
    rotuloTemposPovo('egipcios', 1) ===
      'Resumo 1 min · Texto completo 61 min' &&
    rotuloTemposPovo('hititas', 1) ===
      'Resumo 1 min · Texto completo 36 min' &&
    rotuloTemposPovo('fenicios', 1) ===
      'Resumo 1 min · Texto completo 38 min' &&
    rotuloTemposPovo('moabitas', 1) ===
      'Resumo 1 min · Texto completo 11 min' &&
    rotuloTemposPovo('edomitas', 1) ===
      'Resumo 1 min · Texto completo 8 min' &&
    rotuloTemposPovo('amonitas', 1) ===
      'Resumo 1 min · Texto completo 10 min' &&
    rotuloTemposPovo('midianitas', 1) ===
      'Resumo 1 min · Texto completo 11 min' &&
    rotuloTemposPovo('gregos', 1) ===
      'Resumo 1 min · Texto completo 36 min' &&
    rotuloTemposPovo('romanos', 1) ===
      'Resumo 1 min · Texto completo 35 min',
  'cartões dos 15 povos com texto: 19/23/9/11/29/11/61/36/38/11/8/10/11/36/35 min ao lado do Resumo',
);
for (const id of idsPovos.filter((id) => !COM_TEXTO.includes(id))) {
  afirmar(
    rotuloTemposPovo(id, 1) === 'Resumo 1 min' &&
      rotuloTemposPovo(id, 2) === 'Resumo 2 min',
    `cartão de povo sem texto mantém só o tempo do resumo: ${id}`,
  );
}
// Linha itálica de procedência (correção de 17 dez 2026: dizia
// "fonte de 1915" para todos, inclusive Amonitas, de 1901, e
// Midianitas, de 1898–1904, e repetia no topo e no rodapé da
// leitura). O ano sai do metadado de cada povo (anoFonte), sem
// ano fixo no catálogo; povo ainda sem texto não ganha linha.
afirmar(
  linhaFontePovo('amonitas') ===
    'Resumo editorial · texto completo: tradução por IA de fonte de 1901, não revisada',
  'linha de Amonitas: fonte de 1901 (The Jewish Encyclopedia)',
);
afirmar(
  linhaFontePovo('midianitas') ===
    'Resumo editorial · texto completo: tradução por IA de fonte de 1898–1904, não revisada',
  'linha de Midianitas: fonte de 1898–1904 (Hastings)',
);
afirmar(
  linhaFontePovo('persas') ===
    'Resumo editorial · texto completo: tradução por IA de fonte de 1915, não revisada',
  'linha de Persas segue fonte de 1915 (ISBE)',
);
for (const meta of POVOS_TEXTO_COMPLETO_METAS) {
  const linha = linhaFontePovo(meta.povoId);
  afirmar(
    linha !== null &&
      linha.includes(`fonte de ${meta.anoFonte},`) &&
      meta.credito.includes(meta.anoFonte),
    `linha e crédito de ${meta.povoId} com o ano da obra: ${meta.anoFonte}`,
  );
  // Fora da ISBE, nada de 1915: nem na linha, nem no crédito.
  if (!meta.credito.includes('International Standard Bible Encyclopaedia')) {
    afirmar(
      !linha!.includes('1915') && !meta.credito.includes('1915'),
      `povo fora da ISBE sem 1915 na linha e no crédito: ${meta.povoId}`,
    );
  }
}
for (const id of idsPovos.filter((id) => !COM_TEXTO.includes(id))) {
  afirmar(
    linhaFontePovo(id) === null,
    `povo sem texto completo sem linha de tradução: ${id}`,
  );
}
{
  const catalogoFonte = readFileSync(
    new URL('../src/dalet/biblioteca/bibliotecaCatalogo.ts', import.meta.url),
    'utf8',
  );
  afirmar(
    catalogoFonte.includes('linhaFontePovo(povo.id)') &&
      !catalogoFonte.includes('fonte de 1915'),
    'catálogo lê a linha do metadado, sem ano fixo de 1915',
  );
  // Uma vez só na leitura: topo mostra a linha; o rodapé só a
  // repete fora dos Povos. Na ficha da coleção, uma vez só.
  const leituraFonte = readFileSync(
    new URL('../src/dalet/biblioteca/BibliotecaLeituraView.tsx', import.meta.url),
    'utf8',
  );
  const rodape = leituraFonte.split('<footer')[1] ?? '';
  afirmar(
    leituraFonte.split('{item.selo}').length - 1 === 2 &&
      rodape.includes("item.colecaoId !== 'povos'") &&
      rodape.includes('{item.selo}'),
    'leitura de povo: linha uma vez só, no topo; rodapé não repete',
  );
  const fichaFonte = readFileSync(
    new URL('../src/dalet/biblioteca/BibliotecaColecaoView.tsx', import.meta.url),
    'utf8',
  );
  afirmar(
    fichaFonte.split('{item.selo}').length - 1 === 1,
    'ficha do povo na coleção: linha uma vez só',
  );
  // Busca herda a mesma linha do catálogo (item.selo), corrigida
  // junto; módulo Povos e abas não têm a linha itálica — lá ficam
  // só o selo e o crédito dentro da aba Texto completo.
  afirmar(
    readFileSync(
      new URL('../src/dalet/busca/buscaIndiceEstatico.ts', import.meta.url),
      'utf8',
    ).includes('selo: item.selo'),
    'busca mostra a mesma linha do catálogo, com o ano certo',
  );
  for (const caminho of [
    'src/dalet/components/PovoLeituraAbas.tsx',
    'src/dalet/civilizations/CivilizationDossierPanel.tsx',
    'src/dalet/civilizations/CivilizationWorkspaceView.tsx',
  ]) {
    afirmar(
      !readFileSync(new URL(`../${caminho}`, import.meta.url), 'utf8').includes(
        'Resumo editorial · texto completo',
      ),
      `sem linha itálica duplicada em ${caminho}`,
    );
  }
}

// Tempo do Resumo calculado dos campos da ficha, na fonte única
// que catálogo e módulo compartilham.
const camposResumo = (palavras: number) => ({
  historicalOrigin: Array(palavras).fill('palavra').join(' '),
  geographicLocation: '',
  politicalOrganization: '',
  customs: '',
  religion: '',
  economy: '',
  relationsWithIsrael: '',
  biblicalEvents: [] as string[],
});
afirmar(minutosResumoPovo(camposResumo(180)) === 1, 'resumo de 180 palavras: 1 min');
afirmar(minutosResumoPovo(camposResumo(540)) === 3, 'resumo de 540 palavras: 3 min');
afirmar(minutosResumoPovo(camposResumo(0)) === 1, 'resumo vazio nunca abaixo de 1 min');
const textoPersas = await carregarTextoCompletoPovo('persas');
afirmar(Boolean(textoPersas), 'texto completo de persas monta');
afirmar(textoPersas!.partes.length === 23, 'persas: 23 títulos do autor');
afirmar(
  textoPersas!.partes[0].titulo === 'I. Afinidade.' &&
    textoPersas!.partes[22].titulo === 'LITERATURA.',
  'persas: títulos na ordem do artigo',
);
const paragrafosPersas = textoPersas!.partes.flatMap(
  (parte) => parte.paragrafos,
);
// 22 parágrafos do corpo nas partes + tabela genealógica como
// parágrafo na dinastia; o 23º parágrafo é o de abertura, na abertura.
afirmar(paragrafosPersas.length === 23, 'persas: 22 parágrafos + tabela');
afirmar(
  textoPersas!.abertura.includes('Os persas não são mencionados na Bíblia'),
  'persas: parágrafo de abertura na abertura',
);
const dinastia = textoPersas!.partes.find((parte) =>
  parte.titulo.startsWith('3. Dinastia'),
);
afirmar(
  Boolean(dinastia) &&
    dinastia!.paragrafos.some((q) => q.includes('Aquêmenes (Hakhamanish)')),
  'persas: tabela genealógica na seção da dinastia',
);
afirmar(
  textoPersas!.conclusao === 'W. St. Clair Tisdall' &&
    textoPersas!.fontes.some((f) => f.includes('Guerreiros persas')) &&
    textoPersas!.fontes.some((f) => f.includes('Túmulo de Ciro')),
  'persas: assinatura e legendas declaradas nas fontes',
);
const palavrasPersas = [
  textoPersas!.abertura,
  ...textoPersas!.partes.map((parte) => parte.titulo),
  ...paragrafosPersas,
  textoPersas!.conclusao,
  ...textoPersas!.fontes,
]
  .join(' ')
  .split(/\s+/)
  .filter(Boolean).length;
afirmar(
  palavrasPersas === metaPersas!.palavras,
  `palavras de persas conferem com o metadado: ${palavrasPersas}`,
);
// Lotes 1, 2, 3, 4, 5, 6, 7, 8 e 9 (17 dez 2026): Cananeus,
// Filisteus, Amorreus, Assírios, Babilônios, Egípcios,
// Hititas, Fenícios, Moabitas, Edomitas, Amonitas,
// Midianitas, Gregos e Romanos montam
// com títulos/parágrafos do
// autor, palavras conferindo com o metadado e tempo da aba
// completa das palavras reais. Babilônios não tem seção
// LITERATURA no artigo: o último título é o da seção 13.
const LOTE1 = [
  { id: 'cananeus', partes: 17, paragrafos: 18, minutos: 19, ano: '1915', autor: 'A. H. Sayce', paginas: '549–552', ultimo: 'LITERATURA.' },
  { id: 'filisteus', partes: 21, paragrafos: 19, minutos: 23, ano: '1915', autor: 'C. R. Conder', paginas: '2376–2380', ultimo: 'LITERATURA.' },
  { id: 'amorreus', partes: 6, paragrafos: 10, minutos: 9, ano: '1915', autor: 'A. H. Sayce', paginas: 'vol. I', ultimo: 'LITERATURA.' },
  { id: 'assirios', partes: 19, paragrafos: 23, minutos: 29, ano: '1915', autor: 'A. H. Sayce', paginas: '290–295', ultimo: 'LITERATURA.' },
  { id: 'babilonios', partes: 15, paragrafos: 15, minutos: 11, ano: '1915', autor: 'T. G. Pinches', paginas: '589–591', ultimo: '13. Os caldeus como homens eruditos:' },
  { id: 'egipcios', partes: 53, paragrafos: 109, minutos: 61, ano: '1915', autor: 'W. M. Flinders Petrie', paginas: '906–915', ultimo: 'LITERATURA.' },
  { id: 'hititas', partes: 34, paragrafos: 32, minutos: 36, ano: '1915', autor: 'C. R. Conder', paginas: '1395–1402', ultimo: 'LITERATURA.' },
  { id: 'fenicios', partes: 13, paragrafos: 40, minutos: 38, ano: '1915', autor: 'Harvey Porter', paginas: '2386–2391', ultimo: 'BIBLIOGRAFIA.' },
  { id: 'moabitas', partes: 5, paragrafos: 7, minutos: 11, ano: '1915', autor: 'Harvey Porter', paginas: '2069–2071', ultimo: 'BIBLIOGRAFIA.' },
  { id: 'edomitas', partes: 5, paragrafos: 7, minutos: 8, ano: '1915', autor: 'William Ewing', paginas: '899–900', ultimo: '5. Idumeia e os idumeus:' },
  { id: 'amonitas', partes: 5, paragrafos: 12, minutos: 10, ano: '1901', autor: 'Kaufmann Kohler', conclusao: 'W. Max Müller e Kaufmann Kohler', paginas: '523–525', ultimo: 'Amonitas e judeus casam-se entre si. —Na literatura rabínica:' },
  { id: 'midianitas', partes: 2, paragrafos: 19, minutos: 11, ano: '1898–1904', autor: 'Arthur Thomas Chapman', paginas: '365–366', ultimo: 'Extensão e posição do território' },
  { id: 'gregos', partes: 15, paragrafos: 26, minutos: 36, ano: '1915', autor: 'William Arthur Heidel', paginas: '1294–1295', ultimo: '6. Religião helênica e helenística:' },
  { id: 'romanos', partes: 25, paragrafos: 48, minutos: 35, ano: '1915', autor: 'George Henry Allen', conclusao: 'George H. Allen', paginas: '2618–2623', ultimo: 'LITERATURA.' },
];
for (const esperado of LOTE1) {
  const meta = metaTextoCompletoPovo(esperado.id);
  afirmar(Boolean(meta), `metadado de ${esperado.id} existe`);
  afirmar(
    meta!.selo === 'Tradução por IA · não revisada' &&
      meta!.credito.includes(esperado.autor) &&
      meta!.credito.includes(esperado.ano) &&
      meta!.credito.includes(esperado.paginas),
    `selo e crédito de ${esperado.id} com obra/autor/ano e aviso de fonte antiga`,
  );
  afirmar(
    minutosAbaPovo(esperado.id, 'completo', 1) === esperado.minutos &&
      minutosAbaPovo(esperado.id, 'resumo', 1) === 1,
    `tempo das abas de ${esperado.id}: resumo 1 min, completo ${esperado.minutos} min`,
  );
  const texto = await carregarTextoCompletoPovo(esperado.id);
  afirmar(Boolean(texto), `texto completo de ${esperado.id} monta`);
  const paragrafos = texto!.partes.flatMap((parte) => parte.paragrafos);
  afirmar(
    texto!.partes.length === esperado.partes &&
      paragrafos.length === esperado.paragrafos &&
      texto!.partes[texto!.partes.length - 1].titulo === esperado.ultimo &&
      texto!.conclusao === (esperado.conclusao ?? esperado.autor),
    `${esperado.id}: ${esperado.partes} títulos, ${esperado.paragrafos} parágrafos, assinatura`,
  );
  const palavras = [
    texto!.abertura,
    ...texto!.partes.map((parte) => parte.titulo),
    ...paragrafos,
    texto!.conclusao,
    ...texto!.fontes,
  ]
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  afirmar(
    palavras === meta!.palavras,
    `palavras de ${esperado.id} conferem com o metadado: ${palavras}`,
  );
}
// Apresentação do texto completo (correção de 17 dez 2026,
// print de Romanos: sumário em linhas soltas no tamanho do
// corpo, "Romanos" vermelho solto no meio da lista e
// "2 . Proselitismo Judaico" quebrado). Regra única em
// povoApresentacao: verbete × sumário × corpo sem perder
// palavra, índice organizado com salto para a parte nos 15
// (Midianitas, com uma parte titulada só, não ganha índice),
// níveis de título consistentes e tabelas com "|" reconhecidas.
const INDICE_ESPERADO: Record<string, number> = {
  persas: 20, cananeus: 17, filisteus: 21, amorreus: 5,
  assirios: 19, babilonios: 15, egipcios: 53, hititas: 34,
  fenicios: 9, moabitas: 5, edomitas: 5, amonitas: 5,
  midianitas: 0, gregos: 15, romanos: 20,
};
for (const id of COM_TEXTO) {
  const texto = await carregarTextoCompletoPovo(id);
  const abertura = separarAberturaPovo(texto!.abertura);
  const palavrasAbertura = texto!.abertura
    .split(/\s+/)
    .filter(Boolean).length;
  const palavrasSeparadas = [
    abertura.verbete,
    ...abertura.sumario,
    ...abertura.corpo,
  ]
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  afirmar(
    palavrasSeparadas === palavrasAbertura,
    `abertura de ${id} separada sem perder palavra: ${palavrasAbertura}`,
  );
  const indice = indicePovo(texto!);
  afirmar(
    indice.length === INDICE_ESPERADO[id] &&
      indice.every(
        (item) =>
          item.parteIndice !== null &&
          item.parteIndice >= 0 &&
          item.parteIndice < texto!.partes.length &&
          item.texto.length > 0 &&
          !/^\d+\s+\./.test(item.rotulo),
      ),
    `índice de ${id}: ${INDICE_ESPERADO[id]} itens, todos com salto e numeração íntegra`,
  );
  afirmar(
    aberturaTemVerbete(abertura) === (id !== 'gregos'),
    `verbete explicado em ${id}${id === 'gregos' ? ' (sem verbete: nota editorial)' : ''}`,
  );
  const niveis = niveisPartesPovo(texto!.partes);
  afirmar(
    niveis.length === texto!.partes.length &&
      niveis.every((nivel) => nivel === 1 || nivel === 2 || nivel === 3),
    `níveis de título de ${id} classificados parte a parte`,
  );
}
const textoRomanos = await carregarTextoCompletoPovo('romanos');
const indiceRomanos = indicePovo(textoRomanos!);
afirmar(
  separarAberturaPovo(textoRomanos!.abertura).verbete === 'ROMA, rom:' &&
    indiceRomanos[0].numero === 'I.' &&
    indiceRomanos[0].nivel === 1 &&
    indiceRomanos.find((item) => item.texto === 'Proselitismo Judaico')
      ?.numero === '2.' &&
    indiceRomanos.find(
      (item) =>
        item.texto ===
        'Judeia sob Procuradores e Governadores Romanos',
    )?.parteIndice === 17,
  'Romanos: verbete separado, índice I–VI com numeração alinhada e salto certo',
);
afirmar(
  (metaTextoCompletoPovo('romanos')!.credito.match(/sem obituário/g) ?? [])
    .length === 1 &&
    textoRomanos!.fontes.every((fonte) => !fonte.includes('sem obituário')),
  'ressalva da data de Allen uma vez só, no crédito',
);
const textoPersasIndice = await carregarTextoCompletoPovo('persas');
const textoHititasIndice = await carregarTextoCompletoPovo('hititas');
afirmar(
  textoPersasIndice!.partes.some((parte) =>
    parte.paragrafos.some((paragrafo) => tabelaPovo(paragrafo) !== null),
  ) &&
    textoHititasIndice!.partes.some((parte) =>
      parte.paragrafos.some((paragrafo) => {
        const tabela = tabelaPovo(paragrafo);
        return (
          tabela !== null &&
          tabela[0][0] === 'CONTEMPORÂNEOS DOS REIS HITITAS' &&
          tabela[1].join('|') === 'Babilônia|Assíria|Egito'
        );
      }),
    ),
  'tabelas com "|" de Persas e Hititas reconhecidas com título e colunas',
);
for (const id of idsPovos.filter((id) => !COM_TEXTO.includes(id))) {
  afirmar(!temTextoCompletoPovo(id), `sem metadado: ${id}`);
  afirmar(minutosTextoCompletoPovo(id) === null, `sem minutos: ${id}`);
  afirmar(
    (await carregarTextoCompletoPovo(id)) === null,
    `carregar sem metadado devolve null: ${id}`,
  );
}

// Ligação nos dois lugares: mesmo componente, mesma chave salva,
// trava preguiçosa e estado sem texto sem selo/crédito.
const lerFonte = (caminho: string) =>
  readFileSync(new URL(`../${caminho}`, import.meta.url), 'utf8');
const componenteAbas = lerFonte('src/dalet/components/PovoLeituraAbas.tsx');
const registroPovos = lerFonte('src/dalet/data/povosTextoCompleto.ts');
afirmar(
  lerFonte('src/dalet/civilizations/CivilizationDossierPanel.tsx').includes(
    '<PovoLeituraAbas',
  ) &&
    lerFonte('src/dalet/biblioteca/BibliotecaLeituraView.tsx').includes(
      '<PovoLeituraAbas',
    ),
  'ficha do módulo e leitura da Biblioteca usam o mesmo PovoLeituraAbas',
);
afirmar(
  EXPLICACAO_VERBETE_POVO.includes('pronúncia indicada pela obra') &&
    componenteAbas.includes('EXPLICACAO_VERBETE_POVO') &&
    componenteAbas.includes('Verbete original') &&
    componenteAbas.includes('aberturaTemVerbete(abertura)'),
  'verbete nomeado e explicado na tela, sem tocar no texto traduzido',
);
afirmar(
  componenteAbas.includes('indicePovo(textoCompleto)') &&
    componenteAbas.includes('separarAberturaPovo(textoCompleto.abertura)') &&
    componenteAbas.includes('tabelaPovo(texto)') &&
    componenteAbas.includes('scrollIntoView') &&
    !componenteAbas.includes('atual.texto.abertura'),
  'apresentação dos Povos pela regra única: índice, verbete e tabela, sem abertura crua',
);
afirmar(
  registroPovos.includes("CHAVE_ABA_POVOS = 'dalet-povos-aba-v1'") &&
    componenteAbas.includes('CHAVE_ABA_POVOS') &&
    componenteAbas.includes("oneOf(['resumo', 'completo'])"),
  'aba dos povos numa chave só, padrão resumo saneado',
);
afirmar(
  componenteAbas.includes("aba !== 'completo' || !meta") &&
    COM_TEXTO.every(
      (id) =>
        registroPovos.includes(`import('./povos/${id}')`) &&
        !registroPovos.includes(`from './povos/${id}'`),
    ),
  'trava preguiçosa: registro não baixa texto, chunk só na aba aberta',
);
const trechoSemTexto = componenteAbas.split("estado === 'sem-texto'")[1] ?? '';
afirmar(
  trechoSemTexto.includes('Ainda não há texto completo traduzido para') &&
    !trechoSemTexto.split('estado ===')[0].includes('meta.selo') &&
    !trechoSemTexto.split('estado ===')[0].includes('meta.credito'),
  'estado sem texto: frase honesta sem selo e sem crédito',
);
afirmar(
  lerFonte('src/dalet/biblioteca/bibliotecaCatalogo.ts').includes(
    "' texto completo'",
  ) &&
    !lerFonte('src/dalet/biblioteca/BibliotecaColecaoView.tsx').includes(
      'texto completo: ${daColecao.filter',
    ),
  'catálogo busca texto completo; contagem de cobertura fora da tela',
);
afirmar(
  lerFonte('src/dalet/modules/BibliotecaBiblicaModule.tsx').includes(
    "abrirPorId('povo', item.fonteId)",
  ),
  'Ver ficha completa abre o povo exato (povo:<id>)',
);
// Cabeçalho dos dois lugares pelo tempo da aba aberta, sem número
// fixo e já certo ao abrir com a aba salva: componente avisa os
// minutos, Biblioteca e ficha do módulo derivam da mesma função.
const leituraBiblioteca = lerFonte(
  'src/dalet/biblioteca/BibliotecaLeituraView.tsx',
);
const fichaModulo = lerFonte(
  'src/dalet/civilizations/CivilizationDossierPanel.tsx',
);
afirmar(
  componenteAbas.includes('minutosAbaPovo(povoId, aba, minutosResumo)') &&
    componenteAbas.includes('minutos,'),
  'componente das abas calcula e avisa o tempo da aba aberta',
);
afirmar(
  leituraBiblioteca.includes('povoVisivel.minutos') &&
    leituraBiblioteca.includes('minutosAbaPovo(') &&
    leituraBiblioteca.includes('CHAVE_ABA_POVOS') &&
    leituraBiblioteca.includes('rotuloMinutos(minutosCabecalho)') &&
    leituraBiblioteca.includes('minutos={minutosCabecalho}') &&
    !leituraBiblioteca.includes('rotuloMinutos(item.minutos)'),
  'cabeçalho e capa da leitura da Biblioteca seguem a aba aberta',
);
afirmar(
  fichaModulo.includes('povoVisivel.minutos') &&
    fichaModulo.includes('minutosAbaPovo(') &&
    fichaModulo.includes('minutosResumoPovo(civilization)') &&
    fichaModulo.includes('onTextoVisivelChange={setPovoVisivel}') &&
    fichaModulo.includes('{minutosCabecalho} min de leitura'),
  'cabeçalho da ficha do módulo segue a aba aberta',
);
afirmar(
  lerFonte('src/dalet/biblioteca/bibliotecaCatalogo.ts').includes(
    'minutos: minutosResumoPovo(povo)',
  ),
  'catálogo calcula o tempo do resumo na mesma fonte única do módulo',
);

// Cartões de entrada pelo rótulo de tempos, sem voltar ao tempo
// único do Resumo: capa/prateleira, coleção, busca, continuar
// lendo e cartão do módulo Povos leem da mesma fonte única.
const capaBiblioteca = lerFonte('src/dalet/biblioteca/BibliotecaCapa.tsx');
afirmar(
  capaBiblioteca.includes('export function rotuloTemposItem') &&
    capaBiblioteca.includes('rotuloTemposPovo(item.fonteId, item.minutos)') &&
    capaBiblioteca.includes('rotuloTemposItem(item)') &&
    !capaBiblioteca.includes('rotuloMinutos(minutos ?? item.minutos)'),
  'capa e prateleira mostram os tempos do cartão pela fonte única',
);
afirmar(
  lerFonte('src/dalet/biblioteca/BibliotecaColecaoView.tsx').includes(
    'rotuloTemposItem(item)',
  ) &&
    lerFonte('src/dalet/biblioteca/BibliotecaLerView.tsx').includes(
      'rotuloTemposItem(item)',
    ) &&
    lerFonte('src/dalet/modules/BibliotecaBiblicaModule.tsx').includes(
      'rotuloTemposItem(item)',
    ),
  'coleção, busca e continuar lendo anunciam os tempos do cartão',
);
afirmar(
  lerFonte('src/dalet/civilizations/CivilizationWorkspaceView.tsx').includes(
    'rotuloTemposPovo(civ.id, minutosResumoPovo(civ))',
  ),
  'cartão do módulo Povos mostra os tempos pela mesma fonte única',
);

console.log(`check-biblioteca: ${verificacoes} verificações OK`);
