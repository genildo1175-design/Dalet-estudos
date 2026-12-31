
import { useEffect, useRef, useState } from 'react';
import { EVENTO_RADIO_LIGOU, radioLigada } from './radioDalet';
import { AMBIENTES, CHAVE_AMBIENTE, CHAVE_REFORCO, REFORCOS_DB, ambienteSalvo, criarLimitador, dbParaGanho, ganhoSecoPara, gerarImpulso, reforcoSalvo, suavizar } from './ambientes';

/** Player Dalet modular (23 dez 2026, modelo XPlayer pedido por
 * Genildo): capa grande, título/artista, progresso com tempos,
 * anterior/tocar-pausar/próxima, repetir, aleatório e surround
 * leve por Web Audio. Fora do core; rádio e podcast usam o mesmo. */
export type FaixaPlayer = { id:string; titulo:string; artista:string; audioSrc:string; duracaoSegundos:number; capa?:string; capaAlt?:string };
export const PREDEFINICOES_EQ = [
 {nome:'Acústico',valores:[4,2,4]},
 {nome:'Clássico',valores:[3,0,3]},
 {nome:'Dance',valores:[7,-2,5]},
 {nome:'Pop',valores:[3,3,4]},
 {nome:'Hip Hop',valores:[8,0,4]},
 {nome:'Flat',valores:[0,0,0]},
 {nome:'Jazz',valores:[4,2,3]},
 {nome:'Rock',valores:[6,-1,5]},
 {nome:'Speaker',valores:[-4,5,2]},
] as const;
export function formatarTempo(s:number){const t=Math.max(0,Math.floor(s));return `${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`;}

export function PlayerDalet({faixas,indice,aoTrocar,aoVoltar,rotuloVoltar='Voltar',aoTocar,velocidadeControlavel=false,posicaoInicial=0,aoProgresso}:{faixas:FaixaPlayer[];indice:number;aoTrocar:(i:number)=>void;aoVoltar?:()=>void;rotuloVoltar?:string;aoTocar?:(tocando:boolean)=>void;velocidadeControlavel?:boolean;posicaoInicial?:number;aoProgresso?:(s:number)=>void}){
 const faixa=faixas[indice]; const audioRef=useRef<HTMLAudioElement|null>(null);
 const [tocando,setTocando]=useState(false); const [posicao,setPosicao]=useState(0);
 const [duracao,setDuracao]=useState(faixa.duracaoSegundos); const [repetir,setRepetir]=useState(()=>{try{return localStorage.getItem('dalet-player-repetir-v1')==='1';}catch{return false;}});
 const [aleatorio,setAleatorio]=useState(()=>{try{return localStorage.getItem('dalet-player-aleatorio-v1')==='1';}catch{return false;}}); const [surround,setSurround]=useState(()=>{try{return Number(localStorage.getItem('dalet-player-surround-v1')??0);}catch{return 0;}}); const crossfade=true; const [efeitosAbertos,setEfeitosAbertos]=useState(false); const [eq,setEq]=useState<[number,number,number]>(()=>{try{const v=JSON.parse(localStorage.getItem('dalet-player-eq-v1')??'[0,0,0]');return [v[0]??0,v[1]??0,v[2]??0];}catch{return [0,0,0];}}); const [predefinicaoEq,setPredefinicaoEq]=useState(()=>{try{const nome=localStorage.getItem('dalet-player-eq-preset-v1')??'Flat';const preset=PREDEFINICOES_EQ.find(p=>p.nome===nome);return preset&&preset.valores.every((v,i)=>v===eq[i])?nome:'Personalizado';}catch{return 'Personalizado';}}); const cruzandoRef=useRef(false); const proximoRef=useRef<HTMLAudioElement|null>(null);
 const [ambiente,setAmbiente]=useState(ambienteSalvo); const [reforco,setReforco]=useState(reforcoSalvo); const [velocidade,setVelocidade]=useState(1); const [telaCheia,setTelaCheia]=useState(false); const efeitosRef=useRef<HTMLDivElement|null>(null);
 useEffect(()=>{if(efeitosAbertos)efeitosRef.current?.scrollIntoView({block:'nearest',behavior:'smooth'});},[efeitosAbertos]);
 useEffect(()=>{const parar=()=>{cancelarCrossfade();audioRef.current?.pause();proximoRef.current?.pause();};window.addEventListener(EVENTO_RADIO_LIGOU,parar);return()=>window.removeEventListener(EVENTO_RADIO_LIGOU,parar);},[]);
 useEffect(()=>{if(!telaCheia)return;const aoTeclar=(e:KeyboardEvent)=>{if(e.key==='Escape')setTelaCheia(false);};window.addEventListener('keydown',aoTeclar);return()=>window.removeEventListener('keydown',aoTeclar);},[telaCheia]);
 const [volume,setVolume]=useState(()=>{try{const v=Number(localStorage.getItem('dalet-player-volume-v1')??1);return Number.isFinite(v)?Math.min(1,Math.max(0,v)):1;}catch{return 1;}}); const volumeRef=useRef(volume); volumeRef.current=volume; const volumeAnteriorRef=useRef(volume>0?volume:1);
 const mudarVolume=(v:number)=>{const novo=Math.min(1,Math.max(0,v));setVolume(novo);volumeRef.current=novo;if(novo>0)volumeAnteriorRef.current=novo;try{localStorage.setItem('dalet-player-volume-v1',String(novo));}catch{/* sem armazenamento */}if(!cruzandoRef.current&&audioRef.current)audioRef.current.volume=novo;};
 const alternarMudo=()=>mudarVolume(volume>0?0:volumeAnteriorRef.current||1);
 const ctxRef=useRef<AudioContext|null>(null); const nosRef=useRef<{seco:GainNode;molhado:GainNode;atraso:DelayNode;grave:BiquadFilterNode;medio:BiquadFilterNode;agudo:BiquadFilterNode;convolucao:ConvolverNode;ambienteMolhado:GainNode;ambienteAtraso:DelayNode;reforcoNo:GainNode;ambienteAtual:number}|null>(null);
 useEffect(()=>{setPosicao(posicaoInicial);setDuracao(faixa.duracaoSegundos);},[faixa.id,faixa.duracaoSegundos]);
 const tocar=(i:number)=>{if(radioLigada())return;cancelarCrossfade();aoTrocar(i);requestAnimationFrame(()=>{const a=audioRef.current;if(a){if(!a.src.endsWith(faixas[i].audioSrc))a.src=faixas[i].audioSrc;a.currentTime=0;a.volume=volumeRef.current;void a.play().catch(()=>undefined);}});};
 const anterior=()=>{const a=audioRef.current;if(a&&a.currentTime>3){a.currentTime=0;setPosicao(0);return;}tocar((indice-1+faixas.length)%faixas.length);};
 const destinoProxima=()=>{if(aleatorio&&faixas.length>1){let n=indice;while(n===indice)n=Math.floor(Math.random()*faixas.length);return n;}return (indice+1)%faixas.length;}; const proxima=()=>tocar(destinoProxima());
 const alternar=()=>{const a=audioRef.current;if(!a)return;if(a.paused){if(radioLigada())return;if(a.currentTime<1&&posicao>5)a.currentTime=posicao;void a.play().catch(()=>undefined);}else {cancelarCrossfade();a.pause();}};
 const buscar=(s:number)=>{cancelarCrossfade();setPosicao(s);if(audioRef.current)audioRef.current.currentTime=s;};
 const garantirAudio=()=>{const a=audioRef.current;if(!a)return false;try{if(!ctxRef.current){const Ctx=window.AudioContext||(window as unknown as {webkitAudioContext:typeof AudioContext}).webkitAudioContext;const ctx=new Ctx();const fonte=ctx.createMediaElementSource(a);const fonte2=proximoRef.current?ctx.createMediaElementSource(proximoRef.current):null;const grave=ctx.createBiquadFilter();grave.type='lowshelf';grave.frequency.value=200;grave.gain.value=eq[0];const medio=ctx.createBiquadFilter();medio.type='peaking';medio.frequency.value=1000;medio.Q.value=0.8;medio.gain.value=eq[1];const agudo=ctx.createBiquadFilter();agudo.type='highshelf';agudo.frequency.value=4000;agudo.gain.value=eq[2];const seco=ctx.createGain();const molhado=ctx.createGain();molhado.gain.value=0;const atraso=ctx.createDelay(0.2);atraso.delayTime.value=0.012;const filtro=ctx.createBiquadFilter();filtro.type='highpass';filtro.frequency.value=300;const convolucao=ctx.createConvolver();const ambienteMolhado=ctx.createGain();ambienteMolhado.gain.value=0;const ambienteAtraso=ctx.createDelay(0.2);const reforcoNo=ctx.createGain();reforcoNo.connect(criarLimitador(ctx)).connect(ctx.destination);fonte.connect(grave);fonte2?.connect(grave);grave.connect(medio).connect(agudo);agudo.connect(seco).connect(reforcoNo);agudo.connect(atraso).connect(filtro).connect(molhado).connect(reforcoNo);agudo.connect(ambienteAtraso).connect(convolucao).connect(ambienteMolhado).connect(reforcoNo);ctxRef.current=ctx;nosRef.current={seco,molhado,atraso,grave,medio,agudo,convolucao,ambienteMolhado,ambienteAtraso,reforcoNo,ambienteAtual:-1};aplicarAmbienteReforco();}void ctxRef.current.resume();return true;}catch{return false;}};
 const aplicarSurround=(nivel:number)=>{if(!garantirAudio()||!nosRef.current)return;const conf=[{seco:1,molhado:0,atraso:0.012},{seco:0.9,molhado:0.22,atraso:0.012},{seco:0.85,molhado:0.38,atraso:0.028},{seco:0.8,molhado:0.55,atraso:0.045}][nivel];const ctx=ctxRef.current;if(ctx){suavizar(nosRef.current.seco.gain,conf.seco*ganhoSecoPara(AMBIENTES[ambienteSalvo()].molhado),ctx);suavizar(nosRef.current.molhado.gain,conf.molhado,ctx);suavizar(nosRef.current.atraso.delayTime,conf.atraso,ctx);}};
 const aplicarAmbienteReforco=()=>{const nos=nosRef.current;const ctx=ctxRef.current;if(!nos||!ctx)return;const indice=ambienteSalvo();const amb=AMBIENTES[indice];suavizar(nos.seco.gain,ganhoSecoPara(amb.molhado),ctx,0.15);suavizar(nos.ambienteAtraso.delayTime,amb.preAtraso,ctx,0.15);suavizar(nos.reforcoNo.gain,dbParaGanho(reforcoSalvo()),ctx,0.15);if(nos.ambienteAtual!==indice){suavizar(nos.ambienteMolhado.gain,0,ctx,0.09);window.setTimeout(()=>{if(nosRef.current!==nos)return;nos.convolucao.buffer=gerarImpulso(ctx,amb);nos.ambienteAtual=indice;suavizar(nos.ambienteMolhado.gain,amb.molhado,ctx,0.25);},100);}else{suavizar(nos.ambienteMolhado.gain,amb.molhado,ctx,0.15);}}; const mudarAmbiente=(v:number)=>{setAmbiente(v);try{localStorage.setItem(CHAVE_AMBIENTE,String(v));}catch{/* sem armazenamento */}if(garantirAudio())aplicarAmbienteReforco();}; const mudarReforco=(v:number)=>{setReforco(v);try{localStorage.setItem(CHAVE_REFORCO,String(v));}catch{/* sem armazenamento */}if(garantirAudio())aplicarAmbienteReforco();}; const alternarSurround=()=>{const novo=(surround+1)%4;setSurround(novo);try{localStorage.setItem('dalet-player-surround-v1',String(novo));}catch{/* sem armazenamento */}aplicarSurround(novo);};
 const aplicarEq=(novo:[number,number,number],nome:string)=>{setEq(novo);setPredefinicaoEq(nome);try{localStorage.setItem('dalet-player-eq-v1',JSON.stringify(novo));localStorage.setItem('dalet-player-eq-preset-v1',nome);}catch{/* sem armazenamento */}if(garantirAudio()&&nosRef.current){const ctx=ctxRef.current;if(ctx){suavizar(nosRef.current.grave.gain,novo[0],ctx);suavizar(nosRef.current.medio.gain,novo[1],ctx);suavizar(nosRef.current.agudo.gain,novo[2],ctx);}}};
 const mudarEq=(i:number,v:number)=>{const novo=[...eq] as [number,number,number];novo[i]=v;aplicarEq(novo,'Personalizado');};
 const aplicarPredefinicaoEq=(preset:typeof PREDEFINICOES_EQ[number])=>aplicarEq([...preset.valores] as [number,number,number],preset.nome);
 const cancelarCrossfade=()=>{if(!cruzandoRef.current)return;cruzandoRef.current=false;const a=audioRef.current;const prox=proximoRef.current;if(a)a.volume=volumeRef.current;if(prox){prox.pause();prox.volume=0;}};
 const iniciarCrossfade=()=>{if(cruzandoRef.current||faixas.length<2)return;const a=audioRef.current;const prox=proximoRef.current;if(!a||!prox)return;cruzandoRef.current=true;const destino=destinoProxima();prox.src=faixas[destino].audioSrc;prox.playbackRate=velocidade;prox.volume=0;void prox.play().catch(()=>undefined);const inicio=Date.now();const passo=()=>{if(!cruzandoRef.current)return;const t=Math.min(1,(Date.now()-inicio)/5000);a.volume=Math.cos(t*Math.PI/2)*volumeRef.current;prox.volume=Math.sin(t*Math.PI/2)*volumeRef.current;if(t<1){requestAnimationFrame(passo);}else{a.pause();a.volume=volumeRef.current;prox.volume=volumeRef.current;cruzandoRef.current=false;audioRef.current=prox;proximoRef.current=a;aoTrocar(destino);}};requestAnimationFrame(passo);};
 const btn="flex h-11 w-11 items-center justify-center rounded-full border border-black/15 text-lg transition hover:bg-black/5";
 const ativo="bg-[#1d3a24] text-[#f3e9c8] border-transparent";
 return(<div className={telaCheia?'fixed inset-0 z-[70] overflow-y-auto overscroll-contain bg-[#14100a] lg:left-[224px] lg:top-[168px] lg:bg-black/20 lg:p-6':''} role={telaCheia?'dialog':undefined} aria-modal={telaCheia||undefined} aria-label={telaCheia?`Player em tela cheia: ${faixa.titulo}`:undefined}><div className={`flex flex-col overflow-hidden border border-black/10 bg-[#14100a] text-[#f7f0d8] shadow-lg ${telaCheia?'min-h-full w-full rounded-none lg:mx-auto lg:max-w-[1440px] lg:rounded-3xl':'rounded-3xl'}`}>
  <audio ref={audioRef} src={faixa.audioSrc} crossOrigin="anonymous" preload="none" loop={repetir}
   onPlay={e=>{if(e.currentTarget===audioRef.current){setTocando(true);aoTocar?.(true);}}} onPause={e=>{if(e.currentTarget===audioRef.current){setTocando(false);aoTocar?.(false);}}}
   onEnded={e=>{if(e.currentTarget===audioRef.current&&!repetir&&!cruzandoRef.current)proxima();}}
   onLoadedMetadata={e=>{if(Number.isFinite(e.currentTarget.duration))setDuracao(e.currentTarget.duration);e.currentTarget.playbackRate=velocidade;if(e.currentTarget===audioRef.current&&!cruzandoRef.current)e.currentTarget.volume=volumeRef.current;}}
   onTimeUpdate={e=>{if(e.currentTarget!==audioRef.current)return;const s=e.currentTarget.currentTime;if(Math.floor(s)!==Math.floor(posicao))setPosicao(s);aoProgresso?.(s);if(crossfade&&!repetir&&duracao>10&&s>=duracao-5)iniciarCrossfade();}} />
  <audio ref={proximoRef} crossOrigin="anonymous" preload="none" aria-hidden="true" loop={repetir}
   onPlay={e=>{if(e.currentTarget===audioRef.current){setTocando(true);aoTocar?.(true);}}} onPause={e=>{if(e.currentTarget===audioRef.current){setTocando(false);aoTocar?.(false);}}}
   onEnded={e=>{if(e.currentTarget===audioRef.current&&!repetir&&!cruzandoRef.current)proxima();}}
   onLoadedMetadata={e=>{if(e.currentTarget===audioRef.current&&Number.isFinite(e.currentTarget.duration))setDuracao(e.currentTarget.duration);e.currentTarget.playbackRate=velocidade;}}
   onTimeUpdate={e=>{if(e.currentTarget!==audioRef.current)return;const s=e.currentTarget.currentTime;if(Math.floor(s)!==Math.floor(posicao))setPosicao(s);aoProgresso?.(s);if(crossfade&&!repetir&&duracao>10&&s>=duracao-5)iniciarCrossfade();}} />
  <div className="relative shrink-0">
   {faixa.capa?<img src={faixa.capa} alt={faixa.capaAlt??''} className={telaCheia?'h-[34dvh] w-full object-cover lg:h-[38dvh]':'aspect-[21/9] w-full object-cover'} loading="lazy"/>:
   <div className={`flex w-full items-center justify-center ${telaCheia?'h-[34dvh] lg:h-[38dvh]':'aspect-[21/9]'} bg-gradient-to-br from-[#1d3a24] via-[#14100a] to-[#8a6d2f]`} aria-hidden="true"><span className="dalet-serif text-[84px] leading-none text-[#f3e9c8]">ד</span></div>}
   {aoVoltar?<button type="button" onClick={aoVoltar} aria-label={rotuloVoltar} className="absolute left-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-xl text-white">‹</button>:null}
   <button type="button" onClick={()=>setTelaCheia(!telaCheia)} aria-label={telaCheia?'Recolher player':'Tela cheia do player'} aria-pressed={telaCheia} className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-lg text-white">{telaCheia?'⤡':'⛶'}</button>
  </div>
  <div className="px-4 pb-4 pt-3 sm:px-5">
   <h3 className="dalet-serif truncate text-2xl font-semibold leading-tight">{faixa.titulo}</h3>
   <p className="truncate text-sm text-[#d8c99a]">{faixa.artista}</p>
   <div className="mt-3 flex items-center gap-3 text-sm tabular-nums"><span>{formatarTempo(posicao)}</span>
    <input type="range" min={0} max={Math.floor(duracao)||1} step={1} value={Math.floor(posicao)} onChange={e=>buscar(Number(e.target.value))} aria-label={`Posição de ${faixa.titulo}`} className="w-full accent-[#c9a84c]"/>
    <span>{formatarTempo(duracao)}</span></div>
   <div className="mt-2 flex items-center justify-center gap-2 sm:gap-3">
    <button type="button" aria-pressed={aleatorio} aria-label="Aleatório" onClick={()=>{const novo=!aleatorio;setAleatorio(novo);try{localStorage.setItem('dalet-player-aleatorio-v1',novo?'1':'0');}catch{/* sem armazenamento */}}} className={`${btn} ${aleatorio?ativo:''}`}>⇄</button>
    <button type="button" aria-label="Anterior" onClick={anterior} className={btn}>⏮</button>
    <button type="button" aria-label={tocando?'Pausar':'Tocar'} onClick={alternar} className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#c9a84c] text-2xl transition hover:bg-white/10">{tocando?'❚❚':'▶'}</button>
    <button type="button" aria-label="Próxima" onClick={proxima} className={btn}>⏭</button>
    <button type="button" aria-pressed={repetir} aria-label="Repetir" onClick={()=>{const novo=!repetir;setRepetir(novo);try{localStorage.setItem('dalet-player-repetir-v1',novo?'1':'0');}catch{/* sem armazenamento */}}} className={`${btn} ${repetir?ativo:''}`}>↻</button>
   </div>
   <div className="mt-3 flex items-center justify-center gap-3">
    <button type="button" aria-label={volume>0?'Silenciar':'Restaurar volume'} aria-pressed={volume===0} onClick={alternarMudo} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-base">{volume===0?'🔇':volume<0.5?'🔉':'🔊'}</button>
    <label className="flex w-full max-w-[220px] items-center gap-2 text-xs">Volume<input type="range" min={0} max={100} step={1} value={Math.round(volume*100)} onChange={e=>mudarVolume(Number(e.target.value)/100)} aria-label="Volume do player" className="w-full accent-[#c9a84c]"/><span className="w-10 tabular-nums">{Math.round(volume*100)}%</span></label>
    <button type="button" aria-label="Equalizador e efeitos" aria-expanded={efeitosAbertos} onClick={()=>setEfeitosAbertos(!efeitosAbertos)} className={`flex h-10 w-10 items-center justify-center rounded-full border border-white/25 ${efeitosAbertos?ativo:''}`}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h13M21 18h-1"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="19" cy="18" r="2"/></svg></button>
   </div>
   {efeitosAbertos?<div ref={efeitosRef} className="mt-3 scroll-mb-4 rounded-2xl border border-white/15 bg-white/5 px-4 py-3">
    <div className="mb-3 flex flex-wrap justify-center gap-2" role="group" aria-label="Predefinições do equalizador">{PREDEFINICOES_EQ.map(preset=>(<button key={preset.nome} type="button" aria-pressed={predefinicaoEq===preset.nome} onClick={()=>aplicarPredefinicaoEq(preset)} className={`rounded-full border border-white/25 px-3 py-1.5 text-xs font-semibold transition hover:bg-white/10 ${predefinicaoEq===preset.nome?ativo:''}`}>{preset.nome}</button>))}</div>
    <div className="grid grid-cols-3 gap-3 text-center text-xs">{(['Grave','Médio','Agudo'] as const).map((nome,i)=>(<label key={nome} className="flex flex-col gap-1">{nome}<input type="range" min={-12} max={12} step={1} value={eq[i]} onChange={e=>mudarEq(i,Number(e.target.value))} aria-label={`Equalizador ${nome}`} className="w-full accent-[#c9a84c]"/><span className="tabular-nums">{eq[i]>0?'+':''}{eq[i]} dB</span></label>))}</div>
    <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
     <button type="button" aria-pressed={surround>0} onClick={alternarSurround} className={`rounded-full border border-white/25 px-4 py-1.5 text-xs font-semibold ${surround?ativo:''}`}>Surround {['desligado','Room','Hall 1','Hall 2'][surround]}</button>
    </div>
    <p className="mt-3 text-center text-xs font-semibold">Ambiente</p>
    <div className="mt-1.5 flex flex-wrap justify-center gap-2" role="group" aria-label="Ambiente">{AMBIENTES.map((item,valor)=>(<button key={item.nome} type="button" aria-pressed={ambiente===valor} onClick={()=>mudarAmbiente(valor)} className={`rounded-full border border-white/25 px-3 py-1.5 text-xs font-semibold transition hover:bg-white/10 ${ambiente===valor?ativo:''}`}>{item.nome}</button>))}</div>
    <p className="mt-3 text-center text-xs font-semibold">Reforço de volume</p>
    <div className="mt-1.5 flex flex-wrap justify-center gap-2" role="group" aria-label="Reforço de volume">{REFORCOS_DB.map(db=>(<button key={db} type="button" aria-pressed={reforco===db} onClick={()=>mudarReforco(db)} className={`rounded-full border border-white/25 px-3 py-1.5 text-xs font-semibold transition hover:bg-white/10 ${reforco===db?ativo:''}`}>{db===0?'Desligado':`+${db} dB`}</button>))}</div>
    <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
     {velocidadeControlavel?<label className="flex items-center gap-2 text-xs">Velocidade <select value={velocidade} onChange={e=>{const v=Number(e.target.value);setVelocidade(v);if(audioRef.current)audioRef.current.playbackRate=v;}} className="rounded-lg border border-white/25 bg-transparent px-2 py-1 text-[#f7f0d8]"><option value={0.75}>0,75×</option><option value={1}>1×</option><option value={1.25}>1,25×</option><option value={1.5}>1,5×</option></select></label>:null}
    </div>
   </div>:null}
  </div></div></div>);
}
export function ListaFaixas({faixas,indice,aoEscolher}:{faixas:FaixaPlayer[];indice:number;aoEscolher:(i:number)=>void}){
 return(<ol className="divide-y divide-black/10 overflow-hidden rounded-2xl border border-black/10 bg-white/60">
 {faixas.map((f,i)=>(<li key={f.id}><button type="button" onClick={()=>aoEscolher(i)} aria-current={i===indice?'true':undefined} className={`flex w-full items-center gap-3 px-3 py-2 text-left transition hover:bg-black/5 ${i===indice?'bg-[#f3e9c8]/70':''}`}>
  <span className="w-6 shrink-0 text-center text-sm tabular-nums">{i===indice?'▶':i+1}</span>
  <span className="min-w-0 flex-1"><span className="block truncate text-[15px] font-semibold leading-snug">{f.titulo}</span><span className="block truncate text-xs leading-snug">{f.artista}</span></span>
  <span className="shrink-0 text-sm tabular-nums">{formatarTempo(f.duracaoSegundos)}</span></button></li>))}
 </ol>);}
