import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import type { DaletModuleProps } from '../types/navigation';
import { abrirVersiculo } from '../core/destinos';
import { NavegacaoEditorialRevista } from '../components/NavegacaoEditorialRevista';
import { consumirRetornoRevista, guardarRetornoRevista, rolarParaPontoExatoRevista } from '../components/retornoRevista';
import { Figura, Nivel, Ref, SECOES, Secao, type Abrir } from '../symbolism/revista/comum';
import imgCapa from '../../assets/images/simbolismo/simb-capa-cordeiro-v1.webp';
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
/**
 * Corte de peso, lote 2 (29 dez 2026): sumário, capa, categorias e
 * método carregam com o módulo; o artigo do Cordeiro e cada
 * categoria A–M (mais glossário/biblioteca/fechamento) são pedaços
 * preguiçosos próprios em symbolism/revista/, baixados só quando a
 * rolagem se aproxima ou um título do sumário/índice/busca leva
 * até lá. Enquanto não baixam, cada seção guarda seu lugar com o
 * mesmo id e o mesmo título do sumário, então sumário, anterior/
 * próxima, âncoras e busca continuam inteiros. No retorno exato
 * do Leitor, todas as categorias são acionadas de uma vez e a
 * rolagem só é reaplicada quando a página assentou, para o ponto
 * guardado continuar exato. Visual, textos e funções intactos.
 */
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

const GRUPOS=[
 {nome:'Cordeiro',inicio:3,fim:11,Componente:lazy(()=>import('../symbolism/revista/Cordeiro'))},
 {nome:'CategoriaA',inicio:11,fim:18,Componente:lazy(()=>import('../symbolism/revista/CategoriaA'))},
 {nome:'CategoriaB',inicio:18,fim:25,Componente:lazy(()=>import('../symbolism/revista/CategoriaB'))},
 {nome:'CategoriaC',inicio:25,fim:35,Componente:lazy(()=>import('../symbolism/revista/CategoriaC'))},
 {nome:'CategoriaD',inicio:35,fim:38,Componente:lazy(()=>import('../symbolism/revista/CategoriaD'))},
 {nome:'CategoriaE',inicio:38,fim:46,Componente:lazy(()=>import('../symbolism/revista/CategoriaE'))},
 {nome:'CategoriaF',inicio:46,fim:53,Componente:lazy(()=>import('../symbolism/revista/CategoriaF'))},
 {nome:'CategoriaG',inicio:53,fim:58,Componente:lazy(()=>import('../symbolism/revista/CategoriaG'))},
 {nome:'CategoriaH',inicio:58,fim:64,Componente:lazy(()=>import('../symbolism/revista/CategoriaH'))},
 {nome:'CategoriaI',inicio:64,fim:69,Componente:lazy(()=>import('../symbolism/revista/CategoriaI'))},
 {nome:'CategoriaK',inicio:69,fim:76,Componente:lazy(()=>import('../symbolism/revista/CategoriaK'))},
 {nome:'CategoriaJ',inicio:76,fim:88,Componente:lazy(()=>import('../symbolism/revista/CategoriaJ'))},
 {nome:'CategoriaL',inicio:88,fim:98,Componente:lazy(()=>import('../symbolism/revista/CategoriaL'))},
 {nome:'CategoriaM',inicio:98,fim:102,Componente:lazy(()=>import('../symbolism/revista/CategoriaM'))},
 {nome:'Fechamento',inicio:102,fim:110,Componente:lazy(()=>import('../symbolism/revista/Fechamento'))},
];

function LugaresGuardados({inicio,fim}:{inicio:number;fim:number}){
 return <>{SECOES.slice(inicio,fim).map((s)=><section key={s.id} id={s.id} aria-label={s.titulo} className="scroll-mt-24 space-y-3"><h2 className="dalet-sumario-titulo" data-sumario-titulo={s.id}>{s.titulo}</h2><p className="py-10 text-center text-sm text-[var(--dalet-ink-muted)]">Carregando…</p></section>)}</>;
}

function SinalCarregado({aoCarregar}:{aoCarregar:()=>void}){
 const avisado=useRef(false);
 useEffect(()=>{if(!avisado.current){avisado.current=true;aoCarregar();}},[aoCarregar]);
 return null;
}

function GrupoPreguicoso({grupo,abrir,onNavigateModule,forcar,aoCarregar}:{grupo:(typeof GRUPOS)[number];abrir:Abrir;onNavigateModule:DaletModuleProps['onNavigateModule'];forcar:boolean;aoCarregar:()=>void}){
 const [acionado,setAcionado]=useState(false);
 const caixaRef=useRef<HTMLDivElement|null>(null);
 useEffect(()=>{
  if(acionado||forcar)return;
  const caixa=caixaRef.current;
  if(!caixa||typeof IntersectionObserver==='undefined'){setAcionado(true);return;}
  const observador=new IntersectionObserver((entradas)=>{
   if(entradas.some((e)=>e.isIntersecting)){setAcionado(true);observador.disconnect();}
  },{root:document.getElementById('dalet-workspace'),rootMargin:'1600px 0px'});
  observador.observe(caixa);
  return ()=>observador.disconnect();
 },[acionado,forcar]);
 const Componente=grupo.Componente;
 return <div ref={caixaRef} className="space-y-5">
  {acionado||forcar
   ?<Suspense fallback={<LugaresGuardados inicio={grupo.inicio} fim={grupo.fim} />}><Componente abrir={abrir} onNavigateModule={onNavigateModule} /><SinalCarregado aoCarregar={aoCarregar} /></Suspense>
   :<LugaresGuardados inicio={grupo.inicio} fim={grupo.fim} />}
 </div>;
}

export default function SimbolismoTipologiaModule({onNavigateModule,onSelectTool}:DaletModuleProps){
 const retornoTratado=useRef(false);
 const [busca,setBusca]=useState('');
 const [carregarTudo,setCarregarTudo]=useState(false);
 const [gruposProntos,setGruposProntos]=useState(0);
 const retornoPendente=useRef<number|null>(null);
 const aoCarregarGrupo=useRef(()=>setGruposProntos((n)=>n+1)).current;
 useEffect(()=>{
  if(retornoTratado.current)return;retornoTratado.current=true;
  const r=consumirRetornoRevista('simbolismo-tipologia');
  if(r){retornoPendente.current=r.scrollTop;setCarregarTudo(true);}
 },[]);
 useEffect(()=>{
  if(retornoPendente.current===null)return;
  if(gruposProntos>=GRUPOS.length){
   const ponto=retornoPendente.current;retornoPendente.current=null;
   rolarParaPontoExatoRevista(ponto);
   return;
  }
  // Rede lenta ou pedaço que falhou: não prender o retorno para
  // sempre; depois do prazo rola com o que já assentou.
  const prazo=window.setTimeout(()=>{
   if(retornoPendente.current!==null){
    const ponto=retornoPendente.current;retornoPendente.current=null;
    rolarParaPontoExatoRevista(ponto);
   }
  },6000);
  return ()=>window.clearTimeout(prazo);
 },[gruposProntos]);
 const abrir:Abrir=(referencia)=>{
  guardarRetornoRevista('simbolismo-tipologia','SIMBOLISMO E TIPOLOGIA',{});
  onSelectTool({id:`simb-ref-${referencia.bookName}-${referencia.chapter}-${referencia.verse}`,code:'SIMBOLISMO-REF',title:`${referencia.bookName} ${referencia.chapter}:${referencia.verse}`,category:'SIMBOLISMO E TIPOLOGIA',summary:`Passagem aberta a partir de "${referencia.elementName}" no Leitor Bíblico.`,availabilityLabel:'Via Simbolismo e Tipologia',iconName:'layers',targetModuleId:'leitura-biblica',contextNotes:[`Assunto investigado: ${referencia.elementName}`]});
  onNavigateModule('leitura-biblica',abrirVersiculo(referencia.bookId,referencia.chapter,referencia.verse));
 };
 const termo=busca.trim().toLowerCase();
 const categoriasVisiveis=useMemo(()=>termo?CATEGORIAS.filter((c)=>(c.nome+' '+c.assuntos).toLowerCase().includes(termo)):CATEGORIAS,[termo]);
 const secoesNaBusca=useMemo(()=>termo.length>=3?SECOES.filter((x)=>x.titulo.toLowerCase().includes(termo)).slice(0,8):[],[termo]);
 const cordeiroNaBusca=!termo||'cordeiro pascal servo isaías joão batista sacrifício'.includes(termo)||termo.length<3;
 return <div className="space-y-5 p-4 sm:p-5">
  <NavegacaoEditorialRevista rotulo="SIMBOLISMO E TIPOLOGIA" sumarioId="simbolismo-sumario" secoes={SECOES} moduleId="simbolismo-tipologia" capturarEstado={()=>({})} />
  <header className="space-y-1 border-b border-[var(--dalet-border)] pb-3 text-center">
   <p className="text-xs font-semibold tracking-[0.18em] text-[var(--dalet-gold-700)]">ENCICLOPÉDIA VISUAL · REVISTA ELETRÔNICA TEOLÓGICA</p>
   <h3 className="font-dalet-display text-2xl text-[var(--dalet-olive-950)]">SIMBOLISMO E TIPOLOGIA BÍBLICA</h3>
   <p className="mx-auto max-w-4xl text-justify text-sm leading-relaxed text-[var(--dalet-ink-muted)] [hyphens:auto]">Símbolos, tipos e antítipos, figuras de linguagem e correspondências de Gênesis ao Apocalipse — cada assunto com história, línguas originais, desenvolvimento nas Escrituras e selo de evidência. Passe o mouse sobre uma referência para ver o texto; clique para abrir direto na Bíblia, sem perder o lugar. Estudo gerado por IA · não revisado.</p>
   <div className="mx-auto max-w-xl pt-2">
    <input value={busca} onChange={(e)=>setBusca(e.target.value)} type="search" aria-label="Buscar símbolo, categoria ou assunto" placeholder="Buscar símbolo, categoria ou assunto…" className="w-full rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] px-4 py-2 text-center text-sm text-[var(--dalet-ink)] outline-none focus:border-[var(--dalet-gold-700)]" />
    {secoesNaBusca.length?<p className="pt-2 text-sm leading-loose">{secoesNaBusca.map((x)=><span key={x.id}><a href={'#'+x.id} className="font-semibold text-[var(--dalet-gold-700)] underline decoration-dotted underline-offset-2">{x.titulo}</a>{' · '}</span>)}</p>:termo.length>=3?<p className="pt-2 text-sm text-[var(--dalet-ink-muted)]">Nenhum título com esse termo; tente uma palavra só, como «cordeiro», «água» ou «glossário».</p>:null}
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

  {GRUPOS.map((grupo)=><GrupoPreguicoso key={grupo.nome} grupo={grupo} abrir={abrir} onNavigateModule={onNavigateModule} forcar={carregarTudo} aoCarregar={aoCarregarGrupo} />)}

 </div>;
}
