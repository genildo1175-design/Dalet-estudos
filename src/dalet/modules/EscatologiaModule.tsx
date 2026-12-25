import { useEffect, useRef, useState } from 'react';
import type { DaletModuleProps } from '../types/navigation';
import { abrirVersiculo } from '../core/destinos';
import { JanelaVersiculoFlutuante, type ReferenciaJanelaVersiculo } from '../components/JanelaVersiculoFlutuante';
import { NavegacaoEditorialRevista } from '../components/NavegacaoEditorialRevista';
import { consumirRetornoRevista, guardarRetornoRevista, rolarParaPontoExatoRevista } from '../components/retornoRevista';
import type { BibleTranslationId } from '../services/biblicalTextService';

/**
 * DALET | ESCATOLOGIA — lote 1 preparado localmente em
 * 25 dez 2026, a pedido de Genildo: revista extremamente
 * completa em História, ao lado de Os Tempos de Deus, sem
 * duplicar Tempos (calendário/festas), Simbolismo e
 * tipologia (rede de símbolos) nem Linha do Tempo
 * (cronologia). Aqui mora a doutrina das últimas coisas:
 * Daniel, Apocalipse, Monte das Oliveiras, profetas,
 * ressurreição, juízo e novos céus e nova terra, com selo
 * de evidência em cinco níveis e interpretações declaradas.
 * Referência clicável abre a janela flutuante completa com
 * retorno exato. Estudo gerado por IA · não revisado.
 */
const SECOES=[
 {id:'esc-mapa',titulo:'Mapa da escatologia bíblica'},
 {id:'esc-metodo',titulo:'Método e selo de evidência'},
 {id:'esc-daniel',titulo:'Daniel: reinos, santos e o fim'},
 {id:'esc-monte',titulo:'Monte das Oliveiras'},
 {id:'esc-apocalipse',titulo:'Apocalipse: o Cordeiro e a cidade'},
 {id:'esc-simbolos',titulo:'Símbolos, tipos e histórias'},
 {id:'esc-interpretacoes',titulo:'Interpretações declaradas'},
 {id:'esc-fontes',titulo:'Fontes clássicas livres'},
];
type Abrir=(r:ReferenciaJanelaVersiculo)=>void;
function Ref({rotulo,livro,nome,capitulo,versiculo,assunto,abrir}:{rotulo:string;livro:string;nome:string;capitulo:number;versiculo:number;assunto:string;abrir:Abrir}){
 return <button type="button" onClick={()=>abrir({bookId:livro,bookName:nome,chapter:capitulo,verse:versiculo,elementName:assunto})} className="cursor-pointer font-semibold text-[var(--dalet-gold-700)] underline decoration-dotted underline-offset-2">{rotulo}</button>;
}
function Secao({id,etiqueta,titulo,children}:{id:string;etiqueta:string;titulo:string;children:React.ReactNode}){
 return <section id={id} aria-label={titulo} className="scroll-mt-24 space-y-2"><p className="text-xs font-semibold tracking-[0.18em] text-[var(--dalet-gold-700)]">{etiqueta}</p><h3 className="font-dalet-display text-lg text-[var(--dalet-olive-950)] sm:text-xl">{titulo}</h3><div className="max-w-3xl space-y-2 text-[15px] leading-relaxed text-[var(--dalet-ink)]">{children}</div></section>;
}
function Selo({nivel,texto}:{nivel:number;texto:string}){
 return <span className="mr-1 inline-block rounded-full border border-[var(--dalet-border)] px-2 py-0.5 text-xs font-semibold">Nível {nivel} · {texto}</span>;
}
export default function EscatologiaModule({onNavigateModule,onSelectTool}:DaletModuleProps){
 const [versiculoAberto,setVersiculoAberto]=useState<ReferenciaJanelaVersiculo|null>(null);
 const retornoTratado=useRef(false);
 useEffect(()=>{if(retornoTratado.current)return;retornoTratado.current=true;const r=consumirRetornoRevista('escatologia');if(r)rolarParaPontoExatoRevista(r.scrollTop);},[]);
 const abrir:Abrir=(r)=>setVersiculoAberto(r);
 const irAoTextoCompleto=(referencia:ReferenciaJanelaVersiculo,traducao:BibleTranslationId)=>{
  guardarRetornoRevista('escatologia','DALET | ESCATOLOGIA',{});
  onSelectTool({id:`esc-ref-${referencia.bookName}-${referencia.chapter}-${referencia.verse}`,code:'ESCATOLOGIA-REF',title:`${referencia.bookName} ${referencia.chapter}:${referencia.verse}`,category:'DALET | ESCATOLOGIA',summary:`Passagem aberta a partir de "${referencia.elementName}" no Leitor Bíblico.`,availabilityLabel:'Via DALET | ESCATOLOGIA',iconName:'scroll',targetModuleId:'leitura-biblica',contextNotes:[`Assunto: ${referencia.elementName}`,`Referência bíblica selecionada: ${referencia.bookName} ${referencia.chapter}:${referencia.verse}`]});
  onNavigateModule('leitura-biblica',abrirVersiculo(referencia.bookId,referencia.chapter,referencia.verse,traducao));
  setVersiculoAberto(null);
 };
 return <div className="space-y-5 p-4 sm:p-5">
  <NavegacaoEditorialRevista rotulo="DALET | ESCATOLOGIA" sumarioId="escatologia-sumario" secoes={SECOES} moduleId="escatologia" capturarEstado={()=>({})} />
  <header className="space-y-1 border-b border-[var(--dalet-border)] pb-3">
   <p className="text-xs font-semibold tracking-[0.18em] text-[var(--dalet-gold-700)]">REVISTA ELETRÔNICA DE ESTUDOS BÍBLICOS</p>
   <h3 className="font-dalet-display text-2xl text-[var(--dalet-olive-950)]">DALET | ESCATOLOGIA</h3>
   <p className="max-w-3xl text-sm leading-relaxed text-[var(--dalet-ink-muted)]">Das profecias de Daniel e dos profetas ao discurso do Monte das Oliveiras e ao Apocalipse: símbolos, tipos, histórias, ressurreição, juízo e novos céus e nova terra — cada conexão com selo de evidência, cada interpretação declarada como interpretação. Toque numa referência para ler o versículo sem perder o lugar. Estudo gerado por IA · não revisado.</p>
  </header>
  <Secao id="esc-mapa" etiqueta="MAPA" titulo="O arco inteiro, de Gênesis a Apocalipse">
   <p><Selo nivel={1} texto="declaração explícita"/> A Bíblia termina onde começou, restaurado: árvore da vida e rio em <Ref rotulo="Gênesis 2:9" livro="gen" nome="Gênesis" capitulo={2} versiculo={9} assunto="Mapa da escatologia" abrir={abrir}/> reaparecem em <Ref rotulo="Apocalipse 22:1-2" livro="apo" nome="Apocalipse" capitulo={22} versiculo={1} assunto="Mapa da escatologia" abrir={abrir}/>, e a maldição é retirada. Entre os dois pontos correm a promessa a Abraão, o êxodo, o reino de Davi, o exílio, os profetas, a vinda de Cristo, a igreja e a consumação.</p>
   <p>Esta revista organiza o estudo em camadas: primeiro o texto de cada passagem, depois os símbolos e tipos que a ligam a outras, depois o que os grandes comentaristas livres disseram, e por fim as interpretações em debate — nunca misturando as camadas.</p>
  </Secao>
  <Secao id="esc-metodo" etiqueta="MÉTODO" titulo="Selo de evidência em cinco níveis">
   <p><Selo nivel={1} texto="declaração explícita"/> o texto afirma. <Selo nivel={2} texto="citação ou alusão"/> um autor bíblico cita ou alude a outro. <Selo nivel={3} texto="correspondência tipológica"/> tipo e antítipo se correspondem. <Selo nivel={4} texto="interpretação"/> leitura acadêmica ou teológica argumentada. <Selo nivel={5} texto="hipótese"/> proposta investigativa, nunca apresentada como fato. Semelhança de símbolos, sozinha, não é prova de cumprimento.</p>
  </Secao>
  <Secao id="esc-daniel" etiqueta="DANIEL" titulo="Estátua, feras, setenta semanas e ressurreição">
   <p>A estátua de <Ref rotulo="Daniel 2" livro="dan" nome="Daniel" capitulo={2} versiculo={31} assunto="Daniel: a estátua" abrir={abrir}/> e as quatro feras de <Ref rotulo="Daniel 7" livro="dan" nome="Daniel" capitulo={7} versiculo={3} assunto="Daniel: as feras" abrir={abrir}/> apresentam reinos humanos sucedendo-se até o reino que não passa, dado ao Filho do homem em <Ref rotulo="Daniel 7:13-14" livro="dan" nome="Daniel" capitulo={7} versiculo={13} assunto="Daniel: Filho do homem" abrir={abrir}/>. <Selo nivel={2} texto="alusão identificável"/> Jesus toma esse título para si nos evangelhos.</p>
   <p>As setenta semanas de <Ref rotulo="Daniel 9:24-27" livro="dan" nome="Daniel" capitulo={9} versiculo={24} assunto="Daniel: setenta semanas" abrir={abrir}/> e a ressurreição de <Ref rotulo="Daniel 12:2" livro="dan" nome="Daniel" capitulo={12} versiculo={2} assunto="Daniel: ressurreição" abrir={abrir}/> são os textos mais debatidos do livro; cada leitura — histórica, tipológica, futurista — será apresentada com seus argumentos e seu selo, sem harmonização silenciosa. A data e a autoria de Daniel também são debatidas entre estudiosos e serão declaradas como debate, não como certeza.</p>
  </Secao>
  <Secao id="esc-monte" etiqueta="MONTE DAS OLIVEIRAS" titulo="Mateus 24–25, Marcos 13, Lucas 21">
   <p>No discurso do Monte das Oliveiras, Jesus responde sobre a destruição do templo e o fim, citando Daniel: <Ref rotulo="Mateus 24:15" livro="mat" nome="Mateus" capitulo={24} versiculo={15} assunto="Monte das Oliveiras" abrir={abrir}/>. <Selo nivel={2} texto="citação identificável"/> A pergunta dos discípulos mistura dois horizontes — o templo e o fim do mundo, <Ref rotulo="Mateus 24:3" livro="mat" nome="Mateus" capitulo={24} versiculo={3} assunto="Monte das Oliveiras" abrir={abrir}/> — e separar o que pertence a cada horizonte é o trabalho central desta seção, versículo a versículo, com as três versões lado a lado.</p>
  </Secao>
  <Secao id="esc-apocalipse" etiqueta="APOCALIPSE" titulo="Cartas, selos, trombetas, taças e a Nova Jerusalém">
   <p>O Apocalipse se apresenta como revelação de Jesus Cristo, <Ref rotulo="Apocalipse 1:1" livro="apo" nome="Apocalipse" capitulo={1} versiculo={1} assunto="Apocalipse: abertura" abrir={abrir}/>, escrita a sete igrejas reais da Ásia. O Cordeiro de <Ref rotulo="Apocalipse 5:6" livro="apo" nome="Apocalipse" capitulo={5} versiculo={6} assunto="Apocalipse: o Cordeiro" abrir={abrir}/> liga o livro ao cordeiro pascal do êxodo e a Isaías 53. <Selo nivel={3} texto="correspondência tipológica"/></p>
   <p>O estudo seguirá capítulo a capítulo: cartas (2–3), trono e selos (4–8), trombetas (8–11), mulher e dragão (12), feras (13), colheita e taças (14–16), Babilônia (17–18), cavaleiro e milênio (19–20), Nova Jerusalém (21–22). Números e símbolos serão lidos primeiro no uso que o próprio livro faz deles e nas fontes do Antigo Testamento que ele cita.</p>
  </Secao>
  <Secao id="esc-simbolos" etiqueta="SÍMBOLOS E TIPOS" titulo="Cordeiro, templo, cidade, rio e árvore">
   <p>Os grandes símbolos escatológicos nascem de histórias reais: o cordeiro do êxodo, o templo de Salomão, Jerusalém, o rio do Éden e de Ezequiel 47, a árvore da vida. A rede completa de símbolos mora em Simbolismo e tipologia; aqui cada símbolo é estudado no seu papel nas últimas coisas, com o selo da ligação declarado caso a caso.</p>
  </Secao>
  <Secao id="esc-interpretacoes" etiqueta="INTERPRETAÇÕES" titulo="Pré, pós e amilenismo; preterismo e futurismo">
   <p><Selo nivel={4} texto="interpretação"/> As escolas serão apresentadas com justiça: o que cada uma afirma sobre o milênio de <Ref rotulo="Apocalipse 20" livro="apo" nome="Apocalipse" capitulo={20} versiculo={2} assunto="Interpretações: milênio" abrir={abrir}/>, sobre a tribulação e sobre Israel e a igreja; quais textos cada uma considera centrais; e onde estudiosos sérios divergem. Nenhuma será apresentada como a leitura oficial do Dalet.</p>
  </Secao>
  <Secao id="esc-fontes" etiqueta="FONTES" titulo="Comentários e historiadores em domínio público">
   <p>Só entram obras livres também para o Brasil, conferidas autor a autor: Matthew Henry (1662–1714), no original inglês, nunca a edição CPAD; Adam Clarke (1762–1832); Albert Barnes (1798–1870), notas sobre Daniel e Apocalipse; Jamieson, Fausset e Brown (1871; autores falecidos em 1880, 1910 e 1897). Traduções novas dessas obras terão selo de tradução por IA não revisada. Obras protegidas são citadas só como referência bibliográfica, sem copiar texto.</p>
  </Secao>
  {versiculoAberto?<JanelaVersiculoFlutuante referencia={versiculoAberto} onFechar={()=>setVersiculoAberto(null)} onIrTextoCompleto={irAoTextoCompleto}/>:null}
 </div>;
}
