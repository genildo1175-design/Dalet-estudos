/**
 * Exportar slides do Caderno (17 dez 2026): apresentação .pptx de
 * verdade (abre no PowerPoint, no Google Slides e no LibreOffice
 * Impress), gerada no aparelho, sem biblioteca nova — o .pptx é um
 * pacote ZIP de XML (OOXML) e aqui ele é montado à mão, sem
 * compressão, com o desenho mínimo de slides de título e texto.
 *
 * Limite declarado: apresentação simples de texto (título, referência,
 * tópicos, tabelas como linhas de texto e desenhos como imagem).
 * Sem tema, animação nem transição — quem quiser enfeitar abre o
 * arquivo no programa de slides e arruma lá.
 */
import { rotuloModelo, type CadernoEntrada } from './cadernoBase';

export interface SlideCaderno {
  titulo: string;
  linhas: string[];
  /** Imagem embutida (data:image/...) quando o slide é um desenho. */
  imagem?: string;
}

const MAX_SLIDES = 80;
const MAX_LINHAS_POR_SLIDE = 12;

/** Quebra o texto da anotação em slides: capa + uma seção por bloco. */
export function slidesDaEntrada(
  entrada: CadernoEntrada,
  filhas: CadernoEntrada[] = [],
): SlideCaderno[] {
  const slides: SlideCaderno[] = [{
    titulo: entrada.titulo,
    linhas: [
      entrada.referencia,
      entrada.extra.modelo ? `Modelo: ${rotuloModelo(entrada.extra.modelo)}` : '',
      'Dalet Estudos',
    ].filter(Boolean),
  }];

  const secoesDoTexto = (texto: string): SlideCaderno[] => {
    const secoes: SlideCaderno[] = [];
    let atual: SlideCaderno | null = null;
    const empurrar = () => {
      if (atual && (atual.linhas.length > 0 || secoes.length === 0)) secoes.push(atual);
      atual = null;
    };
    for (const bruta of texto.split('\n')) {
      const linha = bruta.trim();
      if (!linha) continue;
      const ehTitulo =
        /^#{1,3}\s/.test(linha) ||
        /^\d+[.)]\s+\S/.test(linha) ||
        (/:\s*$/.test(linha) && linha.length <= 60);
      if (ehTitulo) {
        empurrar();
        atual = { titulo: linha.replace(/^#{1,3}\s*/, '').replace(/:\s*$/, ''), linhas: [] };
      } else {
        if (!atual) atual = { titulo: entrada.titulo, linhas: [] };
        atual.linhas.push(linha.replace(/^[-•]\s*/, ''));
        if (atual.linhas.length >= MAX_LINHAS_POR_SLIDE) empurrar();
      }
    }
    empurrar();
    return secoes.filter((s) => s.linhas.length > 0 || s.titulo !== entrada.titulo);
  };

  slides.push(...secoesDoTexto(entrada.corpo));

  for (const tabela of entrada.tabelas) {
    slides.push({
      titulo: tabela.titulo || 'Tabela',
      linhas: tabela.linhas.map((l) => l.map((c) => c.trim()).join('  ·  ')),
    });
  }
  entrada.desenhos.forEach((d, i) => {
    slides.push({ titulo: `Desenho ${i + 1}`, linhas: [], imagem: d.dados });
  });

  // Projeto: cada anotação do projeto vira seção da apresentação.
  for (const filha of filhas) {
    slides.push({
      titulo: filha.titulo,
      linhas: [filha.referencia].filter(Boolean),
    });
    slides.push(...secoesDoTexto(filha.corpo).map((s) => ({
      ...s,
      titulo: s.titulo === entrada.titulo ? filha.titulo : s.titulo,
    })));
    for (const tabela of filha.tabelas) {
      slides.push({
        titulo: tabela.titulo || `Tabela — ${filha.titulo}`,
        linhas: tabela.linhas.map((l) => l.map((c) => c.trim()).join('  ·  ')),
      });
    }
    filha.desenhos.forEach((d, i) => {
      slides.push({ titulo: `Desenho ${i + 1} — ${filha.titulo}`, linhas: [], imagem: d.dados });
    });
  }

  return slides.slice(0, MAX_SLIDES);
}

// ----------------------------------------------------------------
// ZIP sem compressão (método "stored") + CRC32 — sem biblioteca.
// ----------------------------------------------------------------

const TABELA_CRC = (() => {
  const tabela = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    tabela[n] = c >>> 0;
  }
  return tabela;
})();

export function crc32(dados: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of dados) crc = TABELA_CRC[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

interface ArquivoZip { nome: string; dados: Uint8Array }

export function montarZip(arquivos: ArquivoZip[]): Uint8Array {
  const codificador = new TextEncoder();
  const partes: Uint8Array[] = [];
  const diretorio: Uint8Array[] = [];
  let deslocamento = 0;

  for (const arquivo of arquivos) {
    const nome = codificador.encode(arquivo.nome);
    const crc = crc32(arquivo.dados);
    const tamanho = arquivo.dados.length;

    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true); // nomes em UTF-8
    local.setUint16(8, 0, true); // stored
    local.setUint16(10, 0, true);
    local.setUint16(12, 0x21, true); // 1980-01-01
    local.setUint32(14, crc, true);
    local.setUint32(18, tamanho, true);
    local.setUint32(22, tamanho, true);
    local.setUint16(26, nome.length, true);
    local.setUint16(28, 0, true);
    partes.push(new Uint8Array(local.buffer), nome, arquivo.dados);

    const central = new DataView(new ArrayBuffer(46));
    central.setUint32(0, 0x02014b50, true);
    central.setUint16(4, 20, true);
    central.setUint16(6, 20, true);
    central.setUint16(8, 0x0800, true);
    central.setUint16(10, 0, true);
    central.setUint16(12, 0, true);
    central.setUint16(14, 0x21, true);
    central.setUint32(16, crc, true);
    central.setUint32(20, tamanho, true);
    central.setUint32(24, tamanho, true);
    central.setUint16(28, nome.length, true);
    central.setUint32(42, deslocamento, true);
    diretorio.push(new Uint8Array(central.buffer), nome);

    deslocamento += 30 + nome.length + tamanho;
  }

  const tamanhoDiretorio = diretorio.reduce((s, p) => s + p.length, 0);
  const fim = new DataView(new ArrayBuffer(22));
  fim.setUint32(0, 0x06054b50, true);
  fim.setUint16(8, arquivos.length, true);
  fim.setUint16(10, arquivos.length, true);
  fim.setUint32(12, tamanhoDiretorio, true);
  fim.setUint32(16, deslocamento, true);

  const total = deslocamento + tamanhoDiretorio + 22;
  const saida = new Uint8Array(total);
  let pos = 0;
  for (const parte of [...partes, ...diretorio, new Uint8Array(fim.buffer)]) {
    saida.set(parte, pos);
    pos += parte.length;
  }
  return saida;
}

// ----------------------------------------------------------------
// OOXML mínimo do .pptx
// ----------------------------------------------------------------

function xml(texto: string): string {
  return texto
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    // caracteres de controle quebram o XML
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
}

function paragrafo(texto: string, tamanho: number, negrito: boolean, cor: string): string {
  return '<a:p><a:pPr><a:lnSpc><a:spcPct val="110000"/></a:lnSpc></a:pPr>' +
    `<a:r><a:rPr lang="pt-BR" sz="${tamanho}"${negrito ? ' b="1"' : ''}>` +
    `<a:solidFill><a:srgbClr val="${cor}"/></a:solidFill>` +
    '<a:latin typeface="Georgia"/></a:rPr>' +
    `<a:t>${xml(texto)}</a:t></a:r></a:p>`;
}

function caixaTexto(
  id: number, nome: string, x: number, y: number, cx: number, cy: number,
  paragrafos: string[],
): string {
  return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${nome}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>` +
    `<p:spPr><a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm>` +
    '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>' +
    `<p:txBody><a:bodyPr wrap="square"><a:normAutofit/></a:bodyPr><a:lstStyle/>${paragrafos.join('')}</p:txBody></p:sp>`;
}

function slideXml(slide: SlideCaderno, capa: boolean, temImagem: boolean): string {
  const formas: string[] = [
    // faixa oliva no topo, cara do aplicativo
    '<p:sp><p:nvSpPr><p:cNvPr id="2" name="Faixa"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>' +
    '<p:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="12192000" cy="228600"/></a:xfrm>' +
    '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>' +
    '<a:solidFill><a:srgbClr val="4A5320"/></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr></p:sp>',
    caixaTexto(3, 'Título', 685800, capa ? 2286000 : 457200, 10820400, capa ? 1371600 : 914400,
      [paragrafo(slide.titulo || 'Sem título', capa ? 4000 : 3200, true, '2E3316')]),
  ];
  if (slide.linhas.length > 0) {
    formas.push(caixaTexto(
      4, 'Texto', 685800, capa ? 3657600 : 1463040, 10820400, capa ? 2286000 : 5029200,
      slide.linhas.map((l) => paragrafo(capa ? l : `• ${l}`, capa ? 2000 : 1800, false, '33301F')),
    ));
  }
  if (temImagem) {
    formas.push(
      '<p:pic><p:nvPicPr><p:cNvPr id="5" name="Desenho"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr>' +
      '<p:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>' +
      '<p:spPr><a:xfrm><a:off x="1828800" y="1371600"/><a:ext cx="8534400" cy="4572000"/></a:xfrm>' +
      '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>',
    );
  }
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
    'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">' +
    '<p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="F7F1E3"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>' +
    `<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>` +
    '<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/>' +
    '<a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>' +
    `${formas.join('')}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`;
}

const TEMA_XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
  '<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Dalet">' +
  '<a:themeElements><a:clrScheme name="Dalet">' +
  '<a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1><a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1>' +
  '<a:dk2><a:srgbClr val="2E3316"/></a:dk2><a:lt2><a:srgbClr val="F7F1E3"/></a:lt2>' +
  '<a:accent1><a:srgbClr val="4A5320"/></a:accent1><a:accent2><a:srgbClr val="8A6D1F"/></a:accent2>' +
  '<a:accent3><a:srgbClr val="6B7A3A"/></a:accent3><a:accent4><a:srgbClr val="A98A3B"/></a:accent4>' +
  '<a:accent5><a:srgbClr val="555555"/></a:accent5><a:accent6><a:srgbClr val="888888"/></a:accent6>' +
  '<a:hlink><a:srgbClr val="8A6D1F"/></a:hlink><a:folHlink><a:srgbClr val="4A5320"/></a:folHlink></a:clrScheme>' +
  '<a:fontScheme name="Dalet"><a:majorFont><a:latin typeface="Georgia"/></a:majorFont>' +
  '<a:minorFont><a:latin typeface="Georgia"/></a:minorFont></a:fontScheme>' +
  '<a:fmtScheme name="Dalet"><a:fillStyleLst>' +
  '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>' +
  '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>' +
  '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst>' +
  '<a:lnStyleLst>' +
  '<a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln>' +
  '<a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln>' +
  '<a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst>' +
  '<a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle>' +
  '<a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst>' +
  '<a:bgFillStyleLst>' +
  '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>' +
  '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>' +
  '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst></a:fmtScheme>' +
  '</a:themeElements></a:theme>';

const MESTRE_XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
  '<p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ' +
  'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
  'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">' +
  '<p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>' +
  '<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/>' +
  '<a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld>' +
  '<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" ' +
  'accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>' +
  '<p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst>' +
  '<p:txStyles><p:titleStyle/><p:bodyStyle/><p:otherStyle/></p:txStyles></p:sldMaster>';

const LAYOUT_XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
  '<p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ' +
  'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
  'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="blank" preserve="1">' +
  '<p:cSld name="Em branco"><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>' +
  '<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/>' +
  '<a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld>' +
  '<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>';

function rels(itens: { id: string; tipo: string; alvo: string }[]): string {
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    itens.map((i) => `<Relationship Id="${i.id}" Type="${i.tipo}" Target="${i.alvo}"/>`).join('') +
    '</Relationships>';
}

const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

function bytesDaImagem(dados: string): { bytes: Uint8Array; extensao: string } | null {
  const casamento = dados.match(/^data:image\/(png|jpeg);base64,([A-Za-z0-9+/=]+)$/);
  if (!casamento) return null;
  try {
    const binario = atob(casamento[2]);
    const bytes = new Uint8Array(binario.length);
    for (let i = 0; i < binario.length; i += 1) bytes[i] = binario.charCodeAt(i);
    return { bytes, extensao: casamento[1] === 'jpeg' ? 'jpg' : 'png' };
  } catch {
    return null;
  }
}

/** Monta o arquivo .pptx (bytes) a partir dos slides. */
export function montarPptx(slides: SlideCaderno[], titulo: string): Uint8Array {
  const codificador = new TextEncoder();
  const arquivos: ArquivoZip[] = [];
  const imagens: { slide: number; nome: string; bytes: Uint8Array }[] = [];

  slides.forEach((slide, i) => {
    if (!slide.imagem) return;
    const img = bytesDaImagem(slide.imagem);
    if (img) imagens.push({ slide: i, nome: `image${imagens.length + 1}.${img.extensao}`, bytes: img.bytes });
  });
  const imagemDoSlide = new Map(imagens.map((im) => [im.slide, im.nome]));

  const tiposConteudo = [
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>',
    '<Default Extension="xml" ContentType="application/xml"/>',
    '<Default Extension="png" ContentType="image/png"/>',
    '<Default Extension="jpg" ContentType="image/jpeg"/>',
    '<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>',
    '<Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>',
    '<Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>',
    '<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>',
    '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>',
    '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>',
    ...slides.map((_, i) =>
      `<Override PartName="/ppt/slides/slide${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`),
  ];
  arquivos.push({
    nome: '[Content_Types].xml',
    dados: codificador.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      tiposConteudo.join('') + '</Types>'),
  });
  arquivos.push({
    nome: '_rels/.rels',
    dados: codificador.encode(rels([
      { id: 'rId1', tipo: `${REL}/officeDocument`, alvo: 'ppt/presentation.xml' },
      { id: 'rId2', tipo: 'http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties', alvo: 'docProps/core.xml' },
      { id: 'rId3', tipo: `${REL}/extended-properties`, alvo: 'docProps/app.xml' },
    ])),
  });
  arquivos.push({
    nome: 'docProps/core.xml',
    dados: codificador.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" ' +
      'xmlns:dc="http://purl.org/dc/elements/1.1/">' +
      `<dc:title>${xml(titulo)}</dc:title><dc:creator>Dalet Estudos</dc:creator></cp:coreProperties>`),
  });
  arquivos.push({
    nome: 'docProps/app.xml',
    dados: codificador.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">' +
      `<Slides>${slides.length}</Slides><Application>Dalet Estudos</Application></Properties>`),
  });

  const idsSlides = slides.map((_, i) =>
    `<p:sldId id="${256 + i}" r:id="rId${i + 2}"/>`).join('');
  arquivos.push({
    nome: 'ppt/presentation.xml',
    dados: codificador.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ' +
      'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
      'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">' +
      '<p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>' +
      `<p:sldIdLst>${idsSlides}</p:sldIdLst>` +
      '<p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>'),
  });
  arquivos.push({
    nome: 'ppt/_rels/presentation.xml.rels',
    dados: codificador.encode(rels([
      { id: 'rId1', tipo: `${REL}/slideMaster`, alvo: 'slideMasters/slideMaster1.xml' },
      ...slides.map((_, i) => ({
        id: `rId${i + 2}`, tipo: `${REL}/slide`, alvo: `slides/slide${i + 1}.xml`,
      })),
      { id: `rId${slides.length + 2}`, tipo: `${REL}/theme`, alvo: 'theme/theme1.xml' },
    ])),
  });
  arquivos.push({ nome: 'ppt/slideMasters/slideMaster1.xml', dados: codificador.encode(MESTRE_XML) });
  arquivos.push({
    nome: 'ppt/slideMasters/_rels/slideMaster1.xml.rels',
    dados: codificador.encode(rels([
      { id: 'rId1', tipo: `${REL}/slideLayout`, alvo: '../slideLayouts/slideLayout1.xml' },
      { id: 'rId2', tipo: `${REL}/theme`, alvo: '../theme/theme1.xml' },
    ])),
  });
  arquivos.push({ nome: 'ppt/slideLayouts/slideLayout1.xml', dados: codificador.encode(LAYOUT_XML) });
  arquivos.push({
    nome: 'ppt/slideLayouts/_rels/slideLayout1.xml.rels',
    dados: codificador.encode(rels([
      { id: 'rId1', tipo: `${REL}/slideMaster`, alvo: '../slideMasters/slideMaster1.xml' },
    ])),
  });
  arquivos.push({ nome: 'ppt/theme/theme1.xml', dados: codificador.encode(TEMA_XML) });

  slides.forEach((slide, i) => {
    const imagem = imagemDoSlide.get(i);
    arquivos.push({
      nome: `ppt/slides/slide${i + 1}.xml`,
      dados: codificador.encode(slideXml(slide, i === 0, Boolean(imagem))),
    });
    arquivos.push({
      nome: `ppt/slides/_rels/slide${i + 1}.xml.rels`,
      dados: codificador.encode(rels([
        { id: 'rId1', tipo: `${REL}/slideLayout`, alvo: '../slideLayouts/slideLayout1.xml' },
        ...(imagem ? [{ id: 'rId2', tipo: `${REL}/image`, alvo: `../media/${imagem}` }] : []),
      ])),
    });
  });
  for (const imagem of imagens) {
    arquivos.push({ nome: `ppt/media/${imagem.nome}`, dados: imagem.bytes });
  }

  return montarZip(arquivos);
}

/** Atalho: entrada (+ anotações do projeto) → bytes do .pptx. */
export function exportarSlidesPptx(
  entrada: CadernoEntrada,
  filhas: CadernoEntrada[] = [],
): Uint8Array {
  return montarPptx(slidesDaEntrada(entrada, filhas), entrada.titulo);
}
