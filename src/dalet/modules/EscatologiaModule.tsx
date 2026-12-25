import { useEffect, useRef, useState } from 'react';
import type { DaletModuleProps } from '../types/navigation';
import { abrirVersiculo } from '../core/destinos';
import { JanelaVersiculoFlutuante, type ReferenciaJanelaVersiculo } from '../components/JanelaVersiculoFlutuante';
import { NavegacaoEditorialRevista } from '../components/NavegacaoEditorialRevista';
import { consumirRetornoRevista, guardarRetornoRevista, rolarParaPontoExatoRevista } from '../components/retornoRevista';
import type { BibleTranslationId } from '../services/biblicalTextService';
import imgMapaArco from '../../assets/images/escatologia/esc-mapa-arco-v1.webp';
import imgIsaias from '../../assets/images/escatologia/esc-isaias-novos-ceus-v1.webp';
import imgEzequiel from '../../assets/images/escatologia/esc-ezequiel-ossos-rio-v1.webp';
import imgZacarias from '../../assets/images/escatologia/esc-zacarias-rei-v1.webp';
import imgDanielEstatua from '../../assets/images/escatologia/esc-daniel-estatua-v1.webp';
import imgDanielFeras from '../../assets/images/escatologia/esc-daniel-feras-v1.webp';
import imgDanielSemanas from '../../assets/images/escatologia/esc-daniel-semanas-v1.webp';
import imgDanielRessurreicao from '../../assets/images/escatologia/esc-daniel-ressurreicao-v1.webp';
import imgMonteOliveiras from '../../assets/images/escatologia/esc-monte-oliveiras-v1.webp';
import imgMonteFigueira from '../../assets/images/escatologia/esc-monte-figueira-v1.webp';
import imgMonteVirgens from '../../assets/images/escatologia/esc-monte-virgens-v1.webp';
import imgMonteJuizo from '../../assets/images/escatologia/esc-monte-juizo-v1.webp';
import imgNovaJerusalem from '../../assets/images/escatologia/esc-apocalipse-nova-jerusalem-v1.webp';
import imgSimbolos from '../../assets/images/escatologia/esc-simbolos-cordeiro-v1.webp';
import imgInterpretacoes from '../../assets/images/escatologia/esc-interpretacoes-v1.webp';

/**
 * DALET | ESCATOLOGIA — lotes 1-4 preparados localmente em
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
 {id:'esc-daniel-1',titulo:'Daniel 1: fidelidade no exílio'},
 {id:'esc-daniel-2',titulo:'Daniel 2: a estátua e a pedra'},
 {id:'esc-daniel-3',titulo:'Daniel 3: a fornalha'},
 {id:'esc-daniel-4',titulo:'Daniel 4: a árvore cortada'},
 {id:'esc-daniel-5',titulo:'Daniel 5: a escrita na parede'},
 {id:'esc-daniel-6',titulo:'Daniel 6: a cova dos leões'},
 {id:'esc-daniel-7',titulo:'Daniel 7: as feras e o Filho do homem'},
 {id:'esc-daniel-8',titulo:'Daniel 8: carneiro e bode'},
 {id:'esc-daniel-9',titulo:'Daniel 9: setenta semanas'},
 {id:'esc-daniel-10',titulo:'Daniel 10: a visão do rio'},
 {id:'esc-daniel-11',titulo:'Daniel 11: reis do norte e do sul'},
 {id:'esc-daniel-12',titulo:'Daniel 12: ressurreição e selo'},
 {id:'esc-monte-pergunta',titulo:'Monte das Oliveiras: a pergunta'},
 {id:'esc-monte-sinais',titulo:'Engano, guerras e dores de parto'},
 {id:'esc-monte-tribulacao',titulo:'Abominação, fuga e grande tribulação'},
 {id:'esc-monte-vinda',titulo:'A vinda do Filho do homem'},
 {id:'esc-monte-figueira',titulo:'A figueira, a geração e a hora desconhecida'},
 {id:'esc-monte-virgens',titulo:'Servo fiel e dez virgens'},
 {id:'esc-monte-talentos',titulo:'Os talentos e a prestação de contas'},
 {id:'esc-monte-juizo',titulo:'O juízo das nações'},
 {id:'esc-monte-sintese',titulo:'Marcos, Lucas e as leituras do discurso'},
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
function Figura({src,alt}:{src:string;alt:string}){
 return <figure className="max-w-3xl overflow-hidden rounded-xl border border-[var(--dalet-border)]"><img src={src} alt={alt} loading="lazy" className="aspect-video w-full object-cover" /></figure>;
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
   <Figura src={imgMapaArco} alt="Do jardim à cidade celestial: o arco da escatologia bíblica" />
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
   <Figura src={imgIsaias} alt="Sião restaurada, com o lobo e o cordeiro em paz" />
   <p>Isaías concentra os grandes temas: o monte da casa do Senhor e as nações subindo para aprender, <Ref rotulo="Isaías 2:2-4" livro="isa" nome="Isaías" capitulo={2} versiculo={2} assunto="Isaías: monte de Sião" abrir={abrir}/>; a criança e o governo de paz, <Ref rotulo="Isaías 9:6-7" livro="isa" nome="Isaías" capitulo={9} versiculo={6} assunto="Isaías: Príncipe da Paz" abrir={abrir}/>; o rebento de Jessé e a criação reconciliada, <Ref rotulo="Isaías 11:1-9" livro="isa" nome="Isaías" capitulo={11} versiculo={1} assunto="Isaías: rebento de Jessé" abrir={abrir}/>; a morte tragada e as lágrimas enxugadas, <Ref rotulo="Isaías 25:8" livro="isa" nome="Isaías" capitulo={25} versiculo={8} assunto="Isaías: morte tragada" abrir={abrir}/> — texto que Paulo cita sobre a ressurreição. <Selo nivel={2} texto="citação identificável"/></p>
   <p>O Servo de <Ref rotulo="Isaías 53" livro="isa" nome="Isaías" capitulo={53} versiculo={5} assunto="Isaías: Servo sofredor" abrir={abrir}/> e os novos céus e nova terra de <Ref rotulo="Isaías 65:17" livro="isa" nome="Isaías" capitulo={65} versiculo={17} assunto="Isaías: novos céus" abrir={abrir}/> e <Ref rotulo="Isaías 66:22" livro="isa" nome="Isaías" capitulo={66} versiculo={22} assunto="Isaías: nova terra" abrir={abrir}/> ligam sofrimento, justiça e renovação da criação. <Selo nivel={2} texto="alusão identificável"/> Apocalipse 21 retoma a linguagem de Isaías 65. A unidade e a datação das partes de Isaías são debatidas entre estudiosos e serão declaradas como debate.</p>
  </Secao>
  <Secao id="esc-jeremias-ezequiel" etiqueta="JEREMIAS E EZEQUIEL" titulo="Nova aliança, coração novo, ossos secos e rio do templo">
   <Figura src={imgEzequiel} alt="O vale dos ossos secos e o rio que sai do templo" />
   <p>Jeremias anuncia a nova aliança escrita no coração, <Ref rotulo="Jeremias 31:31-34" livro="jer" nome="Jeremias" capitulo={31} versiculo={31} assunto="Jeremias: nova aliança" abrir={abrir}/>, e o Renovo justo de Davi, <Ref rotulo="Jeremias 23:5-6" livro="jer" nome="Jeremias" capitulo={23} versiculo={5} assunto="Jeremias: Renovo" abrir={abrir}/>. Os setenta anos de <Ref rotulo="Jeremias 25:11" livro="jer" nome="Jeremias" capitulo={25} versiculo={11} assunto="Jeremias: setenta anos" abrir={abrir}/> são o texto que Daniel estuda em Daniel 9. <Selo nivel={2} texto="citação identificável"/></p>
   <p>Ezequiel vê a glória sair e voltar, o coração de pedra trocado por coração de carne, <Ref rotulo="Ezequiel 36:26-27" livro="eze" nome="Ezequiel" capitulo={36} versiculo={26} assunto="Ezequiel: coração novo" abrir={abrir}/>, os ossos secos vivendo, <Ref rotulo="Ezequiel 37:1-14" livro="eze" nome="Ezequiel" capitulo={37} versiculo={1} assunto="Ezequiel: ossos secos" abrir={abrir}/>, Gogue e Magogue, <Ref rotulo="Ezequiel 38–39" livro="eze" nome="Ezequiel" capitulo={38} versiculo={2} assunto="Ezequiel: Gogue" abrir={abrir}/>, e o rio que sai do templo curando o mar Morto, <Ref rotulo="Ezequiel 47:1-12" livro="eze" nome="Ezequiel" capitulo={47} versiculo={1} assunto="Ezequiel: rio do templo" abrir={abrir}/>. <Selo nivel={3} texto="correspondência tipológica"/> Apocalipse 20 retoma Gogue e Magogue e Apocalipse 22, o rio e a árvore. Se ossos secos fala primeiro da restauração nacional de Israel e também da ressurreição final é leitura em camadas, declarada com selo — não fato achatado.</p>
  </Secao>
  <Secao id="esc-menores" etiqueta="PROFETAS MENORES" titulo="Oséias a Sofonias: misericórdia, Belém e remanescente">
   <p>Oséias promete vida ao terceiro dia em linguagem de restauração, <Ref rotulo="Oséias 6:2" livro="ose" nome="Oséias" capitulo={6} versiculo={2} assunto="Menores: Oséias" abrir={abrir}/>; Miquéias aponta Belém e o governante de origens antigas, <Ref rotulo="Miquéias 5:2" livro="miq" nome="Miquéias" capitulo={5} versiculo={2} assunto="Menores: Belém" abrir={abrir}/>, e o remanescente como orvalho, <Ref rotulo="Miquéias 5:7" livro="miq" nome="Miquéias" capitulo={5} versiculo={7} assunto="Menores: remanescente" abrir={abrir}/>; Habacuque espera a visão e declara que o justo viverá pela fé, <Ref rotulo="Habacuque 2:3-4" livro="hab" nome="Habacuque" capitulo={2} versiculo={3} assunto="Menores: Habacuque" abrir={abrir}/>; Sofonias descreve o dia do Senhor e um povo humilde que busca refúgio, <Ref rotulo="Sofonias 2:3" livro="sof" nome="Sofonias" capitulo={2} versiculo={3} assunto="Menores: Sofonias" abrir={abrir}/>; Ageu anuncia o abalo das nações e a glória da casa, <Ref rotulo="Ageu 2:6-9" livro="age" nome="Ageu" capitulo={2} versiculo={6} assunto="Menores: Ageu" abrir={abrir}/>. Jonas e Nínive mostram juízo anunciado e misericórdia real — o sinal de Jonas é retomado por Jesus. <Selo nivel={2} texto="alusão identificável"/></p>
  </Secao>
  <Secao id="esc-zacarias-malaquias" etiqueta="ZACARIAS E MALAQUIAS" titulo="O Rei humilde, o traspassado, o mensageiro e o sol da justiça">
   <Figura src={imgZacarias} alt="O Rei humilde entrando em Jerusalém montado num jumentinho" />
   <p>Zacarias é o profeta mais citado nas narrativas da paixão: o Rei justo e humilde montado em jumentinho, <Ref rotulo="Zacarias 9:9" livro="zac" nome="Zacarias" capitulo={9} versiculo={9} assunto="Zacarias: Rei humilde" abrir={abrir}/>; as trinta moedas, <Ref rotulo="Zacarias 11:12-13" livro="zac" nome="Zacarias" capitulo={11} versiculo={12} assunto="Zacarias: trinta moedas" abrir={abrir}/>; o traspassado por quem se pranteia, <Ref rotulo="Zacarias 12:10" livro="zac" nome="Zacarias" capitulo={12} versiculo={10} assunto="Zacarias: traspassado" abrir={abrir}/>; a fonte aberta, <Ref rotulo="Zacarias 13:1" livro="zac" nome="Zacarias" capitulo={13} versiculo={1} assunto="Zacarias: fonte" abrir={abrir}/>; e o dia em que os pés do Senhor estarão sobre o monte das Oliveiras, <Ref rotulo="Zacarias 14:4" livro="zac" nome="Zacarias" capitulo={14} versiculo={4} assunto="Zacarias: monte das Oliveiras" abrir={abrir}/>, com o Senhor rei sobre toda a terra, <Ref rotulo="Zacarias 14:9" livro="zac" nome="Zacarias" capitulo={14} versiculo={9} assunto="Zacarias: Rei sobre a terra" abrir={abrir}/>.</p>
   <p>Malaquias fecha o Antigo Testamento com o mensageiro que prepara o caminho, <Ref rotulo="Malaquias 3:1" livro="mal" nome="Malaquias" capitulo={3} versiculo={1} assunto="Malaquias: mensageiro" abrir={abrir}/>, o sol da justiça com cura nas asas, <Ref rotulo="Malaquias 4:2" livro="mal" nome="Malaquias" capitulo={4} versiculo={2} assunto="Malaquias: sol da justiça" abrir={abrir}/>, e Elias antes do grande dia, <Ref rotulo="Malaquias 4:5-6" livro="mal" nome="Malaquias" capitulo={4} versiculo={5} assunto="Malaquias: Elias" abrir={abrir}/>. <Selo nivel={2} texto="citação identificável"/> Os evangelhos aplicam o mensageiro a João Batista. Comentários clássicos livres — Henry original, Clarke, Barnes, Jamieson-Fausset-Brown — serão citados com tradução selada quando entrarem, sem copiar obra protegida.</p>
  </Secao>
  <Secao id="esc-daniel-1" etiqueta="DANIEL 1" titulo="Daniel 1: fidelidade no exílio, sem profecia de calendário">
   <p>O livro abre com história, não com visão: jovens levados a Babilônia, nomes trocados, mesa do rei recusada e sabedoria dada por Deus, <Ref rotulo="Daniel 1:8" livro="dan" nome="Daniel" capitulo={1} versiculo={8} assunto="Daniel 1: fidelidade" abrir={abrir}/> e <Ref rotulo="Daniel 1:17" livro="dan" nome="Daniel" capitulo={1} versiculo={17} assunto="Daniel 1: sabedoria" abrir={abrir}/>. A escatologia de Daniel nasce aqui: o povo de Deus vive sob império estrangeiro sem se curvar a ele.</p>
   <p><Selo nivel={1} texto="declaração explícita"/> O texto afirma que Deus entregou Jeoaquim e deu favor e conhecimento. Ligar a dieta de dez dias a regras de saúde atuais é <Selo nivel={5} texto="hipótese"/> sem base no capítulo; o ponto declarado é fidelidade e dependência.</p>
  </Secao>
  <Secao id="esc-daniel-2" etiqueta="DANIEL 2" titulo="Daniel 2: a estátua, os impérios e a pedra">
   <Figura src={imgDanielEstatua} alt="A estátua dos impérios e a pedra cortada sem mãos" />
   <p>Nabucodonosor sonha uma estátua de ouro, prata, bronze, ferro e ferro com barro, destruída por uma pedra cortada sem mãos que vira grande monte, <Ref rotulo="Daniel 2:31-35" livro="dan" nome="Daniel" capitulo={2} versiculo={31} assunto="Daniel 2: estátua" abrir={abrir}/> e <Ref rotulo="Daniel 2:44-45" livro="dan" nome="Daniel" capitulo={2} versiculo={44} assunto="Daniel 2: pedra e reino" abrir={abrir}/>. Daniel declara: reinos se sucedem e Deus levanta um reino que não será destruído.</p>
   <p><Selo nivel={4} texto="interpretação"/> A identificação clássica — Babilônia, Medo-Pérsia, Grécia e Roma — é leitura argumentada de comentaristas livres como Barnes e Jamieson-Fausset-Brown, não nomeação explícita de todos os metais no texto, que nomeia só Babilônia como cabeça de ouro. Leituras que trocam o quarto reino serão declaradas com argumentos, sem harmonização silenciosa.</p>
  </Secao>
  <Secao id="esc-daniel-3" etiqueta="DANIEL 3" titulo="Daniel 3: a fornalha e o Deus que livra — ou não livra">
   <p>Sadraque, Mesaque e Abede-Nego recusam a imagem de ouro e declaram que Deus pode livrar, mas, se não livrar, mesmo assim não servirão aos deuses do rei, <Ref rotulo="Daniel 3:17-18" livro="dan" nome="Daniel" capitulo={3} versiculo={17} assunto="Daniel 3: fornalha" abrir={abrir}/>. Na fornalha aparece um quarto, semelhante a filho dos deuses, <Ref rotulo="Daniel 3:25" livro="dan" nome="Daniel" capitulo={3} versiculo={25} assunto="Daniel 3: quarto na fornalha" abrir={abrir}/>.</p>
   <p><Selo nivel={4} texto="interpretação"/> Identificar o quarto como anjo, como o texto aramaico também permite ler, ou como manifestação pré-encarnada de Cristo é interpretação debatida. <Selo nivel={3} texto="correspondência tipológica"/> A cena vira tipo da fidelidade sob perseguição e do livramento final, sem transformar cada detalhe em profecia datada.</p>
  </Secao>
  <Secao id="esc-daniel-4" etiqueta="DANIEL 4" titulo="Daniel 4: a árvore cortada e o rei humilhado">
   <p>Nabucodonosor sonha uma árvore imensa cortada, com o tronco preso por cintas de ferro e bronze por sete tempos, <Ref rotulo="Daniel 4:10-16" livro="dan" nome="Daniel" capitulo={4} versiculo={10} assunto="Daniel 4: árvore" abrir={abrir}/>. Daniel interpreta: o rei será humilhado até reconhecer que o Altíssimo domina sobre o reino dos homens, <Ref rotulo="Daniel 4:25-26" livro="dan" nome="Daniel" capitulo={4} versiculo={25} assunto="Daniel 4: humilhação" abrir={abrir}/>.</p>
   <p><Selo nivel={1} texto="declaração explícita"/> O capítulo é decreto de juízo e restauração de um rei concreto. Aplicar os sete tempos a cronologias posteriores é <Selo nivel={4} texto="interpretação"/> ou <Selo nivel={5} texto="hipótese"/> conforme o argumento, nunca fato do texto. A lição escatológica declarada é a soberania de Deus sobre impérios e orgulho.</p>
  </Secao>
  <Secao id="esc-daniel-5" etiqueta="DANIEL 5" titulo="Daniel 5: a escrita na parede e a queda de Babilônia">
   <p>Belsazar profana os vasos do templo e uma mão escreve MENE, MENE, TEQUEL, PARSIM, <Ref rotulo="Daniel 5:25-28" livro="dan" nome="Daniel" capitulo={5} versiculo={25} assunto="Daniel 5: escrita" abrir={abrir}/>: contado, pesado, dividido. Naquela noite Babilônia cai e Dario, o medo, recebe o reino, <Ref rotulo="Daniel 5:30-31" livro="dan" nome="Daniel" capitulo={5} versiculo={30} assunto="Daniel 5: queda" abrir={abrir}/>.</p>
   <p><Selo nivel={4} texto="interpretação"/> A identidade histórica de Belsazar e de Dario, o medo, é debatida entre historiadores; o texto os apresenta como rei e sucessor. <Selo nivel={3} texto="correspondência tipológica"/> Babilônia caída vira, no Apocalipse, símbolo do sistema que se exalta contra Deus — ligação de símbolo, declarada, não identidade automática com uma cidade moderna.</p>
  </Secao>
  <Secao id="esc-daniel-6" etiqueta="DANIEL 6" titulo="Daniel 6: a cova dos leões e a lei que não muda">
   <p>Sob Dario, Daniel continua orando três vezes ao dia e é lançado na cova; Deus fecha a boca dos leões, <Ref rotulo="Daniel 6:10" livro="dan" nome="Daniel" capitulo={6} versiculo={10} assunto="Daniel 6: oração" abrir={abrir}/> e <Ref rotulo="Daniel 6:22" livro="dan" nome="Daniel" capitulo={6} versiculo={22} assunto="Daniel 6: leões" abrir={abrir}/>. O rei decreta que o Deus de Daniel é o Deus vivo, cujo reino não terá fim, <Ref rotulo="Daniel 6:26-27" livro="dan" nome="Daniel" capitulo={6} versiculo={26} assunto="Daniel 6: decreto" abrir={abrir}/>.</p>
   <p><Selo nivel={3} texto="correspondência tipológica"/> A cova selada e aberta de manhã é lida por muitos como tipo da morte e ressurreição; o texto mesmo a apresenta como livramento de um justo perseguido. As duas camadas ficam declaradas, sem achatar uma na outra.</p>
  </Secao>
  <Secao id="esc-daniel-7" etiqueta="DANIEL 7" titulo="Daniel 7: as feras, o chifre pequeno e o Filho do homem">
   <Figura src={imgDanielFeras} alt="As quatro feras de Daniel e o Filho do homem vindo com as nuvens" />
   <p>Quatro feras sobem do mar; um chifre pequeno fala com arrogância e faz guerra aos santos; o tribunal se assenta, os livros se abrem e o domínio é dado a um como filho do homem que vem com as nuvens do céu, <Ref rotulo="Daniel 7:9-14" livro="dan" nome="Daniel" capitulo={7} versiculo={9} assunto="Daniel 7: Filho do homem" abrir={abrir}/>. Os santos do Altíssimo recebem o reino, <Ref rotulo="Daniel 7:18" livro="dan" nome="Daniel" capitulo={7} versiculo={18} assunto="Daniel 7: santos" abrir={abrir}/>.</p>
   <p><Selo nivel={2} texto="alusão identificável"/> Jesus toma Filho do homem como título próprio nos evangelhos e liga nuvens e glória a esta visão. <Selo nivel={4} texto="interpretação"/> Identificar cada fera e o chifre pequeno — impérios antigos, Antíoco IV, Roma ou poder futuro — é o debate central do capítulo; cada leitura entra com argumentos e selo, nenhuma como oficial. O tempo, tempos e metade de um tempo de <Ref rotulo="Daniel 7:25" livro="dan" nome="Daniel" capitulo={7} versiculo={25} assunto="Daniel 7: tempos" abrir={abrir}/> não vem com calendário no texto.</p>
  </Secao>
  <Secao id="esc-daniel-8" etiqueta="DANIEL 8" titulo="Daniel 8: carneiro, bode e o chifre que cresce">
   <p>A visão do carneiro de dois chifres e do bode veloz é interpretada dentro do próprio capítulo: o carneiro são os reis da Média e da Pérsia, o bode é o rei da Grécia e o grande chifre, o primeiro rei, <Ref rotulo="Daniel 8:20-21" livro="dan" nome="Daniel" capitulo={8} versiculo={20} assunto="Daniel 8: carneiro e bode" abrir={abrir}/>. Um chifre pequeno cresce, lança por terra parte do exército do céu e tira o sacrifício contínuo por duas mil e trezentas tardes e manhãs, <Ref rotulo="Daniel 8:11-14" livro="dan" nome="Daniel" capitulo={8} versiculo={11} assunto="Daniel 8: tardes e manhãs" abrir={abrir}/>.</p>
   <p><Selo nivel={1} texto="declaração explícita"/> Média-Pérsia e Grécia são nomeadas pelo anjo; o chifre posterior é descrito sem nome. <Selo nivel={4} texto="interpretação"/> Ligá-lo a Antíoco IV Epifânio é leitura histórica forte entre estudiosos; estendê-lo a poder futuro é outra leitura, também declarada. As 2.300 tardes e manhãs geram contas divergentes — dias literais, anos ou símbolo — todas com selo, nenhuma como fato.</p>
  </Secao>
  <Secao id="esc-daniel-9" etiqueta="DANIEL 9" titulo="Daniel 9: oração, Jeremias e as setenta semanas">
   <Figura src={imgDanielSemanas} alt="Pergaminho, ampulheta e a Jerusalém antiga: as setenta semanas" />
   <p>Daniel estuda os setenta anos de Jeremias, confessa o pecado do povo e recebe a palavra das setenta semanas determinadas sobre o povo e a cidade santa: acabar a transgressão, expiar a iniquidade, trazer justiça eterna e ungir o Santo dos santos, <Ref rotulo="Daniel 9:2" livro="dan" nome="Daniel" capitulo={9} versiculo={2} assunto="Daniel 9: Jeremias" abrir={abrir}/> e <Ref rotulo="Daniel 9:24" livro="dan" nome="Daniel" capitulo={9} versiculo={24} assunto="Daniel 9: setenta semanas" abrir={abrir}/>. Sete semanas, sessenta e duas semanas, um ungido cortado e uma última semana com aliança e cessação de sacrifício, <Ref rotulo="Daniel 9:25-27" livro="dan" nome="Daniel" capitulo={9} versiculo={25} assunto="Daniel 9: semanas" abrir={abrir}/>.</p>
   <p><Selo nivel={2} texto="citação identificável"/> Daniel cita Jeremias; Jesus cita a abominação da desolação deste capítulo. <Selo nivel={4} texto="interpretação"/> As leituras das setenta semanas divergem: cumprimento histórico até Antíoco, cumprimento em Cristo com semana final contínua, ou intervalo entre a semana sessenta e nove e a setenta com cumprimento futuro. Cada uma será apresentada com suas datas, seus textos e suas dificuldades — sem harmonização silenciosa e sem data apresentada como certeza.</p>
  </Secao>
  <Secao id="esc-daniel-10" etiqueta="DANIEL 10" titulo="Daniel 10: o mensageiro, Miguel e a guerra invisível">
   <p>Junto ao rio Tigre, Daniel vê um homem vestido de linho, de rosto como relâmpago e olhos como tochas, <Ref rotulo="Daniel 10:5-6" livro="dan" nome="Daniel" capitulo={10} versiculo={5} assunto="Daniel 10: visão" abrir={abrir}/>. O mensageiro diz que foi resistido pelo príncipe da Pérsia e ajudado por Miguel, príncipe do povo de Daniel, <Ref rotulo="Daniel 10:13" livro="dan" nome="Daniel" capitulo={10} versiculo={13} assunto="Daniel 10: Miguel" abrir={abrir}/> e <Ref rotulo="Daniel 10:21" livro="dan" nome="Daniel" capitulo={10} versiculo={21} assunto="Daniel 10: Miguel príncipe" abrir={abrir}/>.</p>
   <p><Selo nivel={4} texto="interpretação"/> Quem é o homem de linho e o que são os príncipes das nações é debate declarado: anjos patronos, poderes espirituais ou linguagem apocalíptica de conflito. <Selo nivel={2} texto="alusão identificável"/> Apocalipse 1 retoma a descrição para o Cristo glorificado e Apocalipse 12, Miguel em guerra. Semelhança de descrição não apaga a diferença de contexto.</p>
  </Secao>
  <Secao id="esc-daniel-11" etiqueta="DANIEL 11" titulo="Daniel 11: reis do norte e do sul, história em detalhe">
   <p>O capítulo mais detalhado do livro descreve reis da Pérsia, o rei poderoso da Grécia e seu reino dividido, e a longa luta entre o rei do sul e o rei do norte, com alianças, casamentos, invasões e o santuário profanado, <Ref rotulo="Daniel 11:2-4" livro="dan" nome="Daniel" capitulo={11} versiculo={2} assunto="Daniel 11: Pérsia e Grécia" abrir={abrir}/> e <Ref rotulo="Daniel 11:31" livro="dan" nome="Daniel" capitulo={11} versiculo={31} assunto="Daniel 11: santuário" abrir={abrir}/>. Os sábios caem e são refinados até o tempo do fim, <Ref rotulo="Daniel 11:33-35" livro="dan" nome="Daniel" capitulo={11} versiculo={33} assunto="Daniel 11: sábios" abrir={abrir}/>.</p>
   <p><Selo nivel={4} texto="interpretação"/> A correspondência com ptolomeus e selêucidas até Antíoco IV é leitura histórica detalhada entre estudiosos; onde o texto passa a rei futuro além de Antíoco, em <Ref rotulo="Daniel 11:36-45" livro="dan" nome="Daniel" capitulo={11} versiculo={36} assunto="Daniel 11: rei exaltado" abrir={abrir}/>, as leituras divergem. A precisão histórica do capítulo é também o centro do debate de datação do livro, declarado como debate.</p>
  </Secao>
  <Secao id="esc-daniel-12" etiqueta="DANIEL 12" titulo="Daniel 12: Miguel, ressurreição e o livro selado">
   <Figura src={imgDanielRessurreicao} alt="Túmulos abertos e os ressuscitados ao amanhecer" />
   <p>No tempo do fim, Miguel se levanta, há tempo de angústia como nunca houve, e muitos dos que dormem no pó da terra ressuscitam, uns para vida eterna e outros para vergonha e horror eterno, <Ref rotulo="Daniel 12:1-3" livro="dan" nome="Daniel" capitulo={12} versiculo={1} assunto="Daniel 12: ressurreição" abrir={abrir}/>. Os sábios resplandecem como o firmamento. Daniel ouve números — mil duzentos e noventa dias, mil trezentos e trinta e cinco — e a ordem de selar o livro até o tempo do fim, <Ref rotulo="Daniel 12:11-13" livro="dan" nome="Daniel" capitulo={12} versiculo={11} assunto="Daniel 12: dias e selo" abrir={abrir}/>.</p>
   <p><Selo nivel={1} texto="declaração explícita"/> É a declaração mais clara de ressurreição e juízo final no Antigo Testamento. <Selo nivel={4} texto="interpretação"/> O sentido dos números e o alcance do tempo de angústia são debatidos; nenhuma conta entra como certeza. A palavra final ao profeta não é uma data, é uma promessa: descansarás e te levantarás para a tua herança no fim dos dias.</p>
  </Secao>
  <Secao id="esc-monte-pergunta" etiqueta="MONTE DAS OLIVEIRAS" titulo="A pergunta: o templo, a vinda e o fim do mundo">
   <Figura src={imgMonteOliveiras} alt="Jesus ensinando os discípulos no Monte das Oliveiras, diante do templo" />
   <p>Saindo do templo, Jesus declara que não ficará pedra sobre pedra, <Ref rotulo="Mateus 24:1-2" livro="mat" nome="Mateus" capitulo={24} versiculo={1} assunto="Monte: templo" abrir={abrir}/>. Sentado no Monte das Oliveiras, diante do templo, os discípulos perguntam em particular: quando serão essas coisas, que sinal haverá da tua vinda e do fim do mundo, <Ref rotulo="Mateus 24:3" livro="mat" nome="Mateus" capitulo={24} versiculo={3} assunto="Monte: a pergunta" abrir={abrir}/>. Marcos registra a pergunta sobre o templo e o sinal, <Ref rotulo="Marcos 13:3-4" livro="mar" nome="Marcos" capitulo={13} versiculo={3} assunto="Monte: Marcos" abrir={abrir}/>; Lucas, sobre quando e que sinal, <Ref rotulo="Lucas 21:7" livro="luc" nome="Lucas" capitulo={21} versiculo={7} assunto="Monte: Lucas" abrir={abrir}/>.</p>
   <p><Selo nivel={1} texto="declaração explícita"/> A pergunta mistura horizontes que o discurso vai costurando: a queda do templo, que aconteceu em 70 d.C., e a vinda do Filho do homem. Separar o que pertence a cada horizonte, versículo a versículo e com as três versões lado a lado, é o trabalho deste lote. <Selo nivel={4} texto="interpretação"/> Leituras preteristas, futuristas e mistas serão declaradas com argumentos na síntese final, nenhuma como oficial.</p>
  </Secao>
  <Secao id="esc-monte-sinais" etiqueta="MATEUS 24:4-14" titulo="Engano, guerras e dores de parto — ainda não é o fim">
   <p>Jesus começa com um aviso contra o engano: muitos virão em seu nome, <Ref rotulo="Mateus 24:4-5" livro="mat" nome="Mateus" capitulo={24} versiculo={4} assunto="Monte: engano" abrir={abrir}/>. Guerras, rumores de guerras, nação contra nação, fomes e terremotos são <strong>princípio das dores</strong>, e o fim ainda não é, <Ref rotulo="Mateus 24:6-8" livro="mat" nome="Mateus" capitulo={24} versiculo={6} assunto="Monte: dores de parto" abrir={abrir}/>. Seguem perseguição, escândalo, falsos profetas e o amor que esfria, <Ref rotulo="Mateus 24:9-13" livro="mat" nome="Mateus" capitulo={24} versiculo={9} assunto="Monte: perseguição" abrir={abrir}/>, e a promessa de que o evangelho do reino será pregado em todo o mundo antes do fim, <Ref rotulo="Mateus 24:14" livro="mat" nome="Mateus" capitulo={24} versiculo={14} assunto="Monte: evangelho ao mundo" abrir={abrir}/>. Lucas acrescenta sinais no céu, pestes e o testemunho diante de reis, <Ref rotulo="Lucas 21:11-19" livro="luc" nome="Lucas" capitulo={21} versiculo={11} assunto="Monte: Lucas sinais" abrir={abrir}/>.</p>
   <p><Selo nivel={1} texto="declaração explícita"/> O texto proíbe ler cada guerra ou terremoto como o fim: são dores de parto, não o nascimento. <Selo nivel={4} texto="interpretação"/> Se todo o mundo de 24:14 é o mundo conhecido do século I ou o planeta inteiro é debate declarado entre comentaristas livres e atuais.</p>
  </Secao>
  <Secao id="esc-monte-tribulacao" etiqueta="MATEUS 24:15-28" titulo="A abominação da desolação, a fuga e a grande tribulação">
   <p>Quando virdes a abominação da desolação, de que falou Daniel, no lugar santo, quem lê entenda; então os da Judeia fujam para os montes, <Ref rotulo="Mateus 24:15-16" livro="mat" nome="Mateus" capitulo={24} versiculo={15} assunto="Monte: abominação" abrir={abrir}/>. <Selo nivel={2} texto="citação identificável"/> Jesus cita Daniel 9, 11 e 12. Haverá grande tribulação como nunca houve, abreviada por causa dos eleitos, <Ref rotulo="Mateus 24:21-22" livro="mat" nome="Mateus" capitulo={24} versiculo={21} assunto="Monte: grande tribulação" abrir={abrir}/>, e falsos cristos com sinais, <Ref rotulo="Mateus 24:23-26" livro="mat" nome="Mateus" capitulo={24} versiculo={23} assunto="Monte: falsos cristos" abrir={abrir}/>. Lucas traduz o sinal para os seus leitores: quando virdes Jerusalém cercada de exércitos, sabei que é chegada a sua desolação, <Ref rotulo="Lucas 21:20-24" livro="luc" nome="Lucas" capitulo={21} versiculo={20} assunto="Monte: Jerusalém cercada" abrir={abrir}/>, com cativeiro entre as nações até se completarem os tempos dos gentios.</p>
   <p><Selo nivel={4} texto="interpretação"/> A fuga para os montes, o sábado e o inverno apontam para a Judeia do século I e para 70 d.C.; leituras futuristas veem aqui também, ou principalmente, tribulação final. As duas camadas ficam declaradas, com os textos de cada uma. O dito do corpo e das águias, <Ref rotulo="Mateus 24:28" livro="mat" nome="Mateus" capitulo={24} versiculo={28} assunto="Monte: águias" abrir={abrir}/>, é provérbio de juízo visível, não mapa de eventos.</p>
  </Secao>
  <Secao id="esc-monte-vinda" etiqueta="MATEUS 24:29-31" titulo="Logo depois da tribulação: o Filho do homem nas nuvens">
   <p>Logo depois da aflição daqueles dias, sol e lua escurecem, estrelas caem e as potências do céu são abaladas; então aparece o sinal do Filho do homem, as tribos da terra se lamentam e ele vem sobre as nuvens com poder e grande glória, enviando os anjos com grande trombeta para ajuntar os eleitos dos quatro ventos, <Ref rotulo="Mateus 24:29-31" livro="mat" nome="Mateus" capitulo={24} versiculo={29} assunto="Monte: a vinda" abrir={abrir}/>. Lucas chama o mesmo momento de redenção que se aproxima: levantai as cabeças, <Ref rotulo="Lucas 21:25-28" livro="luc" nome="Lucas" capitulo={21} versiculo={25} assunto="Monte: redenção" abrir={abrir}/>.</p>
   <p><Selo nivel={2} texto="alusão identificável"/> A linguagem vem de Isaías 13 e 34, Joel e Daniel 7, onde nuvens e glória são a vinda do Filho do homem ao Ancião de dias. <Selo nivel={4} texto="interpretação"/> Se os sinais cósmicos são literais, linguagem profética de queda de impérios, ou as duas coisas em camadas, é debate declarado. O centro declarado do texto não é o espetáculo: é o ajuntamento dos eleitos.</p>
  </Secao>
  <Secao id="esc-monte-figueira" etiqueta="MATEUS 24:32-44" titulo="A figueira, esta geração e o dia e a hora desconhecidos">
   <Figura src={imgMonteFigueira} alt="A figueira brotando folhas tenras diante de Jerusalém antiga" />
   <p>Da figueira aprendei a parábola: quando os ramos se renovam e brotam folhas, o verão está próximo; assim também, quando virdes todas estas coisas, sabei que está próximo, às portas, <Ref rotulo="Mateus 24:32-33" livro="mat" nome="Mateus" capitulo={24} versiculo={32} assunto="Monte: figueira" abrir={abrir}/>. Não passará esta geração sem que todas estas coisas aconteçam, e as palavras de Jesus não passarão, <Ref rotulo="Mateus 24:34-35" livro="mat" nome="Mateus" capitulo={24} versiculo={34} assunto="Monte: esta geração" abrir={abrir}/>. Mas do dia e da hora ninguém sabe, nem os anjos, nem o Filho, senão o Pai, <Ref rotulo="Mateus 24:36" livro="mat" nome="Mateus" capitulo={24} versiculo={36} assunto="Monte: dia e hora" abrir={abrir}/>. Como nos dias de Noé, dois no campo e duas moendo: um será tomado e outro deixado; vigiai, pois, <Ref rotulo="Mateus 24:37-42" livro="mat" nome="Mateus" capitulo={24} versiculo={37} assunto="Monte: dias de Noé" abrir={abrir}/>.</p>
   <p><Selo nivel={4} texto="interpretação"/> Esta geração é lida como os contemporâneos de Jesus, como a geração que vir os sinais finais, ou como o povo judeu que não passará — cada leitura com argumentos declarados. <Selo nivel={1} texto="declaração explícita"/> O que o texto fecha é a data: ninguém sabe. Marcar dia e hora contradiz a declaração explícita, qualquer que seja a escola.</p>
  </Secao>
  <Secao id="esc-monte-virgens" etiqueta="MATEUS 24:45–25:13" titulo="O servo fiel e as dez virgens: vigiar é estar pronto">
   <Figura src={imgMonteVirgens} alt="As dez virgens com lamparinas acesas e apagadas, esperando o esposo" />
   <p>O discurso vira parábolas de vigilância. O servo fiel e prudente alimenta a casa a seu tempo; o mau servo, que diz meu senhor tarda, espanca os conservos e é cortado ao meio, <Ref rotulo="Mateus 24:45-51" livro="mat" nome="Mateus" capitulo={24} versiculo={45} assunto="Monte: servo fiel" abrir={abrir}/>. Dez virgens saem ao encontro do esposo: cinco prudentes levam azeite de reserva, cinco néscias não; à meia-noite ouve-se o clamor, as prontas entram e a porta se fecha, <Ref rotulo="Mateus 25:1-13" livro="mat" nome="Mateus" capitulo={25} versiculo={1} assunto="Monte: dez virgens" abrir={abrir}/>.</p>
   <p><Selo nivel={1} texto="declaração explícita"/> A aplicação é dada pelo próprio texto: vigiai, porque não sabeis o dia nem a hora. <Selo nivel={4} texto="interpretação"/> Identificar o azeite com o Espírito Santo, com obras ou com fé perseverante é leitura de comentaristas, declarada como interpretação; a parábola mesma opõe prontidão e despreparo diante da demora.</p>
  </Secao>
  <Secao id="esc-monte-talentos" etiqueta="MATEUS 25:14-30" titulo="Os talentos: o que foi confiado será cobrado">
   <p>Um homem, partindo para longe, confia cinco, dois e um talentos aos servos, a cada um segundo a sua capacidade; depois de muito tempo volta e ajusta contas, <Ref rotulo="Mateus 25:14-19" livro="mat" nome="Mateus" capitulo={25} versiculo={14} assunto="Monte: talentos" abrir={abrir}/>. Os que negociaram ouvem: entra no gozo do teu senhor; o que enterrou o talento, chamando o senhor de duro, perde até o que tem e é lançado nas trevas exteriores, <Ref rotulo="Mateus 25:21-30" livro="mat" nome="Mateus" capitulo={25} versiculo={21} assunto="Monte: prestação de contas" abrir={abrir}/>. Lucas conta parábola irmã, das minas, em outro contexto, <Ref rotulo="Lucas 19:11-27" livro="luc" nome="Lucas" capitulo={19} versiculo={11} assunto="Monte: minas" abrir={abrir}/>.</p>
   <p><Selo nivel={3} texto="correspondência tipológica"/> A demora do senhor e a prestação de contas correspondem ao intervalo entre a ascensão e a vinda. O talento é medida de prata de grande valor, não dom natural no sentido moderno; a palavra talento como capacidade veio depois, desta parábola. <Selo nivel={4} texto="interpretação"/> Aplicar a parábola a dons, dinheiro ou evangelho é aplicação declarada, sem apagar o juízo que o texto anuncia.</p>
  </Secao>
  <Secao id="esc-monte-juizo" etiqueta="MATEUS 25:31-46" titulo="O juízo das nações: o Rei e os pequeninos">
   <Figura src={imgMonteJuizo} alt="O Rei no trono de glória separando as ovelhas dos bodes" />
   <p>Quando o Filho do homem vier em sua glória com todos os anjos, sentar-se-á no trono e todas as nações serão reunidas; ele separa uns dos outros como o pastor separa ovelhas de bodes, <Ref rotulo="Mateus 25:31-33" livro="mat" nome="Mateus" capitulo={25} versiculo={31} assunto="Monte: juízo das nações" abrir={abrir}/>. À direita: vinde, benditos, porque tive fome e me destes de comer; à esquerda: apartai-vos, porque não me destes. E o Rei explica: quando o fizestes a um destes meus pequeninos irmãos, a mim o fizestes, <Ref rotulo="Mateus 25:34-40" livro="mat" nome="Mateus" capitulo={25} versiculo={34} assunto="Monte: pequeninos" abrir={abrir}/>. O desfecho é vida eterna e castigo eterno, <Ref rotulo="Mateus 25:46" livro="mat" nome="Mateus" capitulo={25} versiculo={46} assunto="Monte: vida e castigo" abrir={abrir}/>.</p>
   <p><Selo nivel={4} texto="interpretação"/> Quem são os pequeninos irmãos — os discípulos perseguidos, Israel, ou todo necessitado — é debate clássico declarado, com Mateus 10:40-42 como texto de apoio de uma das leituras. <Selo nivel={1} texto="declaração explícita"/> O que o texto declara sem ambiguidade é o critério do Rei e a eternidade dos dois desfechos, com a mesma palavra para eterno nos dois lados.</p>
  </Secao>
  <Secao id="esc-monte-sintese" etiqueta="SÍNTESE" titulo="Marcos, Lucas e as leituras do discurso, declaradas">
   <p>Marcos fecha com o porteiro: vigiai, porque não sabeis quando vem o senhor da casa, à tarde, à meia-noite, ao cantar do galo ou de manhã, <Ref rotulo="Marcos 13:32-37" livro="mar" nome="Marcos" capitulo={13} versiculo={32} assunto="Monte: porteiro" abrir={abrir}/>. Lucas fecha com a armadilha do cuidado excessivo e a ordem de vigiar orando para escapar e estar de pé diante do Filho do homem, <Ref rotulo="Lucas 21:34-36" livro="luc" nome="Lucas" capitulo={21} versiculo={34} assunto="Monte: vigiar orando" abrir={abrir}/>. Só Lucas nomeia os tempos dos gentios; só Mateus traz virgens, talentos e juízo das nações.</p>
   <p><Selo nivel={4} texto="interpretação"/> As leituras do conjunto serão apresentadas com justiça: a preterista, que cumpre o discurso em 70 d.C.; a futurista, que o projeta para a tribulação final; e a mista, de dois horizontes, em que 70 d.C. é tipo e garantia do fim. Cada uma com seus textos fortes e suas dificuldades. Comentários clássicos livres — Henry original, Clarke, Barnes, Jamieson-Fausset-Brown — entram com tradução selada no lote das fontes, sem copiar obra protegida.</p>
  </Secao>
  <Secao id="esc-apocalipse" etiqueta="APOCALIPSE" titulo="Cartas, selos, trombetas, taças e a Nova Jerusalém">
   <Figura src={imgNovaJerusalem} alt="A Nova Jerusalém descendo, com o rio e a árvore da vida" />
   <p>O Apocalipse se apresenta como revelação de Jesus Cristo, <Ref rotulo="Apocalipse 1:1" livro="apo" nome="Apocalipse" capitulo={1} versiculo={1} assunto="Apocalipse: abertura" abrir={abrir}/>, escrita a sete igrejas reais da Ásia. O Cordeiro de <Ref rotulo="Apocalipse 5:6" livro="apo" nome="Apocalipse" capitulo={5} versiculo={6} assunto="Apocalipse: o Cordeiro" abrir={abrir}/> liga o livro ao cordeiro pascal do êxodo e a Isaías 53. <Selo nivel={3} texto="correspondência tipológica"/></p>
   <p>O estudo seguirá capítulo a capítulo: cartas (2–3), trono e selos (4–8), trombetas (8–11), mulher e dragão (12), feras (13), colheita e taças (14–16), Babilônia (17–18), cavaleiro e milênio (19–20), Nova Jerusalém (21–22). Números e símbolos serão lidos primeiro no uso que o próprio livro faz deles e nas fontes do Antigo Testamento que ele cita.</p>
  </Secao>
  <Secao id="esc-simbolos" etiqueta="SÍMBOLOS E TIPOS" titulo="Cordeiro, templo, cidade, rio e árvore">
   <Figura src={imgSimbolos} alt="O Cordeiro, o templo, o rio e a árvore da vida" />
   <p>Os grandes símbolos escatológicos nascem de histórias reais: o cordeiro do êxodo, o templo de Salomão, Jerusalém, o rio do Éden e de Ezequiel 47, a árvore da vida. A rede completa de símbolos mora em Simbolismo e tipologia; aqui cada símbolo é estudado no seu papel nas últimas coisas, com o selo da ligação declarado caso a caso.</p>
  </Secao>
  <Secao id="esc-interpretacoes" etiqueta="INTERPRETAÇÕES" titulo="Pré, pós e amilenismo; preterismo e futurismo">
   <Figura src={imgInterpretacoes} alt="Três caminhos convergindo para o amanhecer" />
   <p><Selo nivel={4} texto="interpretação"/> As escolas serão apresentadas com justiça: o que cada uma afirma sobre o milênio de <Ref rotulo="Apocalipse 20" livro="apo" nome="Apocalipse" capitulo={20} versiculo={2} assunto="Interpretações: milênio" abrir={abrir}/>, sobre a tribulação e sobre Israel e a igreja; quais textos cada uma considera centrais; e onde estudiosos sérios divergem. Nenhuma será apresentada como a leitura oficial do Dalet.</p>
  </Secao>
  <Secao id="esc-fontes" etiqueta="FONTES" titulo="Comentários e historiadores em domínio público">
   <p>Só entram obras livres também para o Brasil, conferidas autor a autor: Matthew Henry (1662–1714), no original inglês, nunca a edição CPAD; Adam Clarke (1762–1832); Albert Barnes (1798–1870), notas sobre Daniel e Apocalipse; Jamieson, Fausset e Brown (1871; autores falecidos em 1880, 1910 e 1897). Traduções novas dessas obras terão selo de tradução por IA não revisada. Obras protegidas são citadas só como referência bibliográfica, sem copiar texto.</p>
  </Secao>
  {versiculoAberto?<JanelaVersiculoFlutuante referencia={versiculoAberto} onFechar={()=>setVersiculoAberto(null)} onIrTextoCompleto={irAoTextoCompleto}/>:null}
 </div>;
}
