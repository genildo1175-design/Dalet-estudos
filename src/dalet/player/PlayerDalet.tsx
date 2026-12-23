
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
 const [duracao,setDuracao]=useState(faixa.duracaoSegundos); const [repetir,setRepetir]=useState(false);
 const [aleatorio,setAleatorio]=useState(false); const [surround,setSurround]=useState(false);
 const [velocidade,setVelocidade]=useState(1);
 const [expandido,setExpandido]=useState(()=>{try{return localStorage.getItem('dalet-player-expandido-v1')==='1';}catch{return false;}});
 const alternarExpandido=()=>{const novo=!expandido;setExpandido(novo);try{localStorage.setItem('dalet-player-expandido-v1',novo?'1':'0');}catch{/* aparelho sem armazenamento */}};
 useEffect(()=>{if(!expandido)return;const tecla=(e:KeyboardEvent)=>{if(e.key==='Escape')alternarExpandido();};window.addEventListener('keydown',tecla);return()=>window.removeEventListener('keydown',tecla);});
 const ctxRef=useRef<AudioContext|null>(null); const nosRef=useRef<{seco:GainNode;molhado:GainNode}|null>(null);
 useEffect(()=>{setPosicao(posicaoInicial);setDuracao(faixa.duracaoSegundos);},[faixa.id,faixa.duracaoSegundos]);
 const tocar=(i:number)=>{aoTrocar(i);requestAnimationFrame(()=>{const a=audioRef.current;if(a){a.currentTime=0;void a.play().catch(()=>undefined);}});};
 const anterior=()=>{const a=audioRef.current;if(a&&a.currentTime>3){a.currentTime=0;setPosicao(0);return;}tocar((indice-1+faixas.length)%faixas.length);};
 const proxima=()=>{if(aleatorio&&faixas.length>1){let n=indice;while(n===indice)n=Math.floor(Math.random()*faixas.length);tocar(n);}else tocar((indice+1)%faixas.length);};
 const alternar=()=>{const a=audioRef.current;if(!a)return;if(a.paused){if(a.currentTime<1&&posicao>5)a.currentTime=posicao;void a.play().catch(()=>undefined);}else a.pause();};
 const buscar=(s:number)=>{setPosicao(s);if(audioRef.current)audioRef.current.currentTime=s;};
 const alternarSurround=()=>{const a=audioRef.current;if(!a)return;const novo=!surround;setSurround(novo);
  try{ if(!ctxRef.current){const Ctx=window.AudioContext||(window as unknown as {webkitAudioContext:typeof AudioContext}).webkitAudioContext;const ctx=new Ctx();const fonte=ctx.createMediaElementSource(a);const seco=ctx.createGain();const molhado=ctx.createGain();const atraso=ctx.createDelay(0.05);atraso.delayTime.value=0.012;const filtro=ctx.createBiquadFilter();filtro.type='highpass';filtro.frequency.value=300;fonte.connect(seco).connect(ctx.destination);fonte.connect(atraso).connect(filtro).connect(molhado).connect(ctx.destination);seco.gain.value=1;molhado.gain.value=0;ctxRef.current=ctx;nosRef.current={seco,molhado};}
  void ctxRef.current.resume(); if(nosRef.current){nosRef.current.seco.gain.value=novo?0.85:1;nosRef.current.molhado.gain.value=novo?0.35:0;} }catch{setSurround(false);} };
 const btn="flex h-11 w-11 items-center justify-center rounded-full border border-black/15 text-lg transition hover:bg-black/5";
 const ativo="bg-[#1d3a24] text-[#f3e9c8] border-transparent";
 return(<div className={expandido?"fixed inset-3 z-50 mx-auto flex max-w-[1440px] flex-col overflow-y-auto overflow-x-hidden rounded-3xl border border-black/10 bg-[#14100a] text-[#f7f0d8] shadow-lg md:inset-6":"overflow-hidden rounded-3xl border border-black/10 bg-[#14100a] text-[#f7f0d8] shadow-lg"}>
  <audio ref={audioRef} src={faixa.audioSrc} preload="metadata" loop={repetir}
   onPlay={()=>{setTocando(true);aoTocar?.(true);}} onPause={()=>{setTocando(false);aoTocar?.(false);}}
   onEnded={()=>{if(!repetir)proxima();}}
   onLoadedMetadata={e=>{if(Number.isFinite(e.currentTarget.duration))setDuracao(e.currentTarget.duration);e.currentTarget.playbackRate=velocidade;}}
   onTimeUpdate={e=>{setPosicao(e.currentTarget.currentTime);aoProgresso?.(e.currentTarget.currentTime);}} />
  <div className="relative">
   {faixa.capa?<img src={faixa.capa} alt={faixa.capaAlt??''} className={expandido?"max-h-[62vh] w-full flex-1 object-cover":"aspect-[16/10] w-full object-cover"} loading="lazy"/>:
   <div className={`flex w-full items-center justify-center ${expandido?"min-h-[50vh] flex-1":"aspect-[16/10]"} bg-gradient-to-br from-[#1d3a24] via-[#14100a] to-[#8a6d2f]`} aria-hidden="true"><span className="dalet-serif text-[120px] leading-none text-[#f3e9c8]">ד</span></div>}
   {aoVoltar?<button type="button" onClick={aoVoltar} aria-label={rotuloVoltar} className="absolute left-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-xl text-white">‹</button>:null}
   <button type="button" onClick={alternarExpandido} aria-expanded={expandido} aria-label={expandido?'Recolher player':'Expandir tela do player'} className={`absolute right-3 top-3 ${expandido?"flex":"hidden md:flex"} h-10 items-center justify-center gap-1 rounded-full bg-black/55 px-3 text-sm font-semibold text-white`}>{expandido?'⤡ Recolher':'⛶ Expandir'}</button>
  </div>
  <div className="px-4 pb-4 pt-3 sm:px-5">
   <h3 className="dalet-serif truncate text-2xl font-semibold leading-tight">{faixa.titulo}</h3>
   <p className="truncate text-sm text-[#d8c99a]">{faixa.artista}</p>
   <div className="mt-3 flex items-center gap-3 text-sm tabular-nums"><span>{formatarTempo(posicao)}</span>
    <input type="range" min={0} max={Math.floor(duracao)||1} step={1} value={Math.floor(posicao)} onChange={e=>buscar(Number(e.target.value))} aria-label={`Posição de ${faixa.titulo}`} className="w-full accent-[#c9a84c]"/>
    <span>{formatarTempo(duracao)}</span></div>
   <div className="mt-2 flex items-center justify-center gap-2 sm:gap-3">
    <button type="button" aria-pressed={aleatorio} aria-label="Aleatório" onClick={()=>setAleatorio(!aleatorio)} className={`${btn} ${aleatorio?ativo:''}`}>⇄</button>
    <button type="button" aria-label="Anterior" onClick={anterior} className={btn}>⏮</button>
    <button type="button" aria-label={tocando?'Pausar':'Tocar'} onClick={alternar} className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#c9a84c] text-2xl transition hover:bg-white/10">{tocando?'❚❚':'▶'}</button>
    <button type="button" aria-label="Próxima" onClick={proxima} className={btn}>⏭</button>
    <button type="button" aria-pressed={repetir} aria-label="Repetir" onClick={()=>setRepetir(!repetir)} className={`${btn} ${repetir?ativo:''}`}>↻</button>
   </div>
   <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
    <button type="button" aria-pressed={surround} onClick={alternarSurround} className={`rounded-full border border-white/25 px-4 py-1.5 text-xs font-semibold ${surround?ativo:''}`}>Surround {surround?'ligado':'desligado'}</button>
    {velocidadeControlavel?<label className="flex items-center gap-2 text-xs">Velocidade <select value={velocidade} onChange={e=>{const v=Number(e.target.value);setVelocidade(v);if(audioRef.current)audioRef.current.playbackRate=v;}} className="rounded-lg border border-white/25 bg-transparent px-2 py-1 text-[#f7f0d8]"><option value={0.75}>0,75×</option><option value={1}>1×</option><option value={1.25}>1,25×</option><option value={1.5}>1,5×</option></select></label>:null}
   </div>
  </div></div>);
}
export function ListaFaixas({faixas,indice,aoEscolher}:{faixas:FaixaPlayer[];indice:number;aoEscolher:(i:number)=>void}){
 return(<ol className="divide-y divide-black/10 overflow-hidden rounded-2xl border border-black/10 bg-white/60">
 {faixas.map((f,i)=>(<li key={f.id}><button type="button" onClick={()=>aoEscolher(i)} aria-current={i===indice?'true':undefined} className={`flex w-full items-center gap-3 px-3 py-2 text-left transition hover:bg-black/5 ${i===indice?'bg-[#f3e9c8]/70':''}`}>
  <span className="w-6 shrink-0 text-center text-sm tabular-nums">{i===indice?'▶':i+1}</span>
  <span className="min-w-0 flex-1"><span className="block truncate text-[15px] font-semibold leading-snug">{f.titulo}</span><span className="block truncate text-xs leading-snug">{f.artista}</span></span>
  <span className="shrink-0 text-sm tabular-nums">{formatarTempo(f.duracaoSegundos)}</span></button></li>))}
 </ol>);}
