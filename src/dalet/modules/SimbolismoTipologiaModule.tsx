import { Children, isValidElement, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { DaletModuleProps } from '../types/navigation';
import { abrirVersiculo } from '../core/destinos';
import { getBiblicalTextService } from '../services/biblicalTextService';
import { NavegacaoEditorialRevista } from '../components/NavegacaoEditorialRevista';
import { consumirRetornoRevista, guardarRetornoRevista, rolarParaPontoExatoRevista } from '../components/retornoRevista';
import imgCapa from '../../assets/images/simbolismo/simb-capa-cordeiro-v1.webp';
import imgServo from '../../assets/images/simbolismo/simb-cordeiro-servo-v1.webp';
import imgJoao from '../../assets/images/simbolismo/simb-cordeiro-joao-v1.webp';
import imgMesa from '../../assets/images/simbolismo/simb-mesa-estudo-simbolos-v1.webp';

/**
 * SIMBOLISMO E TIPOLOGIA BÍBLICA — lote 1 preparado localmente em
 * 25 dez 2026, a pedido de Genildo (prompt mestre): enciclopédia
 * visual e revista eletrônica teológica, substituindo por inteiro a
 * rede de dossiês anterior deste módulo (nada antigo por baixo).
 * Sem duplicar a Escatologia (últimas coisas moram lá; aqui, só a
 * dimensão simbólica, com link), o Santuário (arquitetura e peças
 * moram lá), os Tempos de Deus (calendário e festas) nem o Centro
 * de Estudos (línguas e ferramentas). Padrão aprovado: banner de
 * margem a margem, assunto embaixo, fundo claro, texto justificado,
 * títulos ao centro, legenda com a natureza de cada imagem,
 * referência com prévia ARC no mouse e clique direto ao Leitor,
 * retorno exato. Estudo gerado por IA · não revisado.
 */
const SECOES=[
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
];
const CATEGORIAS=[
 {letra:'A',nome:'Elementos naturais',assuntos:'água · fogo · vento e sopro · terra · rocha · montanhas · vales · rios · mares · luz e trevas · nuvens · sol, lua e estrelas · chuva · árvores · sementes e frutos'},
 {letra:'B',nome:'Animais',assuntos:'cordeiro · ovelha · bode · leão · serpente · águia · pomba · corvo · peixe · cavalo · boi · urso · lobo · raposa · gafanhoto · abelha'},
 {letra:'C',nome:'Objetos e utensílios',assuntos:'cajado · vara · cetro · espada · escudo · coroa · anel e selo · chave · porta · lâmpada e candelabro · taça e cálice · mesa · trono · manto · véu · vaso · pergaminho · pedra'},
 {letra:'D',nome:'Cores e materiais',assuntos:'branco · preto · vermelho e escarlate · azul · púrpura · verde · ouro · prata · bronze · ferro · madeira · linho e lã · couro · pedras preciosas · incenso · mirra · óleo · sal'},
 {letra:'E',nome:'Números',assuntos:'um · dois · três · quatro · cinco · seis · sete · oito · dez · doze · quarenta · cinquenta · setenta · cem · cento e quarenta e quatro · mil'},
 {letra:'F',nome:'Espaços e geografia',assuntos:'Éden e jardim · deserto · monte · vale · cidade e muralha · casa · tenda · tabernáculo · templo · altar · caverna · sepulcro · Sião · Jerusalém'},
 {letra:'G',nome:'Tabernáculo e templo',assuntos:'arquitetura · utensílios · divisões · materiais e medidas · sacerdócio · vestimentas · elementos sagrados — a planta e as peças moram no Santuário; aqui, o significado simbólico'},
 {letra:'H',nome:'Festas e rituais',assuntos:'Páscoa · Pães Asmos · Primícias · Pentecostes · Trombetas · Dia da Expiação · Tabernáculos · sábado · jubileu · unção · consagração · purificação — o calendário mora nos Tempos de Deus; aqui, a tipologia'},
 {letra:'I',nome:'Sacrifícios',assuntos:'holocausto · oferta de cereais · oferta pacífica · oferta pelo pecado · oferta pela culpa · sangue · altar · incenso · expiação'},
 {letra:'J',nome:'Personagens tipológicos',assuntos:'Adão · Abel · Noé · Melquisedeque · Abraão · Isaque · Jacó · José · Moisés · Arão · Josué · Davi · Salomão · Jonas · Jó · Ester · Rute'},
 {letra:'K',nome:'Instituições tipológicas',assuntos:'sacerdócio · realeza · profetismo · aliança · templo · tabernáculo · Páscoa · maná · Êxodo · travessia do mar'},
 {letra:'L',nome:'Sonhos e visões',assuntos:'estátuas · animais · chifres · árvores · metais · rios · montanhas · pergaminhos · seres celestiais — a sequência profética mora na Escatologia; aqui, a linguagem das imagens'},
 {letra:'M',nome:'Cristologia tipológica',assuntos:'Adão e Cristo · cordeiro pascal · maná · rocha · serpente de bronze · Moisés · Melquisedeque · sacerdócio · templo · pedra angular · pastor'},
];
type Referencia={bookId:string;bookName:string;chapter:number;verse:number;elementName:string};
type Abrir=(r:Referencia)=>void;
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
function Ref({rotulo,livro,nome,capitulo,versiculo,assunto,abrir}:{rotulo:string;livro:string;nome:string;capitulo:number;versiculo:number;assunto:string;abrir:Abrir}){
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
function Secao({id,etiqueta,titulo,children}:{id:string;etiqueta:string;titulo:string;children:React.ReactNode}){
 const itens=Children.toArray(children);
 const figura=itens.find((item)=>isValidElement(item)&&item.type===Figura);
 const assuntos=itens.filter((item)=>item!==figura);
 const painel="space-y-3 bg-[var(--dalet-ivory)] p-5 text-[15px] leading-relaxed text-[var(--dalet-ink)] sm:p-6 [&_button]:text-[var(--dalet-gold-700)] [&_li]:text-justify [&_p]:text-justify [&_p]:[hyphens:auto] [&_strong]:text-[var(--dalet-olive-950)]";
 return <section id={id} aria-label={titulo} className="scroll-mt-24 space-y-3"><p className="text-center text-xs font-semibold tracking-[0.18em] text-[var(--dalet-gold-700)]">{etiqueta}</p><h3 className="text-center font-dalet-display text-lg text-[var(--dalet-olive-950)] sm:text-xl">{titulo}</h3>{figura?<div className="flex w-full flex-col overflow-hidden rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] shadow-sm">{figura}<div className={painel}>{assuntos}</div></div>:<div className={`overflow-hidden rounded-2xl border border-[var(--dalet-border)] shadow-sm ${painel}`}>{assuntos}</div>}</section>;
}
function Figura({src,alt,legenda}:{src:string;alt:string;legenda:string}){
 return <figure className="w-full"><div className="aspect-video w-full overflow-hidden"><img src={src} alt={alt} loading="lazy" className="h-full w-full object-cover object-center" /></div><figcaption className="bg-[var(--dalet-ivory)] px-5 pt-3 text-center text-xs leading-relaxed text-[var(--dalet-ink-muted)]">{legenda}</figcaption></figure>;
}
function Nivel({letra,texto}:{letra:string;texto:string}){
 return <span className="mr-1 inline-block rounded-full border border-[var(--dalet-border)] px-2 py-0.5 text-xs font-semibold">Nível {letra} · {texto}</span>;
}
export default function SimbolismoTipologiaModule({onNavigateModule,onSelectTool}:DaletModuleProps){
 const retornoTratado=useRef(false);
 const [busca,setBusca]=useState('');
 useEffect(()=>{if(retornoTratado.current)return;retornoTratado.current=true;const r=consumirRetornoRevista('simbolismo-tipologia');if(r)rolarParaPontoExatoRevista(r.scrollTop);},[]);
 const abrir:Abrir=(referencia)=>{
  guardarRetornoRevista('simbolismo-tipologia','SIMBOLISMO E TIPOLOGIA',{});
  onSelectTool({id:`simb-ref-${referencia.bookName}-${referencia.chapter}-${referencia.verse}`,code:'SIMBOLISMO-REF',title:`${referencia.bookName} ${referencia.chapter}:${referencia.verse}`,category:'SIMBOLISMO E TIPOLOGIA',summary:`Passagem aberta a partir de "${referencia.elementName}" no Leitor Bíblico.`,availabilityLabel:'Via Simbolismo e Tipologia',iconName:'layers',targetModuleId:'leitura-biblica',contextNotes:[`Assunto investigado: ${referencia.elementName}`]});
  onNavigateModule('leitura-biblica',abrirVersiculo(referencia.bookId,referencia.chapter,referencia.verse));
 };
 const termo=busca.trim().toLowerCase();
 const categoriasVisiveis=useMemo(()=>termo?CATEGORIAS.filter((c)=>(c.nome+' '+c.assuntos).toLowerCase().includes(termo)):CATEGORIAS,[termo]);
 const cordeiroNaBusca=!termo||'cordeiro pascal servo isaías joão batista sacrifício'.includes(termo)||termo.length<3;
 return <div className="space-y-5 p-4 sm:p-5">
  <NavegacaoEditorialRevista rotulo="SIMBOLISMO E TIPOLOGIA" sumarioId="simbolismo-sumario" secoes={SECOES} moduleId="simbolismo-tipologia" capturarEstado={()=>({})} />
  <header className="space-y-1 border-b border-[var(--dalet-border)] pb-3 text-center">
   <p className="text-xs font-semibold tracking-[0.18em] text-[var(--dalet-gold-700)]">ENCICLOPÉDIA VISUAL · REVISTA ELETRÔNICA TEOLÓGICA</p>
   <h3 className="font-dalet-display text-2xl text-[var(--dalet-olive-950)]">SIMBOLISMO E TIPOLOGIA BÍBLICA</h3>
   <p className="mx-auto max-w-4xl text-justify text-sm leading-relaxed text-[var(--dalet-ink-muted)] [hyphens:auto]">Símbolos, tipos e antítipos, figuras de linguagem e correspondências de Gênesis ao Apocalipse — cada assunto com história, línguas originais, desenvolvimento nas Escrituras e selo de evidência. Passe o mouse sobre uma referência para ver o texto; clique para abrir direto na Bíblia, sem perder o lugar. Estudo gerado por IA · não revisado.</p>
   <div className="mx-auto max-w-xl pt-2">
    <input value={busca} onChange={(e)=>setBusca(e.target.value)} type="search" aria-label="Buscar símbolo, categoria ou assunto" placeholder="Buscar símbolo, categoria ou assunto…" className="w-full rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] px-4 py-2 text-center text-sm text-[var(--dalet-ink)] outline-none focus:border-[var(--dalet-gold-700)]" />
   </div>
  </header>

  <Secao id="simb-capa" etiqueta="MATÉRIA DE CAPA" titulo="Eis o Cordeiro de Deus: o símbolo que atravessa a Bíblia inteira">
   <Figura src={imgCapa} alt="Cordeiro pascal ao entardecer diante da casa hebreia com a porta marcada" legenda="Representação artística — o cordeiro da Páscoa diante da casa marcada com sangue, na noite da saída do Egito (Êxodo 12). Não é fotografia nem reconstrução arqueológica." />
   <p>Nenhum outro símbolo costura as Escrituras como o <strong>cordeiro</strong>. Ele aparece na primeira Páscoa, quando o sangue na verga da porta livra as casas de Israel, <Ref rotulo="Êxodo 12:3-13" livro="exo" nome="Êxodo" capitulo={12} versiculo={3} assunto="Capa: cordeiro pascal" abrir={abrir}/>; reaparece no Servo que emudece como cordeiro diante dos tosquiadores, <Ref rotulo="Isaías 53:7" livro="isa" nome="Isaías" capitulo={53} versiculo={7} assunto="Capa: Servo cordeiro" abrir={abrir}/>; é apontado por João Batista no Jordão — «eis o Cordeiro de Deus, que tira o pecado do mundo», <Ref rotulo="João 1:29" livro="joa" nome="João" capitulo={1} versiculo={29} assunto="Capa: Cordeiro de Deus" abrir={abrir}/> — e fecha a Bíblia de pé no centro do trono, <Ref rotulo="Apocalipse 5:6" livro="apo" nome="Apocalipse" capitulo={5} versiculo={6} assunto="Capa: Cordeiro no trono" abrir={abrir}/>. Esta edição abre a enciclopédia com o estudo completo do Cordeiro: contexto, línguas, tipologia e debates, com o selo de evidência em cada conexão.</p>
   <p>{cordeiroNaBusca?<a href="#simb-cordeiro-intro" className="font-semibold text-[var(--dalet-gold-700)] underline decoration-dotted underline-offset-2">Ler o artigo completo do Cordeiro ↓</a>:<span className="text-[var(--dalet-ink-muted)]">A busca atual não alcança a matéria de capa; limpe a busca para vê-la.</span>}</p>
  </Secao>

  <Secao id="simb-categorias" etiqueta="A ENCICLOPÉDIA" titulo="Treze categorias, do elemento natural à cristologia tipológica">
   <p>Cada categoria reúne os assuntos que serão estudados artigo a artigo, no mesmo padrão editorial da matéria de capa: imagem própria com legenda, contexto histórico e cultural, línguas originais, significado literal e simbólico, relações tipológicas, interpretações e bibliografia. Use a busca no topo para filtrar por símbolo ou assunto.</p>
   <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
    {categoriasVisiveis.map((c)=><div key={c.letra} className="rounded-xl border border-[var(--dalet-border)] bg-white/40 p-4">
     <p className="text-center font-dalet-display text-base text-[var(--dalet-olive-950)]"><span className="text-[var(--dalet-gold-700)]">{c.letra}.</span> {c.nome}</p>
     <p className="pt-1 text-center text-[13px] leading-relaxed text-[var(--dalet-ink-muted)]">{c.assuntos}</p>
    </div>)}
   </div>
   {categoriasVisiveis.length===0?<p className="text-center text-sm text-[var(--dalet-ink-muted)]">Nenhuma categoria alcança «{busca}». Tente o nome do símbolo, como cordeiro, água ou sete.</p>:null}
  </Secao>

  <Secao id="simb-metodo" etiqueta="MÉTODO" titulo="Sistema de evidências A–E: nem toda semelhança é tipologia">
   <Figura src={imgMesa} alt="Mesa de estudo com pergaminhos, candelabro, ramo de oliveira e pedra" legenda="Ilustração explicativa — os instrumentos do estudo: texto, luz, oliveira e pedra, símbolos que a enciclopédia investiga um a um." />
   <p>Antes de afirmar que algo «significa» outra coisa, esta enciclopédia classifica a evidência. <Nivel letra="A" texto="explícito"/> a própria Escritura estabelece a interpretação — como quando Cristo interpreta as sete estrelas e os candelabros, <Ref rotulo="Apocalipse 1:20" livro="apo" nome="Apocalipse" capitulo={1} versiculo={20} assunto="Método: nível A" abrir={abrir}/>. <Nivel letra="B" texto="forte evidência textual"/> citação, alusão ou correspondência demonstrável entre textos. <Nivel letra="C" texto="tradição consistente"/> leitura teológica antiga e coerente, sem declaração explícita. <Nivel letra="D" texto="hipótese discutível"/> proposta argumentada que admite contestação. <Nivel letra="E" texto="especulação"/> associação popular sem sustentação suficiente, apresentada para ser reconhecida e não repetida como doutrina.</p>
   <p>Também se distinguem as figuras: <strong>símbolo</strong> é o objeto ou imagem que representa outra realidade; <strong>metáfora</strong> é a comparação implícita da linguagem; <strong>alegoria</strong> é a narrativa figurada prolongada; <strong>tipo</strong> é a pessoa, instituição ou acontecimento histórico que prefigura outro maior, o <strong>antítipo</strong>; <strong>profecia</strong> é a palavra que anuncia; <strong>padrão narrativo</strong> é a repetição de estrutura entre histórias. Confundir essas categorias é a origem da maioria dos erros que os artigos apontam. As fontes clássicas livres desta enciclopédia — Fairbairn, Bullinger, Easton, Smith, Terry e Jukes, todos em domínio público também para o Brasil — são citadas com edição e endereço na bibliografia de cada artigo; nenhuma tradução moderna protegida é tratada como livre.</p>
  </Secao>

  <Secao id="simb-cordeiro-intro" etiqueta="ARTIGO · ANIMAIS E CRISTOLOGIA TIPOLÓGICA" titulo="O Cordeiro: introdução, mundo bíblico e significado literal">
   <p>No mundo bíblico, o cordeiro não era símbolo abstrato: era alimento, riqueza, roupa e oferta. O rebanho de ovelhas sustentava a família patriarcal — Abraão, Isaque e Jacó são medidos em rebanhos — e o cordeiro de um ano, sem defeito, era o animal das ofertas mais frequentes do culto de Israel: o holocausto contínuo de cada manhã e cada tarde era um cordeiro, <Ref rotulo="Êxodo 29:38-42" livro="exo" nome="Êxodo" capitulo={29} versiculo={38} assunto="Cordeiro: holocausto contínuo" abrir={abrir}/>. A mansidão do animal, que não resiste ao tosquiador nem ao matadouro, tornou-o a imagem natural da inocência que sofre sem revidar — e é essa realidade literal, conhecida por qualquer ouvinte antigo, que dá força a todos os usos figurados posteriores. Símbolo bíblico forte nasce assim: primeiro a coisa real, depois a correspondência.</p>
   <p>A primeira menção sacrificial da Bíblia já coloca um cordeiro no centro da pergunta: Isaque, carregando a lenha, pergunta onde está o cordeiro para o holocausto, e Abraão responde que Deus proverá, <Ref rotulo="Gênesis 22:7-8" livro="gen" nome="Gênesis" capitulo={22} versiculo={7} assunto="Cordeiro: Deus proverá" abrir={abrir}/>. Antes disso, Abel oferece das primícias do rebanho, <Ref rotulo="Gênesis 4:4" livro="gen" nome="Gênesis" capitulo={4} versiculo={4} assunto="Cordeiro: oferta de Abel" abrir={abrir}/>. <Nivel letra="B" texto="forte evidência textual"/> A linha que liga Abel, o monte Moriá, a Páscoa e o Servo não é invenção de pregador: os próprios autores do Novo Testamento a traçam, como se verá seção a seção, e cada elo recebe aqui o seu nível de evidência.</p>
  </Secao>

  <Secao id="simb-cordeiro-linguas" etiqueta="LÍNGUAS ORIGINAIS" titulo="Śeh, kebes, amnós e arníon: o cordeiro nas línguas da Bíblia">
   <p>O hebraico distingue o animal conforme o uso. <strong>Śeh</strong> (שֶׂה) é o animal miúdo do rebanho, cordeiro ou cabrito, palavra da Páscoa: «um cordeiro para cada família», <Ref rotulo="Êxodo 12:3" livro="exo" nome="Êxodo" capitulo={12} versiculo={3} assunto="Línguas: śeh" abrir={abrir}/>, podendo ser cordeiro ou cabrito, <Ref rotulo="Êxodo 12:5" livro="exo" nome="Êxodo" capitulo={12} versiculo={5} assunto="Línguas: śeh ou cabrito" abrir={abrir}/>. <strong>Kebes</strong> (כֶּבֶשׂ) é o cordeiro macho das ofertas do culto, o do holocausto contínuo e das festas. <strong>Ṭāleh</strong> (טָלֶה) é o cordeirinho de leite, imagem de ternura: Samuel oferece um cordeiro de leite, <Ref rotulo="1 Samuel 7:9" livro="1sa" nome="1 Samuel" capitulo={7} versiculo={9} assunto="Línguas: ṭāleh" abrir={abrir}/>, e Isaías promete que o Senhor apascenta e carrega os cordeirinhos no colo, <Ref rotulo="Isaías 40:11" livro="isa" nome="Isaías" capitulo={40} versiculo={11} assunto="Línguas: cordeirinhos no colo" abrir={abrir}/>.</p>
   <p>No grego do Novo Testamento há duas palavras decisivas, e distingui-las evita erro comum. <strong>Amnós</strong> (ἀμνός) é o cordeiro de João Batista e de Pedro: «o Cordeiro de Deus», <Ref rotulo="João 1:29" livro="joa" nome="João" capitulo={1} versiculo={29} assunto="Línguas: amnós" abrir={abrir}/>, «como de um cordeiro imaculado e incontaminado», <Ref rotulo="1 Pedro 1:19" livro="1pe" nome="1 Pedro" capitulo={1} versiculo={19} assunto="Línguas: cordeiro imaculado" abrir={abrir}/>. <strong>Arníon</strong> (ἀρνίον), diminutivo, é a palavra do Apocalipse — vinte e nove ocorrências para Cristo, de pé como havendo sido morto, <Ref rotulo="Apocalipse 5:6" livro="apo" nome="Apocalipse" capitulo={5} versiculo={6} assunto="Línguas: arníon" abrir={abrir}/>. <Nivel letra="D" texto="hipótese discutível"/> Ler o diminutivo como «cordeirinho indefeso» é exagero: no grego tardio o diminutivo frequentemente perdeu a força, e o arníon do Apocalipse vence, julga e reina — a fraqueza aparente e o poder real são o paradoxo do símbolo, não um erro de tradução. Etimologia não decide significado; o contexto decide, e aqui o contexto é de vitória.</p>
  </Secao>

  <Secao id="simb-cordeiro-pascoa" etiqueta="TIPOLOGIA" titulo="O cordeiro pascal, o sangue na porta e o sistema sacrificial">
   <p>Na noite da saída do Egito, cada família imola um cordeiro sem defeito, põe o sangue na verga e nos umbrais da porta, come a carne assada com pães asmos e ervas amargas, sem quebrar osso algum, <Ref rotulo="Êxodo 12:5-13" livro="exo" nome="Êxodo" capitulo={12} versiculo={5} assunto="Páscoa: sangue na porta" abrir={abrir}/>. O sinal não é magia: é obediência visível que marca quem pertence ao povo que Deus está libertando, e a festa vira memorial perpétuo, refeita ano a ano para ensinar os filhos, <Ref rotulo="Êxodo 12:24-27" livro="exo" nome="Êxodo" capitulo={12} versiculo={24} assunto="Páscoa: memorial" abrir={abrir}/>. No culto do tabernáculo e do templo, o cordeiro continua: holocausto contínuo, ofertas das festas, e no Dia da Expiação o sangue aspergido sobre o propiciatório, <Ref rotulo="Levítico 16:14-15" livro="lev" nome="Levítico" capitulo={16} versiculo={14} assunto="Sacrifícios: expiação" abrir={abrir}/>. A arquitetura e as peças desse culto moram no módulo do Santuário; aqui importa a lógica simbólica: vida inocente entregue, sangue que marca e purifica, refeição que incorpora o povo à libertação.</p>
   <p><Nivel letra="A" texto="explícito"/> A correspondência pascal não é dedução nossa: Paulo declara «Cristo, nossa Páscoa, foi sacrificado por nós», <Ref rotulo="1 Coríntios 5:7" livro="1co" nome="1 Coríntios" capitulo={5} versiculo={7} assunto="Páscoa: Cristo nossa Páscoa" abrir={abrir}/>, e João registra que nenhum osso de Jesus foi quebrado na cruz, citando a prescrição do cordeiro, <Ref rotulo="João 19:36" livro="joa" nome="João" capitulo={19} versiculo={36} assunto="Páscoa: osso não quebrado" abrir={abrir}/>. <Nivel letra="B" texto="forte evidência textual"/> O sangue que livra da morte, a refeição da nova aliança e a saída da escravidão para a liberdade formam o arco que os apóstolos leem de Êxodo à cruz e à ceia. <Nivel letra="E" texto="especulação"/> Já atribuir significado doutrinário a cada detalhe — o tempero das ervas, o modo de assar, o horário exato — sem texto que o estabeleça é o tipo de associação que esta enciclopédia marca e não repete como ensino.</p>
  </Secao>

  <Secao id="simb-cordeiro-servo" etiqueta="PROFECIA E TIPO" titulo="Isaías 53: o Servo levado como cordeiro ao matadouro">
   <Figura src={imgServo} alt="Servo sofredor de cabeça baixa ao lado do cordeiro tosquiado" legenda="Representação artística — o Servo de Isaías 53 ao lado do cordeiro diante dos tosquiadores: imagem de silêncio e entrega, não retrato histórico." />
   <p>O quarto cântico do Servo concentra a imagem: «foi oprimido e afligido, mas não abriu a boca; como um cordeiro foi levado ao matadouro, e como a ovelha muda perante os seus tosquiadores, ele não abriu a boca», <Ref rotulo="Isaías 53:7" livro="isa" nome="Isaías" capitulo={53} versiculo={7} assunto="Servo: cordeiro ao matadouro" abrir={abrir}/>. O contexto é de substituição declarada: «ele foi ferido pelas nossas transgressões», «o Senhor fez cair sobre ele a iniquidade de nós todos», <Ref rotulo="Isaías 53:5-6" livro="isa" nome="Isaías" capitulo={53} versiculo={5} assunto="Servo: substituição" abrir={abrir}/>, e a sua alma é posta «como oferta pelo pecado», <Ref rotulo="Isaías 53:10" livro="isa" nome="Isaías" capitulo={53} versiculo={10} assunto="Servo: oferta pelo pecado" abrir={abrir}/> — linguagem do culto aplicada a uma pessoa, o que já é, no próprio Antigo Testamento, a passagem do animal ao Servo.</p>
   <p><Nivel letra="A" texto="explícito"/> O Novo Testamento lê o cântico em Jesus sem hesitar: Filipe anuncia Jesus ao eunuco a partir exatamente deste texto, <Ref rotulo="Atos 8:32-35" livro="ato" nome="Atos" capitulo={8} versiculo={32} assunto="Servo: Filipe e o eunuco" abrir={abrir}/>, e Pedro aplica as feridas do Servo à cruz, <Ref rotulo="1 Pedro 2:24" livro="1pe" nome="1 Pedro" capitulo={2} versiculo={24} assunto="Servo: pelas feridas" abrir={abrir}/>. <Nivel letra="C" texto="tradição consistente"/> A identidade do Servo foi debatida — Israel, o remanescente, o profeta, o Messias — e leituras coletivas existem na história da interpretação judaica e acadêmica; o artigo as registra sem escondê-las, e declara que a leitura cristã apostólica é a que esta enciclopédia segue, com a evidência acima.</p>
  </Secao>

  <Secao id="simb-cordeiro-joao" etiqueta="NOVO TESTAMENTO" titulo="João Batista aponta, os apóstolos desenvolvem">
   <Figura src={imgJoao} alt="João Batista no Jordão apontando para Jesus que se aproxima" legenda="Representação artística — João Batista aponta Jesus no Jordão: «Eis o Cordeiro de Deus» (João 1:29)." />
   <p>«Eis o Cordeiro de Deus, que tira o pecado do mundo» junta num título só a Páscoa, o Servo e o culto: cordeiro, de Deus — dado por Deus, como no monte Moriá — e com a função de tirar o pecado, <Ref rotulo="João 1:29" livro="joa" nome="João" capitulo={1} versiculo={29} assunto="João: Cordeiro de Deus" abrir={abrir}/>. Pedro desenvolve o preço: resgatados «com o precioso sangue de Cristo, como de um cordeiro imaculado e incontaminado», <Ref rotulo="1 Pedro 1:18-19" livro="1pe" nome="1 Pedro" capitulo={1} versiculo={18} assunto="João: sangue precioso" abrir={abrir}/>. Hebreus lê o sistema inteiro como sombra que aponta para a oferta única, <Ref rotulo="Hebreus 10:1-14" livro="heb" nome="Hebreus" capitulo={10} versiculo={1} assunto="João: sombra e oferta única" abrir={abrir}/>, e o próprio Jesus se apresenta no caminho de Emaús lendo Moisés e os profetas a seu respeito, <Ref rotulo="Lucas 24:27" livro="luc" nome="Lucas" capitulo={24} versiculo={27} assunto="João: Moisés e os profetas" abrir={abrir}/>.</p>
   <p><Nivel letra="B" texto="forte evidência textual"/> O desenvolvimento é progressivo e declaradamente tipológico: o animal real do culto, o Servo pessoal de Isaías, o título de João Batista, a teologia do sangue de Pedro e a sombra cumprida de Hebreus. Nenhum elo precisa ser forçado; cada autor nomeia o anterior. É o modelo do que esta enciclopédia chama de tipologia fundamentada — e o contraste com associações sem texto que o nível E marca.</p>
  </Secao>

  <Secao id="simb-cordeiro-apocalipse" etiqueta="DIMENSÃO SIMBÓLICA" titulo="O Cordeiro no Apocalipse: morto, de pé e vencedor">
   <p>No Apocalipse, o símbolo atinge o paradoxo máximo: João ouve anunciar o Leão da tribo de Judá e, ao olhar, vê «um Cordeiro, como havendo sido morto», de pé no meio do trono, com sete chifres e sete olhos, <Ref rotulo="Apocalipse 5:5-6" livro="apo" nome="Apocalipse" capitulo={5} versiculo={5} assunto="Apocalipse: Leão e Cordeiro" abrir={abrir}/>. O céu inteiro canta que ele é digno porque foi morto e com o seu sangue comprou para Deus gente de toda tribo, língua, povo e nação, <Ref rotulo="Apocalipse 5:9-10" livro="apo" nome="Apocalipse" capitulo={5} versiculo={9} assunto="Apocalipse: digno é o Cordeiro" abrir={abrir}/>. Os vencedores vencem «pelo sangue do Cordeiro», <Ref rotulo="Apocalipse 12:11" livro="apo" nome="Apocalipse" capitulo={12} versiculo={11} assunto="Apocalipse: sangue do Cordeiro" abrir={abrir}/>, as vestes são lavadas e embranquecidas nesse sangue, <Ref rotulo="Apocalipse 7:14" livro="apo" nome="Apocalipse" capitulo={7} versiculo={14} assunto="Apocalipse: vestes lavadas" abrir={abrir}/>, e a cidade final não tem templo nem sol, porque o Cordeiro é a sua lâmpada, <Ref rotulo="Apocalipse 21:22-23" livro="apo" nome="Apocalipse" capitulo={21} versiculo={22} assunto="Apocalipse: Cordeiro lâmpada" abrir={abrir}/> — com o rio e a árvore da vida saindo do trono de Deus e do Cordeiro, <Ref rotulo="Apocalipse 22:1-2" livro="apo" nome="Apocalipse" capitulo={22} versiculo={1} assunto="Apocalipse: trono do Cordeiro" abrir={abrir}/>.</p>
   <p>Simbolicamente, o Apocalipse inverte a escala do poder: quem vence é o morto que está de pé; o chifre, sinal de força, pertence ao cordeiro; o sangue, que mancha, embranquece. Ler esses paradoxos é o trabalho desta enciclopédia. A sequência dos acontecimentos, os selos, as trombetas e a consumação pertencem ao módulo próprio: <button type="button" onClick={()=>onNavigateModule('escatologia')} className="cursor-pointer font-semibold text-[var(--dalet-gold-700)] underline decoration-dotted underline-offset-2">aprofundar na DALET | ESCATOLOGIA →</button></p>
  </Secao>

  <Secao id="simb-cordeiro-debates" etiqueta="INTERPRETAÇÕES E ERROS" titulo="Divergências honestas e associações sem fundamento">
   <p><Nivel letra="C" texto="tradição consistente"/> A leitura tipológica do cordeiro é antiga e contínua: Fairbairn, na sua <em>Tipologia das Escrituras</em>, trata a Páscoa e os sacrifícios como tipos instituídos, não semelhanças acidentais; Jukes, em <em>A Lei das Ofertas</em>, lê cada oferta em relação a Cristo com detalhe que nem todos acompanham. <Nivel letra="D" texto="hipótese discutível"/> O quanto cada detalhe do ritual corresponde é o ponto debatido: tipologia moderada, que segue os autores bíblicos, contra tipologia detalhada, que mapeia cada elemento. Esta enciclopédia segue a primeira e declara a segunda como hipótese quando a apresenta.</p>
   <p><Nivel letra="E" texto="especulação"/> Erros frequentes que o artigo não repete: dizer que o cordeiro pascal era assado em forma de cruz como fato histórico estabelecido — é tradição tardia sem prova no texto; transformar o diminutivo arníon em doutrina de fraqueza; e aplicar «cordeiro» a qualquer personagem manso da Bíblia sem correspondência textual. Mansidão, sozinha, não é tipologia: é preciso o texto ligando os pontos, como liga Êxodo, Isaías, João e o Apocalipse.</p>
  </Secao>

  <Secao id="simb-cordeiro-sintese" etiqueta="SÍNTESE E FONTES" titulo="Conexões do Cordeiro, síntese e bibliografia">
   <p className="text-center font-dalet-display text-base text-[var(--dalet-olive-950)]">Abel → Moriá → Páscoa → sacrifícios → Servo → João Batista → cruz → trono</p>
   <p>As conexões, classificadas: oferta de Abel, relação temática; «Deus proverá» de Moriá, correspondência tipológica; Páscoa e sangue na porta, tipologia explícita em Paulo e João; sistema sacrificial, tipologia declarada em Hebreus; Servo de Isaías 53, citação apostólica; título de João Batista, declaração explícita; Cordeiro do Apocalipse, desenvolvimento cristológico e simbólico. A síntese é simples de dizer e difícil de esgotar: o cordeiro real do rebanho e do altar torna-se, na leitura que a própria Bíblia faz de si mesma, a imagem do inocente entregue que livra, purifica e, morto, reina de pé. Quem entende o cordeiro entende o fio que liga o Êxodo ao Apocalipse.</p>
   <p><strong>Bibliografia livre consultada</strong> — originais em domínio público também para o Brasil (Lei 9.610/1998, art. 41), sem tradução moderna protegida: Patrick Fairbairn (1805–1874), <em>The Typology of Scripture</em>, 4ª ed., 1864 — archive.org/details/thetypologyofscr01fairuoft; E. W. Bullinger (1837–1913), <em>Figures of Speech Used in the Bible</em>, 1898 — archive.org/details/figures-of-speech; Matthew George Easton (1823–1894), <em>Illustrated Bible Dictionary</em>, 3ª ed., 1897 — ccel.org; William Smith (1813–1893), <em>Dictionary of the Bible</em>, 1860–1865, edição antiga identificada, sem acréscimos de revisores posteriores — ccel.org; Milton S. Terry (1840–1914), <em>Biblical Hermeneutics</em>, edição revista de 1893 — archive.org; Andrew Jukes (1815–1901), <em>The Law of the Offerings</em>, 1847, e <em>The Types of Genesis</em>, 3ª ed., 1875 — archive.org. Assuntos relacionados: Páscoa, sacrifícios, sangue, Servo, pastor, leão — nas categorias B, H, I e M desta enciclopédia.</p>
  </Secao>
 </div>;
}
