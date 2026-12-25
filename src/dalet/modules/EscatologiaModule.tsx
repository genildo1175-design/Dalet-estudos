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
 {id:'esc-profetas',titulo:'Os profetas e o dia do Senhor'},
 {id:'esc-isaias',titulo:'Isaías: Servo, Sião e novos céus'},
 {id:'esc-jeremias-ezequiel',titulo:'Jeremias e Ezequiel: aliança e restauração'},
 {id:'esc-menores',titulo:'Profetas menores: juízo e esperança'},
 {id:'esc-zacarias-malaquias',titulo:'Zacarias e Malaquias: o Rei e o mensageiro'},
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
  <Secao id="esc-profetas" etiqueta="OS PROFETAS" titulo="O dia do Senhor: juízo que purifica e restaura">
   <p>Antes de Daniel e do Apocalipse, os profetas já anunciam <strong>o dia do Senhor</strong> — não um dia de calendário, mas a intervenção decisiva de Deus contra o mal e a favor do seu povo. Amós corrige quem o desejava como triunfo automático: <Ref rotulo="Amós 5:18-20" livro="amo" nome="Amós" capitulo={5} versiculo={18} assunto="Profetas: dia do Senhor" abrir={abrir}/> declara trevas para o Israel injusto. Joel o liga a gafanhotos, arrependimento e derramamento do Espírito: <Ref rotulo="Joel 2:28-32" livro="joe" nome="Joel" capitulo={2} versiculo={28} assunto="Profetas: Joel e o Espírito" abrir={abrir}/>. <Selo nivel={2} texto="citação identificável"/> Pedro cita Joel no Pentecostes.</p>
   <p>O padrão profético tem dois horizontes que não podem ser achatados: juízo histórico próximo — Assíria, Babilônia, exílio — e restauração final além dele. Cada passagem desta seção declara qual horizonte o texto nomeia e qual ligação posterior é interpretação, com o selo correspondente.</p>
  </Secao>
  <Secao id="esc-isaias" etiqueta="ISAÍAS" titulo="Servo sofredor, monte de Sião e novos céus e nova terra">
   <p>Isaías concentra os grandes temas: o monte da casa do Senhor e as nações subindo para aprender, <Ref rotulo="Isaías 2:2-4" livro="isa" nome="Isaías" capitulo={2} versiculo={2} assunto="Isaías: monte de Sião" abrir={abrir}/>; a criança e o governo de paz, <Ref rotulo="Isaías 9:6-7" livro="isa" nome="Isaías" capitulo={9} versiculo={6} assunto="Isaías: Príncipe da Paz" abrir={abrir}/>; o rebento de Jessé e a criação reconciliada, <Ref rotulo="Isaías 11:1-9" livro="isa" nome="Isaías" capitulo={11} versiculo={1} assunto="Isaías: rebento de Jessé" abrir={abrir}/>; a morte tragada e as lágrimas enxugadas, <Ref rotulo="Isaías 25:8" livro="isa" nome="Isaías" capitulo={25} versiculo={8} assunto="Isaías: morte tragada" abrir={abrir}/> — texto que Paulo cita sobre a ressurreição. <Selo nivel={2} texto="citação identificável"/></p>
   <p>O Servo de <Ref rotulo="Isaías 53" livro="isa" nome="Isaías" capitulo={53} versiculo={5} assunto="Isaías: Servo sofredor" abrir={abrir}/> e os novos céus e nova terra de <Ref rotulo="Isaías 65:17" livro="isa" nome="Isaías" capitulo={65} versiculo={17} assunto="Isaías: novos céus" abrir={abrir}/> e <Ref rotulo="Isaías 66:22" livro="isa" nome="Isaías" capitulo={66} versiculo={22} assunto="Isaías: nova terra" abrir={abrir}/> ligam sofrimento, justiça e renovação da criação. <Selo nivel={2} texto="alusão identificável"/> Apocalipse 21 retoma a linguagem de Isaías 65. A unidade e a datação das partes de Isaías são debatidas entre estudiosos e serão declaradas como debate.</p>
  </Secao>
  <Secao id="esc-jeremias-ezequiel" etiqueta="JEREMIAS E EZEQUIEL" titulo="Nova aliança, coração novo, ossos secos e rio do templo">
   <p>Jeremias anuncia a nova aliança escrita no coração, <Ref rotulo="Jeremias 31:31-34" livro="jer" nome="Jeremias" capitulo={31} versiculo={31} assunto="Jeremias: nova aliança" abrir={abrir}/>, e o Renovo justo de Davi, <Ref rotulo="Jeremias 23:5-6" livro="jer" nome="Jeremias" capitulo={23} versiculo={5} assunto="Jeremias: Renovo" abrir={abrir}/>. Os setenta anos de <Ref rotulo="Jeremias 25:11" livro="jer" nome="Jeremias" capitulo={25} versiculo={11} assunto="Jeremias: setenta anos" abrir={abrir}/> são o texto que Daniel estuda em Daniel 9. <Selo nivel={2} texto="citação identificável"/></p>
   <p>Ezequiel vê a glória sair e voltar, o coração de pedra trocado por coração de carne, <Ref rotulo="Ezequiel 36:26-27" livro="eze" nome="Ezequiel" capitulo={36} versiculo={26} assunto="Ezequiel: coração novo" abrir={abrir}/>, os ossos secos vivendo, <Ref rotulo="Ezequiel 37:1-14" livro="eze" nome="Ezequiel" capitulo={37} versiculo={1} assunto="Ezequiel: ossos secos" abrir={abrir}/>, Gogue e Magogue, <Ref rotulo="Ezequiel 38–39" livro="eze" nome="Ezequiel" capitulo={38} versiculo={2} assunto="Ezequiel: Gogue" abrir={abrir}/>, e o rio que sai do templo curando o mar Morto, <Ref rotulo="Ezequiel 47:1-12" livro="eze" nome="Ezequiel" capitulo={47} versiculo={1} assunto="Ezequiel: rio do templo" abrir={abrir}/>. <Selo nivel={3} texto="correspondência tipológica"/> Apocalipse 20 retoma Gogue e Magogue e Apocalipse 22, o rio e a árvore. Se ossos secos fala primeiro da restauração nacional de Israel e também da ressurreição final é leitura em camadas, declarada com selo — não fato achatado.</p>
  </Secao>
  <Secao id="esc-menores" etiqueta="PROFETAS MENORES" titulo="Oséias a Sofonias: misericórdia, Belém e remanescente">
   <p>Oséias promete vida ao terceiro dia em linguagem de restauração, <Ref rotulo="Oséias 6:2" livro="ose" nome="Oséias" capitulo={6} versiculo={2} assunto="Menores: Oséias" abrir={abrir}/>; Miquéias aponta Belém e o governante de origens antigas, <Ref rotulo="Miquéias 5:2" livro="miq" nome="Miquéias" capitulo={5} versiculo={2} assunto="Menores: Belém" abrir={abrir}/>, e o remanescente como orvalho, <Ref rotulo="Miquéias 5:7" livro="miq" nome="Miquéias" capitulo={5} versiculo={7} assunto="Menores: remanescente" abrir={abrir}/>; Habacuque espera a visão e declara que o justo viverá pela fé, <Ref rotulo="Habacuque 2:3-4" livro="hab" nome="Habacuque" capitulo={2} versiculo={3} assunto="Menores: Habacuque" abrir={abrir}/>; Sofonias descreve o dia do Senhor e um povo humilde que busca refúgio, <Ref rotulo="Sofonias 2:3" livro="sof" nome="Sofonias" capitulo={2} versiculo={3} assunto="Menores: Sofonias" abrir={abrir}/>; Ageu anuncia o abalo das nações e a glória da casa, <Ref rotulo="Ageu 2:6-9" livro="age" nome="Ageu" capitulo={2} versiculo={6} assunto="Menores: Ageu" abrir={abrir}/>. Jonas e Nínive mostram juízo anunciado e misericórdia real — o sinal de Jonas é retomado por Jesus. <Selo nivel={2} texto="alusão identificável"/></p>
  </Secao>
  <Secao id="esc-zacarias-malaquias" etiqueta="ZACARIAS E MALAQUIAS" titulo="O Rei humilde, o traspassado, o mensageiro e o sol da justiça">
   <p>Zacarias é o profeta mais citado nas narrativas da paixão: o Rei justo e humilde montado em jumentinho, <Ref rotulo="Zacarias 9:9" livro="zac" nome="Zacarias" capitulo={9} versiculo={9} assunto="Zacarias: Rei humilde" abrir={abrir}/>; as trinta moedas, <Ref rotulo="Zacarias 11:12-13" livro="zac" nome="Zacarias" capitulo={11} versiculo={12} assunto="Zacarias: trinta moedas" abrir={abrir}/>; o traspassado por quem se pranteia, <Ref rotulo="Zacarias 12:10" livro="zac" nome="Zacarias" capitulo={12} versiculo={10} assunto="Zacarias: traspassado" abrir={abrir}/>; a fonte aberta, <Ref rotulo="Zacarias 13:1" livro="zac" nome="Zacarias" capitulo={13} versiculo={1} assunto="Zacarias: fonte" abrir={abrir}/>; e o dia em que os pés do Senhor estarão sobre o monte das Oliveiras, <Ref rotulo="Zacarias 14:4" livro="zac" nome="Zacarias" capitulo={14} versiculo={4} assunto="Zacarias: monte das Oliveiras" abrir={abrir}/>, com o Senhor rei sobre toda a terra, <Ref rotulo="Zacarias 14:9" livro="zac" nome="Zacarias" capitulo={14} versiculo={9} assunto="Zacarias: Rei sobre a terra" abrir={abrir}/>.</p>
   <p>Malaquias fecha o Antigo Testamento com o mensageiro que prepara o caminho, <Ref rotulo="Malaquias 3:1" livro="mal" nome="Malaquias" capitulo={3} versiculo={1} assunto="Malaquias: mensageiro" abrir={abrir}/>, o sol da justiça com cura nas asas, <Ref rotulo="Malaquias 4:2" livro="mal" nome="Malaquias" capitulo={4} versiculo={2} assunto="Malaquias: sol da justiça" abrir={abrir}/>, e Elias antes do grande dia, <Ref rotulo="Malaquias 4:5-6" livro="mal" nome="Malaquias" capitulo={4} versiculo={5} assunto="Malaquias: Elias" abrir={abrir}/>. <Selo nivel={2} texto="citação identificável"/> Os evangelhos aplicam o mensageiro a João Batista. Comentários clássicos livres — Henry original, Clarke, Barnes, Jamieson-Fausset-Brown — serão citados com tradução selada quando entrarem, sem copiar obra protegida.</p>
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
