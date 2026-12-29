import { Children, isValidElement, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { DaletModuleProps } from '../../types/navigation';
import { getBiblicalTextService } from '../../services/biblicalTextService';

/**
 * Peças comuns do Simbolismo e Tipologia (corte de peso, lote 2):
 * sumário das 110 seções e os componentes Ref/Secao/Figura/Nivel,
 * compartilhados pela capa (no módulo) e por cada categoria
 * preguiçosa em ./simbolismo/. Sem texto editorial aqui.
 */
export const SECOES=[
 {id:'simb-capa',titulo:'Capa: o Cordeiro de Deus'},
 {id:'simb-categorias',titulo:'Categorias da enciclopédia'},
 {id:'simb-metodo',titulo:'Método e sistema de evidências A–E'},
 {id:'simb-cordeiro-intro',titulo:'Cordeiro: introdução e contexto'},
 {id:'simb-cordeiro-linguas',titulo:'Cordeiro nas línguas originais'},
 {id:'simb-cordeiro-pascoa',titulo:'O cordeiro pascal e os sacrifícios'},
 {id:'simb-cordeiro-servo',titulo:'Isaías 53: o Servo como cordeiro'},
 {id:'simb-cordeiro-joao',titulo:'João Batista e o Novo Testamento'},
 {id:'simb-cordeiro-apocalipse',titulo:'O Cordeiro no Apocalipse: dimensão simbólica'},
 {id:'simb-cordeiro-debates',titulo:'Interpretações, divergências e erros'},
 {id:'simb-cordeiro-sintese',titulo:'Síntese, conexões e bibliografia'},
 {id:'simb-agua',titulo:'Água: vida, purificação e Espírito'},
 {id:'simb-fogo',titulo:'Fogo: presença, juízo e purificação'},
 {id:'simb-vento',titulo:'Vento e sopro: ruach e pneuma'},
 {id:'simb-luz',titulo:'Luz e trevas'},
 {id:'simb-rocha',titulo:'Rocha: refúgio e pedra angular'},
 {id:'simb-arvore',titulo:'Árvore: vida, fruto e corte'},
 {id:'simb-semente',titulo:'Semente: palavra, descendência e ressurreição'},
 {id:'simb-leao',titulo:'Leão: realeza e perigo'},
 {id:'simb-serpente',titulo:'Serpente: engano e serpente de bronze'},
 {id:'simb-aguia',titulo:'Águia: força renovada e juízo veloz'},
 {id:'simb-pomba',titulo:'Pomba: Espírito, inocência e lamento'},
 {id:'simb-peixe',titulo:'Peixe: provisão e pescadores de homens'},
 {id:'simb-cavalo',titulo:'Cavalo: guerra, força e confiança'},
 {id:'simb-bode',titulo:'Bode: expiação e separação'},
 {id:'simb-cajado',titulo:'Cajado e cetro: conduzir e reinar'},
 {id:'simb-espada',titulo:'Espada e escudo: palavra, guerra e proteção'},
 {id:'simb-coroa',titulo:'Coroa: realeza, vitória e espinhos'},
 {id:'simb-selo',titulo:'Selo, anel e chave: autoridade e garantia'},
 {id:'simb-porta',titulo:'Porta: entrada, limiar e Cristo'},
 {id:'simb-lampada',titulo:'Lâmpada e candelabro: luz que não se esconde'},
 {id:'simb-calice',titulo:'Cálice e taça: porção, ira e nova aliança'},
 {id:'simb-trono',titulo:'Trono: governo e presença'},
 {id:'simb-manto',titulo:'Manto e véu: cobertura e acesso'},
 {id:'simb-vaso',titulo:'Vaso e pergaminho: fragilidade e palavra guardada'},
 {id:'simb-cores',titulo:'Cores: branco, vermelho, azul e púrpura'},
 {id:'simb-metais',titulo:'Ouro, prata, bronze e linho'},
 {id:'simb-incenso',titulo:'Incenso, óleo e sal'},
 {id:'simb-numeros-metodo',titulo:'Números: método e o erro da numerologia'},
 {id:'simb-numero-um-dois',titulo:'Um e dois: unidade e testemunho'},
 {id:'simb-numero-tres-quatro',titulo:'Três e quatro: intensidade e totalidade'},
 {id:'simb-numero-cinco-seis',titulo:'Cinco e seis: Torá e o homem'},
 {id:'simb-numero-sete',titulo:'Sete: completude e sábado'},
 {id:'simb-numero-dez-doze',titulo:'Dez e doze: mandamentos, tribos e apóstolos'},
 {id:'simb-numero-quarenta',titulo:'Quarenta, cinquenta e setenta'},
 {id:'simb-numero-666',titulo:'666 e mil: cálculo antigo e plenitude'},
 {id:'simb-eden',titulo:'Éden e jardim'},
 {id:'simb-monte',titulo:'Monte: encontro e envio'},
 {id:'simb-vale-deserto',titulo:'Vale e deserto: prova e voz'},
 {id:'simb-rio-jordao',titulo:'Rio, mar, Jordão e fonte'},
 {id:'simb-jerusalem',titulo:'Jerusalém e Sião'},
 {id:'simb-babilonia-egito',titulo:'Babilônia e Egito'},
 {id:'simb-vinha',titulo:'Vinha e jardim: videira verdadeira'},
 {id:'simb-tab-caminho',titulo:'Tabernáculo: porta, altar e pia'},
 {id:'simb-tab-mesa-candelabro',titulo:'Mesa dos pães e candelabro'},
 {id:'simb-tab-incenso-veu',titulo:'Altar do incenso e véu'},
 {id:'simb-tab-arca-querubins',titulo:'Arca e querubins'},
 {id:'simb-tab-vestes',titulo:'Vestes sacerdotais'},
 {id:'simb-festa-pascoa',titulo:'Páscoa e Pães Asmos'},
 {id:'simb-festa-primicias',titulo:'Primícias e Pentecostes'},
 {id:'simb-festa-trombetas',titulo:'Trombetas'},
 {id:'simb-festa-expiacao',titulo:'Dia da Expiação'},
 {id:'simb-festa-tabernaculos',titulo:'Tabernáculos'},
 {id:'simb-festa-dedicacao-purim',titulo:'Dedicação e Purim'},
 {id:'simb-sac-holocausto',titulo:'Holocausto: a oferta que sobe inteira'},
 {id:'simb-sac-cereais-pacifica',titulo:'Oferta de cereais e oferta pacífica'},
 {id:'simb-sac-pecado-culpa',titulo:'Oferta pelo pecado e oferta pela culpa'},
 {id:'simb-sac-sangue-maos',titulo:'Sangue e imposição das mãos'},
 {id:'simb-sac-cinzas-novilha',titulo:'Cinzas e novilha vermelha'},
 {id:'simb-inst-sacerdocio',titulo:'Sacerdócio: mediar, abençoar e ensinar'},
 {id:'simb-inst-rei-profeta',titulo:'Rei e profeta'},
 {id:'simb-inst-alianca-lei',titulo:'Aliança e lei'},
 {id:'simb-inst-circuncisao-sabado',titulo:'Circuncisão e sábado'},
 {id:'simb-inst-casamento-familia',titulo:'Casamento e família'},
 {id:'simb-inst-adocao-heranca',titulo:'Adoção e herança'},
 {id:'simb-inst-cidade-refugio',titulo:'Cidade de refúgio'},
 {id:'simb-pers-adao',titulo:'Adão e o último Adão'},
 {id:'simb-pers-abel-noe',titulo:'Abel e Noé: sangue que fala e arca que salva'},
 {id:'simb-pers-melquisedeque-abraao',titulo:'Melquisedeque e Abraão: rei-sacerdote e pai da fé'},
 {id:'simb-pers-isaque-jose',titulo:'Isaque e José: lenha, cordeiro e perdão'},
 {id:'simb-pers-moises',titulo:'Moisés: o profeta como Moisés'},
 {id:'simb-pers-josue-sansao',titulo:'Josué e Sansão: descanso e força em debate'},
 {id:'simb-pers-rute',titulo:'Rute: a gentia e o resgatador'},
 {id:'simb-pers-davi-salomao',titulo:'Davi e Salomão: filho de Davi e maior que Salomão'},
 {id:'simb-pers-elias-eliseu',titulo:'Elias e Eliseu: espírito, manto e porção dobrada'},
 {id:'simb-pers-jonas',titulo:'Jonas: o sinal dos três dias'},
 {id:'simb-pers-daniel',titulo:'Daniel: filho do homem e fidelidade no exílio'},
 {id:'simb-pers-ester-neemias',titulo:'Ester e Neemias: tipo, padrão ou exemplo?'},
 {id:'simb-sonhos-metodo',titulo:'Sonhos e visões: método'},
 {id:'simb-sonhos-jaco',titulo:'Jacó: a escada e a casa de Deus'},
 {id:'simb-sonhos-jose-farao',titulo:'José e o faraó: vacas e espigas'},
 {id:'simb-sonhos-nabucodonosor',titulo:'Nabucodonosor: estátua e árvore'},
 {id:'simb-sonhos-daniel',titulo:'Daniel: animais e chifres'},
 {id:'simb-sonhos-ezequiel',titulo:'Ezequiel: rodas, ossos e rio'},
 {id:'simb-sonhos-zacarias',titulo:'Zacarias: candelabro e oliveiras'},
 {id:'simb-sonhos-pedro',titulo:'Pedro: o lençol do céu'},
 {id:'simb-sonhos-paulo',titulo:'Paulo: Macedônia e terceiro céu'},
 {id:'simb-sonhos-joao',titulo:'João em Patmos: linguagem das imagens'},
 {id:'simb-cristo-oficios',titulo:'Cristo profeta, sacerdote e rei'},
 {id:'simb-cristo-cordeiro-pao-luz',titulo:'Cristo Cordeiro, pão e luz'},
 {id:'simb-cristo-pastor-porta-videira',titulo:'Cristo pastor, porta e videira'},
 {id:'simb-cristo-pedra-noivo-cabeca',titulo:'Cristo pedra, noivo e cabeça'},
 {id:'simb-glossario-figuras',titulo:'Glossário I: símbolo e figuras de linguagem'},
 {id:'simb-glossario-tipologia',titulo:'Glossário II: tipo, antítipo e hermenêutica'},
 {id:'simb-glossario-evidencia',titulo:'Glossário III: evidência e prova'},
 {id:'simb-biblioteca-classicos',titulo:'Biblioteca I: Fairbairn, Bullinger e Jukes'},
 {id:'simb-biblioteca-dicionarios',titulo:'Biblioteca II: Easton, Smith e Terry'},
 {id:'simb-curiosidades',titulo:'Curiosidades dos símbolos'},
 {id:'simb-indice-categorias',titulo:'Índice das categorias A–M e busca'},
 {id:'simb-fechamento',titulo:'Fechamento: do Cordeiro à cidade'},
];

export type PropsCategoria={
 abrir:Abrir;
 onNavigateModule:DaletModuleProps['onNavigateModule'];
};
export type Referencia={bookId:string;bookName:string;chapter:number;verse:number;elementName:string};
export type Abrir=(r:Referencia)=>void;
type Previa={estado:'carregando'}|{estado:'pronta';versiculos:{numero:number;texto:string}[]}|{estado:'erro'};
const cachePrevia=new Map<string,Promise<{numero:number;texto:string}[]>>();
function versiculoFinalDoRotulo(rotulo:string,inicial:number){
 const faixa=rotulo.match(/:(\d+)\s*[–-]\s*(\d+)$/);
 return faixa?Math.max(inicial,Number(faixa[2])):inicial;
}
function carregarPreviaArc(livro:string,capitulo:number,inicial:number,final:number){
 const chave=`ARC:${livro}:${capitulo}:${inicial}-${final}`;
 let promessa=cachePrevia.get(chave);
 if(!promessa){
  promessa=getBiblicalTextService().getPassage(livro,capitulo,inicial,final,'ARC')
   .then((passagem)=>passagem.verses.map((v)=>({numero:v.verseNumber,texto:v.text.trim()})).filter((v)=>v.texto));
  cachePrevia.set(chave,promessa);
  promessa.catch(()=>cachePrevia.delete(chave));
 }
 return promessa;
}
export function Ref({rotulo,livro,nome,capitulo,versiculo,assunto,abrir}:{rotulo:string;livro:string;nome:string;capitulo:number;versiculo:number;assunto:string;abrir:Abrir}){
 const [previa,setPrevia]=useState<Previa|null>(null);
 const [posicao,setPosicao]=useState<{left:number;top:number;acima:boolean}|null>(null);
 const botaoRef=useRef<HTMLButtonElement|null>(null);
 const final=versiculoFinalDoRotulo(rotulo,versiculo);
 const mostrar=()=>{
  const caixa=botaoRef.current?.getBoundingClientRect();
  if(caixa){
   const largura=Math.min(352,window.innerWidth-32);
   const left=Math.min(Math.max(16,caixa.left+caixa.width/2-largura/2),window.innerWidth-largura-16);
   const acima=caixa.top>300;
   setPosicao({left,top:acima?caixa.top-10:caixa.bottom+10,acima});
  }
  setPrevia((atual)=>atual?.estado==='pronta'?atual:{estado:'carregando'});
  carregarPreviaArc(livro,capitulo,versiculo,final)
   .then((versiculos)=>setPrevia(versiculos.length?{estado:'pronta',versiculos}:{estado:'erro'}))
   .catch(()=>setPrevia({estado:'erro'}));
 };
 const esconder=()=>{setPrevia(null);setPosicao(null);};
 return <>
  <button ref={botaoRef} type="button" onMouseEnter={mostrar} onMouseLeave={esconder} onFocus={mostrar} onBlur={esconder} onKeyDown={(e)=>{if(e.key==='Escape')esconder();}} onClick={()=>abrir({bookId:livro,bookName:nome,chapter:capitulo,verse:versiculo,elementName:assunto})} aria-label={`${rotulo}: passar o mouse para ver o texto ARC; clicar para abrir no Leitor`} className="cursor-pointer font-semibold text-[var(--dalet-gold-700)] underline decoration-dotted underline-offset-2">{rotulo}</button>
  {previa&&posicao?createPortal(<div role="tooltip" className="pointer-events-none fixed z-[90] max-h-72 w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] p-4 text-left shadow-xl" style={{left:posicao.left,top:posicao.top,transform:posicao.acima?'translateY(-100%)':'none'}}>
   <p className="mb-2 text-xs font-semibold tracking-[0.14em] text-[var(--dalet-gold-700)]">{nome} {capitulo}:{versiculo}{final>versiculo?`-${final}`:''} · ARC</p>
   {previa.estado==='carregando'?<p className="text-sm text-[var(--dalet-ink-muted)]">Carregando o texto…</p>:previa.estado==='erro'?<p className="text-sm text-[var(--dalet-ink-muted)]">O texto não veio agora. Clique para abrir no Leitor.</p>:<div className="space-y-2">{previa.versiculos.map((v)=><p key={v.numero} className="text-sm leading-relaxed text-[var(--dalet-ink)]"><sup className="mr-1 font-semibold text-[var(--dalet-gold-700)]">{v.numero}</sup>{v.texto}</p>)}</div>}
  </div>,document.body):null}
 </>;
}
export function Secao({id,etiqueta,titulo,children}:{id:string;etiqueta:string;titulo:string;children:React.ReactNode}){
 const itens=Children.toArray(children);
 const figura=itens.find((item)=>isValidElement(item)&&item.type===Figura);
 const assuntos=itens.filter((item)=>item!==figura);
 const painel="space-y-3 bg-[var(--dalet-ivory)] p-5 text-[15px] leading-relaxed text-[var(--dalet-ink)] sm:p-6 [&_button]:text-[var(--dalet-gold-700)] [&_li]:text-justify [&_p]:text-justify [&_p]:[hyphens:auto] [&_strong]:text-[var(--dalet-olive-950)]";
 const tituloSumario=SECOES.find((s)=>s.id===id)?.titulo;
 return <section id={id} aria-label={titulo} className="scroll-mt-24 space-y-3">{tituloSumario?<h2 className="dalet-sumario-titulo" data-sumario-titulo={id}>{tituloSumario}</h2>:null}<p className="text-center text-xs font-semibold tracking-[0.18em] text-[var(--dalet-gold-700)]">{etiqueta}</p><h3 className="text-center font-dalet-display text-lg text-[var(--dalet-olive-950)] sm:text-xl">{titulo}</h3>{figura?<div className="flex w-full flex-col overflow-hidden rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] shadow-sm">{figura}<div className={painel}>{assuntos}</div></div>:<div className={`overflow-hidden rounded-2xl border border-[var(--dalet-border)] shadow-sm ${painel}`}>{assuntos}</div>}</section>;
}
export function Figura({src,alt,legenda}:{src:string;alt:string;legenda:string}){
 return <figure className="w-full"><div className="aspect-video w-full overflow-hidden"><img src={src} alt={alt} loading="lazy" className="h-full w-full object-cover object-center" /></div><figcaption className="bg-[var(--dalet-ivory)] px-5 pt-3 text-center text-xs leading-relaxed text-[var(--dalet-ink-muted)]">{legenda}</figcaption></figure>;
}
export function Nivel({letra,texto}:{letra:string;texto:string}){
 return <span className="mr-1 inline-block rounded-full border border-[var(--dalet-border)] px-2 py-0.5 text-xs font-semibold">Nível {letra} · {texto}</span>;
}
