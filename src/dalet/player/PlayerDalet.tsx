
import { useEffect, useRef, useState } from 'react';

/** Player Dalet modular (23 dez 2026, modelo XPlayer pedido por
 * Genildo): capa grande, título/artista, progresso com tempos,
 * anterior/tocar-pausar/próxima, repetir, aleatório e surround
 * leve por Web Audio. Fora do core; rádio e podcast usam o mesmo. */
export type FaixaPlayer = { id:string; titulo:string; artista:string; audioSrc:string; duracaoSegundos:number; capa?:string; capaAlt?:string };
export function formatarTempo(s:number){const t=Math.max(0,Math.floor(s));return `${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`;}

export function PlayerDalet({faixas,indice,aoTrocar,aoVoltar,rotuloVoltar='Voltar',aoTocar,velocidadeControlavel=false,posicaoInicial=0,aoProgresso}:{faixas:FaixaPlayer[];indice:number;aoTrocar:(i:number)=>void;aoVoltar?:()=>void;rotuloVoltar?:string;aoTocar?:(tocando:boolean)=>void;velocidadeControlavel?:boolean;posicaoInicial?:number;aoProgresso?:(s:number)=>void}){
 const faixa=faixas[indice]; const audioRef=useRef<HTMLAudioElement|null>(null);
 const [tocando,setTocando]=useState(false); const [posicao,setPosicao]=useState(0);
 const [duracao,setDuracao]=useState(faixa.duracaoSegundos); const [repetir,setRepetir]=useState(()=>{try{return localStorage.getItem('dalet-player-repetir-v1')==='1';}catch{return false;}});
 const [aleatorio,setAleatorio]=useState(()=>{try{return localStorage.getItem('dalet-player-aleatorio-v1')==='1';}catch{return false;}}); const [surround,setSurround]=useState(()=>{try{return Number(localStorage.getItem('dalet-player-surround-v1')??0);}catch{return 0;}}); const [crossfade,setCrossfade]=useState(()=>{try{return localStorage.getItem('dalet-player-crossfade-v1')==='1';}catch{return false;}}); const [eq,setEq]=useState<[number,number,number]>(()=>{try{const v=JSON.parse(localStorage.getItem('dalet-player-eq-v1')??'[0,0,0]');return [v[0]??0,v[1]??0,v[2]??0];}catch{return [0,0,0];}}); const cruzandoRef=useRef(false); const proximoRef=useRef<HTMLAudioElement|null>(null);
 const [velocidade,setVelocidade]=useState(1);
 const [modoTela,setModoTela]=useState<0|1|2>(()=>{try{const v=Number(localStorage.getItem('dalet-player-tela-v1')??(localStorage.getItem('dalet-player-expandido-v1')==='1'?1:0));return v===1||v===2?v:0;}catch{return 0;}});
 const expandido=modoTela>0;
 const alternarExpandido=()=>{const novo=((modoTela+1)%3) as 0|1|2;setModoTela(novo);try{localStorage.setItem('dalet-player-tela-v1',String(novo));localStorage.setItem('dalet-player-expandido-v1',novo?'1':'0');}catch{/* aparelho sem armazenamento */}};
 useEffect(()=>{if(modoTela!==2)return;const tecla=(e:KeyboardEvent)=>{if(e.key==='Escape')setModoTela(1);};window.addEventListener('keydown',tecla);return()=>window.removeEventListener('keydown',tecla);},[modoTela]);
 const ctxRef=useRef<AudioContext|null>(null); const nosRef=useRef<{seco:GainNode;molhado:GainNode;atraso:DelayNode;grave:BiquadFilterNode;medio:BiquadFilterNode;agudo:BiquadFilterNode}|null>(null);
 useEffect(()=>{setPosicao(posicaoInicial);setDuracao(faixa.duracaoSegundos);},[faixa.id,faixa.duracaoSegundos]);
 const tocar=(i:number)=>{cancelarCrossfade();aoTrocar(i);requestAnimationFrame(()=>{const a=audioRef.current;if(a){if(!a.src.endsWith(faixas[i].audioSrc))a.src=faixas[i].audioSrc;a.currentTime=0;a.volume=1;void a.play().catch(()=>undefined);}});};
 const anterior=()=>{const a=audioRef.current;if(a&&a.currentTime>3){a.currentTime=0;setPosicao(0);return;}tocar((indice-1+faixas.length)%faixas.length);};
 const destinoProxima=()=>{if(aleatorio&&faixas.length>1){let n=indice;while(n===indice)n=Math.floor(Math.random()*faixas.length);return n;}return (indice+1)%faixas.length;}; const proxima=()=>tocar(destinoProxima());
 const alternar=()=>{const a=audioRef.current;if(!a)return;if(a.paused){if(a.currentTime<1&&posicao>5)a.currentTime=posicao;void a.play().catch(()=>undefined);}else {cancelarCrossfade();a.pause();}};
 const buscar=(s:number)=>{cancelarCrossfade();setPosicao(s);if(audioRef.current)audioRef.current.currentTime=s;};
 const garantirAudio=()=>{const a=audioRef.current;if(!a)return false;try{if(!ctxRef.current){const Ctx=window.AudioContext||(window as unknown as {webkitAudioContext:typeof AudioContext}).webkitAudioContext;const ctx=new Ctx();const fonte=ctx.createMediaElementSource(a);const fonte2=proximoRef.current?ctx.createMediaElementSource(proximoRef.current):null;const grave=ctx.createBiquadFilter();grave.type='lowshelf';grave.frequency.value=200;grave.gain.value=eq[0];const medio=ctx.createBiquadFilter();medio.type='peaking';medio.frequency.value=1000;medio.Q.value=0.8;medio.gain.value=eq[1];const agudo=ctx.createBiquadFilter();agudo.type='highshelf';agudo.frequency.value=4000;agudo.gain.value=eq[2];const seco=ctx.createGain();const molhado=ctx.createGain();molhado.gain.value=0;const atraso=ctx.createDelay(0.2);atraso.delayTime.value=0.012;const filtro=ctx.createBiquadFilter();filtro.type='highpass';filtro.frequency.value=300;fonte.connect(grave);fonte2?.connect(grave);grave.connect(medio).connect(agudo);agudo.connect(seco).connect(ctx.destination);agudo.connect(atraso).connect(filtro).connect(molhado).connect(ctx.destination);ctxRef.current=ctx;nosRef.current={seco,molhado,atraso,grave,medio,agudo};}void ctxRef.current.resume();return true;}catch{return false;}};
 const aplicarSurround=(nivel:number)=>{if(!garantirAudio()||!nosRef.current)return;const conf=[{seco:1,molhado:0,atraso:0.012},{seco:0.9,molhado:0.22,atraso:0.012},{seco:0.85,molhado:0.38,atraso:0.028},{seco:0.8,molhado:0.55,atraso:0.045}][nivel];nosRef.current.seco.gain.value=conf.seco;nosRef.current.molhado.gain.value=conf.molhado;nosRef.current.atraso.delayTime.value=conf.atraso;};
 const alternarSurround=()=>{const novo=(surround+1)%4;setSurround(novo);try{localStorage.setItem('dalet-player-surround-v1',String(novo));}catch{/* sem armazenamento */}aplicarSurround(novo);};
 const mudarEq=(i:number,v:number)=>{const novo=[...eq] as [number,number,number];novo[i]=v;setEq(novo);try{localStorage.setItem('dalet-player-eq-v1',JSON.stringify(novo));}catch{/* sem armazenamento */}if(garantirAudio()&&nosRef.current){[nosRef.current.grave,nosRef.current.medio,nosRef.current.agudo][i].gain.value=v;}};
 const cancelarCrossfade=()=>{if(!cruzandoRef.current)return;cruzandoRef.current=false;const a=audioRef.current;const prox=proximoRef.current;if(a)a.volume=1;if(prox){prox.pause();prox.volume=0;}};
 const iniciarCrossfade=()=>{if(cruzandoRef.current||faixas.length<2)return;const a=audioRef.current;const prox=proximoRef.current;if(!a||!prox)return;cruzandoRef.current=true;const destino=destinoProxima();prox.src=faixas[destino].audioSrc;prox.playbackRate=velocidade;prox.volume=0;void prox.play().catch(()=>undefined);const inicio=Date.now();const passo=()=>{if(!cruzandoRef.current)return;const t=Math.min(1,(Date.now()-inicio)/5000);a.volume=Math.cos(t*Math.PI/2);prox.volume=Math.sin(t*Math.PI/2);if(t<1){requestAnimationFrame(passo);}else{a.pause();a.volume=1;prox.volume=1;cruzandoRef.current=false;audioRef.current=prox;proximoRef.current=a;aoTrocar(destino);}};requestAnimationFrame(passo);};
 const btn="flex h-11 w-11 items-center justify-center rounded-full border border-black/15 text-lg transition hover:bg-black/5";
 const ativo="bg-[#1d3a24] text-[#f3e9c8] border-transparent";
 return(<div className={modoTela===2?"fixed inset-0 z-50 flex flex-col overflow-y-auto overflow-x-hidden bg-[#14100a] text-[#f7f0d8]":modoTela===1?"w-full overflow-hidden rounded-3xl border border-black/10 bg-[#14100a] text-[#f7f0d8] shadow-lg":"overflow-hidden rounded-3xl border border-black/10 bg-[#14100a] text-[#f7f0d8] shadow-lg"}>
  <audio ref={audioRef} src={faixa.audioSrc} preload="metadata" loop={repetir}
   onPlay={e=>{if(e.currentTarget===audioRef.current){setTocando(true);aoTocar?.(true);}}} onPause={e=>{if(e.currentTarget===audioRef.current){setTocando(false);aoTocar?.(false);}}}
   onEnded={e=>{if(e.currentTarget===audioRef.current&&!repetir&&!cruzandoRef.current)proxima();}}
   onLoadedMetadata={e=>{if(Number.isFinite(e.currentTarget.duration))setDuracao(e.currentTarget.duration);e.currentTarget.playbackRate=velocidade;}}
   onTimeUpdate={e=>{if(e.currentTarget!==audioRef.current)return;const s=e.currentTarget.currentTime;if(Math.floor(s)!==Math.floor(posicao))setPosicao(s);aoProgresso?.(s);if(crossfade&&!repetir&&duracao>10&&s>=duracao-5)iniciarCrossfade();}} />
  <audio ref={proximoRef} preload="none" aria-hidden="true" loop={repetir}
   onPlay={e=>{if(e.currentTarget===audioRef.current){setTocando(true);aoTocar?.(true);}}} onPause={e=>{if(e.currentTarget===audioRef.current){setTocando(false);aoTocar?.(false);}}}
   onEnded={e=>{if(e.currentTarget===audioRef.current&&!repetir&&!cruzandoRef.current)proxima();}}
   onLoadedMetadata={e=>{if(e.currentTarget===audioRef.current&&Number.isFinite(e.currentTarget.duration))setDuracao(e.currentTarget.duration);e.currentTarget.playbackRate=velocidade;}}
   onTimeUpdate={e=>{if(e.currentTarget!==audioRef.current)return;const s=e.currentTarget.currentTime;if(Math.floor(s)!==Math.floor(posicao))setPosicao(s);aoProgresso?.(s);if(crossfade&&!repetir&&duracao>10&&s>=duracao-5)iniciarCrossfade();}} />
  <div className="relative">
   {faixa.capa?<img src={faixa.capa} alt={faixa.capaAlt??''} className={modoTela===2?"max-h-[62vh] w-full flex-1 object-cover":modoTela===1?"aspect-[21/9] w-full object-cover":"aspect-[16/10] w-full object-cover"} loading="lazy"/>:
   <div className={`flex w-full items-center justify-center ${modoTela===2?"min-h-[50vh] flex-1":modoTela===1?"aspect-[21/9]":"aspect-[16/10]"} bg-gradient-to-br from-[#1d3a24] via-[#14100a] to-[#8a6d2f]`} aria-hidden="true"><span className="dalet-serif text-[120px] leading-none text-[#f3e9c8]">ד</span></div>}
   {aoVoltar?<button type="button" onClick={aoVoltar} aria-label={rotuloVoltar} className="absolute left-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-xl text-white">‹</button>:null}
   <button type="button" onClick={alternarExpandido} aria-expanded={expandido} aria-label={modoTela===0?'Expandir tela do player':modoTela===1?'Tela inteira':'Recolher player'} title={modoTela===0?'Banner':modoTela===1?'Tela inteira':'Compacto'} className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-lg text-white">{modoTela===2?'⤡':'⛶'}</button>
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
   <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
    <button type="button" aria-pressed={surround>0} onClick={alternarSurround} className={`rounded-full border border-white/25 px-4 py-1.5 text-xs font-semibold ${surround?ativo:''}`}>Surround {['desligado','Room','Hall 1','Hall 2'][surround]}</button>
    <button type="button" aria-pressed={crossfade} onClick={()=>{const novo=!crossfade;setCrossfade(novo);try{localStorage.setItem('dalet-player-crossfade-v1',novo?'1':'0');}catch{/* sem armazenamento */}}} className={`rounded-full border border-white/25 px-4 py-1.5 text-xs font-semibold ${crossfade?ativo:''}`}>Fade {crossfade?'ligado':'desligado'}</button>
    {velocidadeControlavel?<label className="flex items-center gap-2 text-xs">Velocidade <select value={velocidade} onChange={e=>{const v=Number(e.target.value);setVelocidade(v);if(audioRef.current)audioRef.current.playbackRate=v;}} className="rounded-lg border border-white/25 bg-transparent px-2 py-1 text-[#f7f0d8]"><option value={0.75}>0,75×</option><option value={1}>1×</option><option value={1.25}>1,25×</option><option value={1.5}>1,5×</option></select></label>:null}
   </div>
   <div className="mt-3 grid grid-cols-3 gap-3 text-center text-xs">{(['Grave','Médio','Agudo'] as const).map((nome,i)=>(<label key={nome} className="flex flex-col gap-1">{nome}<input type="range" min={-12} max={12} step={1} value={eq[i]} onChange={e=>mudarEq(i,Number(e.target.value))} aria-label={`Equalizador ${nome}`} className="w-full accent-[#c9a84c]"/><span className="tabular-nums">{eq[i]>0?'+':''}{eq[i]} dB</span></label>))}</div>
  </div></div>);
}
export function ListaFaixas({faixas,indice,aoEscolher}:{faixas:FaixaPlayer[];indice:number;aoEscolher:(i:number)=>void}){
 return(<ol className="divide-y divide-black/10 overflow-hidden rounded-2xl border border-black/10 bg-white/60">
 {faixas.map((f,i)=>(<li key={f.id}><button type="button" onClick={()=>aoEscolher(i)} aria-current={i===indice?'true':undefined} className={`flex w-full items-center gap-3 px-3 py-2 text-left transition hover:bg-black/5 ${i===indice?'bg-[#f3e9c8]/70':''}`}>
  <span className="w-6 shrink-0 text-center text-sm tabular-nums">{i===indice?'▶':i+1}</span>
  <span className="min-w-0 flex-1"><span className="block truncate text-[15px] font-semibold leading-snug">{f.titulo}</span><span className="block truncate text-xs leading-snug">{f.artista}</span></span>
  <span className="shrink-0 text-sm tabular-nums">{formatarTempo(f.duracaoSegundos)}</span></button></li>))}
 </ol>);}
