import { useCallback, useEffect, useRef, useState } from 'react';
import { usePersistedState } from '../core/usePersistedState';

/**
 * Aulas profissionais com professor animado (hebraico e grego bíblico).
 * Dezesseis aulas (Hebraico 1-8 e Grego 1-8); os dados ficam no servidor e só baixam
 * ao abrir os cursos. Só o índice ☰ escolhe a aula (agrupado por idioma,
 * com busca; rola só dentro do painel) — sem balões de aulas no topo, para
 * a tela não poluir conforme o curso cresce. Ao voltar da tela inteira ou
 * da tela diminuída à direita, a página retorna sobre a animação/aula, não
 * para o cabeçalho. Tela fixa sem rolagem da página
 * (a barra de controles rola para os lados no celular, para nenhum símbolo ficar cortado), tela inteira, diminuir
 * encaixando do lado direito e anotações próprias do curso, guardadas
 * neste aparelho por aula. A voz de cada cena é gerada por IA e só baixa ao tocar a cena.
 */

interface Cena { g: string; gaze: string; h: string; b: string; s: string; audio: string }
interface AulaProf {
  lang: string; num: string; title: string; objective: string;
  quiz: { q: string; o: string[]; a: number; why: string };
  scenes: Cena[];
}

const CSS = `
.dalet-prof{font-family:Inter,Arial,sans-serif;background:#101a0d;color:#f4ecd7;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:6px;padding:6px;height:min(72dvh,740px);min-height:470px;border-radius:14px;overflow:hidden;scroll-margin-top:6rem}
.dalet-prof:fullscreen{height:100dvh;min-height:0;border-radius:0}
.dalet-prof.docked{position:fixed;top:0;right:0;bottom:0;width:min(560px,96vw);height:100dvh;min-height:0;z-index:90;border-radius:14px 0 0 14px}
.dalet-prof .topbar{display:flex;gap:6px;align-items:center}
.dalet-prof .indexbtn{flex:none;border:1px solid #e7c65a88;background:#2a3d1e;color:#f4ecd7;border-radius:10px;padding:6px 12px;cursor:pointer;font-size:16px;line-height:1.1;display:flex;align-items:center;gap:7px}
.dalet-prof .indexbtn small{font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:#e7c65a}
.dalet-prof .indexbtn.on{background:#e9dfc4;color:#1d2b16}
.dalet-prof .indexbtn.on small{color:#7a5c14}
.dalet-prof .index{width:min(340px,44%);flex:none;background:#f7f1de;color:#26301d;border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px;min-height:0}
.dalet-prof .index h4{margin:0;font-family:Georgia,serif;font-size:17px}
.dalet-prof .index .busca{border:1px solid #33461f55;border-radius:10px;padding:8px 10px;font-size:14px;background:#fffdf6;color:#26301d;width:100%;box-sizing:border-box}
.dalet-prof .index .lista{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:4px;padding-right:2px}
.dalet-prof .index .grupo{margin:8px 0 2px;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#5d6b45}
.dalet-prof .index .item{border:1px solid #33461f33;background:#fffdf6;color:#26301d;border-radius:10px;padding:8px 10px;text-align:left;cursor:pointer}
.dalet-prof .index .item small{display:block;color:#7a5c14;letter-spacing:.08em;text-transform:uppercase;font-size:10px}
.dalet-prof .index .item strong{display:block;font-family:Georgia,serif;font-size:15px;line-height:1.2}
.dalet-prof .index .item span{display:block;font-size:12px;line-height:1.35;color:#4c5a3c;margin-top:2px}
.dalet-prof .index .item.active{background:#22391f;color:#f4ecd7;border-color:#22391f}
.dalet-prof .index .item.active small{color:#e7c65a}
.dalet-prof .index .item.active span{color:#d8cfae}
.dalet-prof .index .vazio{font-size:14px;color:#4c5a3c;margin:8px 0}
.dalet-prof .body{display:flex;gap:6px;min-height:0;position:relative}
.dalet-prof .notes{width:min(320px,42%);flex:none;background:#f7f1de;color:#26301d;border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px;min-height:0}
.dalet-prof .notes h4{margin:0;font-family:Georgia,serif;font-size:17px}
.dalet-prof .notes textarea{flex:1;min-height:0;resize:none;border:1px solid #33461f55;border-radius:10px;padding:10px;font:15px/1.5 Georgia,serif;background:#fffdf6;color:#26301d}
.dalet-prof .stage{position:relative;flex:1;border-radius:16px;overflow:hidden;background:linear-gradient(180deg,#ded2b4 0 76%,#7b5a36 76%);min-height:0;min-width:0}
.dalet-prof .board{position:absolute;left:2%;top:3%;width:63%;bottom:27%;background:#22391f;border:6px solid #5d4125;border-radius:10px;padding:clamp(10px,2vw,22px);color:#fff8df;overflow:hidden}
.dalet-prof .kicker{font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:#e7c65a}
.dalet-prof .board h2{font-family:Georgia,serif;font-weight:500;font-size:clamp(20px,2.8vw,36px);line-height:1.08;margin:6px 0}
.dalet-prof .board p{font-family:Georgia,serif;font-size:clamp(14px,1.6vw,20px);line-height:1.35;margin:6px 0}
.dalet-prof .big{font-size:clamp(36px,5vw,68px);line-height:1.1;text-align:center}
.dalet-prof .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:8px 0}
.dalet-prof .cell{border:1px solid #fff8df66;border-radius:10px;padding:8px;text-align:center}
.dalet-prof .cell b{display:block;font-size:clamp(18px,2.8vw,34px);font-weight:500}
.dalet-prof .cell span{font-size:12px;color:#e9dfc4}
.dalet-prof .hl{color:#e7c65a}.dalet-prof .rule{height:1px;background:#fff8df55;margin:10px 0}
.dalet-prof .prof{position:absolute;right:0;bottom:23%;height:74%;aspect-ratio:460/560}
.dalet-prof .prof svg{display:block;width:100%;height:100%}
.dalet-prof .head{transform-origin:230px 205px;transition:transform .8s}
.dalet-prof [data-gaze=board] .head{transform:rotate(-4deg) translateX(-3px)}
.dalet-prof [data-gaze=student] .head{transform:rotate(1.5deg)}
.dalet-prof .eyes{transition:transform .8s}.dalet-prof [data-gaze=board] .eyes{transform:translateX(-3px)}
.dalet-prof .lid{transform-origin:center;animation:daletBlink 5.6s infinite}
@keyframes daletBlink{0%,93%,100%{transform:scaleY(0)}96%{transform:scaleY(1)}}
.dalet-prof .armR{transform-origin:312px 300px;transition:transform .9s}
.dalet-prof .armL{transform-origin:148px 300px;transition:transform .9s}
.dalet-prof [data-gesture=point] .armR{transform:rotate(-20deg)}
.dalet-prof [data-gesture=write] .armR{transform:rotate(-7deg)}
.dalet-prof [data-gesture=open] .armR{transform:rotate(-11deg)}
.dalet-prof [data-gesture=open] .armL{transform:rotate(11deg)}
.dalet-prof [data-gesture=count] .armL{transform:rotate(14deg)}
.dalet-prof .mouth{transform-origin:230px 196px;transform:scaleY(var(--boca,.22))}
.dalet-prof .jaw{transform:translateY(calc(var(--boca,.22)*3px))}
.dalet-prof .caption{position:absolute;left:2%;right:2%;bottom:8px;height:23%;background:#101a0df2;border:1px solid #e7c65a55;border-radius:12px;padding:9px 12px;font-size:clamp(13px,1.5vw,17px);line-height:1.32;overflow-y:auto}
.dalet-prof .caption b{color:#e7c65a}
.dalet-prof .controls{display:flex;gap:5px;align-items:center;flex-wrap:nowrap;min-width:0;max-width:100%;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y;overscroll-behavior-x:contain;scrollbar-width:thin;padding:2px 2px 5px}
.dalet-prof .controls::-webkit-scrollbar{height:4px}
.dalet-prof .controls::-webkit-scrollbar-thumb{background:#e7c65a66;border-radius:99px}
.dalet-prof .btn{flex:none;width:40px;height:40px;border:0;border-radius:50%;background:#e9dfc4;color:#1d2b16;font-size:16px;line-height:1;cursor:pointer;display:grid;place-items:center;touch-action:pan-x pan-y}
.dalet-prof .btn.primary{background:#c9a227;width:46px;height:46px;font-size:18px}
.dalet-prof .btn.on{background:#7a9a4d;color:#fff}
.dalet-prof .progress{height:6px;background:#ffffff22;border-radius:99px;overflow:hidden;flex:1 0 64px;min-width:64px}
.dalet-prof .progress i{display:block;height:100%;background:#c9a227;transition:width .4s}
.dalet-prof .meta{flex:none;font-size:12px;color:#d8cfae;white-space:nowrap}
.dalet-prof .quiz button{display:block;width:100%;text-align:left;margin:6px 0;padding:8px;border-radius:9px;border:0;cursor:pointer}
.dalet-prof .correct{background:#dce8c9}.dalet-prof .wrong{background:#f0d2c9}
@media(max-width:700px){.dalet-prof{height:min(76dvh,680px);min-height:440px}.dalet-prof .board{width:66%}.dalet-prof .prof{height:60%;bottom:24%}.dalet-prof .grid{gap:5px}.dalet-prof .cell{padding:6px}.dalet-prof .notes{position:absolute;left:6px;right:6px;bottom:6px;width:auto;height:56%;z-index:5}.dalet-prof .index{position:absolute;left:6px;right:6px;top:6px;bottom:6px;width:auto;z-index:6;box-shadow:0 10px 30px #0008}.dalet-prof .btn{width:36px;height:36px}}
@media(prefers-reduced-motion:reduce){.dalet-prof *{animation:none!important;transition:none!important}}
`;

function Professor() {
  // Professor sentado à mesa de professor: cadeira atrás, mesa com
  // livros e papel na frente escondendo as pernas, antebraços
  // apoiados no tampo. A boca abre pelo nível real da voz (variável
  // --boca, alimentada pelo áudio da cena), não por animação solta.
  return (
    <svg viewBox="0 0 460 560" role="img" aria-label="Professor sentado à mesa de professor">
      <defs><linearGradient id="daletSuit" x1="0" x2="1"><stop offset="0" stopColor="#26351f" /><stop offset=".55" stopColor="#35492a" /><stop offset="1" stopColor="#1f2d19" /></linearGradient>
      <linearGradient id="daletDesk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a6538" /><stop offset="1" stopColor="#5d4125" /></linearGradient></defs>
      <rect x="128" y="196" width="204" height="252" rx="34" fill="#4a3520" />
      <rect x="142" y="210" width="176" height="224" rx="26" fill="#5d4125" />
      <g className="torso">
        <path d="M150 300 Q168 262 230 258 Q292 262 310 300 L326 452 Q230 468 134 452Z" fill="url(#daletSuit)" />
        <path d="M196 262 L230 348 L264 262 L248 254 L230 286 L212 254Z" fill="#f2ead2" />
        <path d="M221 286 h18 l-4 96-5 18-5-18z" fill="#8c6d1f" />
        <path d="M150 300 L196 262 L230 348 L208 458 L134 452Z" fill="#2d4024" /><path d="M310 300 L264 262 L230 348 L252 458 L326 452Z" fill="#22311b" />
        <circle cx="230" cy="416" r="5" fill="#c9a227" />
        <rect x="268" y="358" width="34" height="8" rx="3" fill="#e9dfc4" opacity=".85" />
      </g>
      <g className="desk">
        <polygon points="36,452 424,452 452,488 8,488" fill="url(#daletDesk)" />
        <rect x="26" y="488" width="408" height="66" fill="#4a3520" />
        <rect x="48" y="500" width="150" height="42" rx="6" fill="none" stroke="#8a6538" strokeWidth="3" />
        <rect x="262" y="500" width="150" height="42" rx="6" fill="none" stroke="#8a6538" strokeWidth="3" />
        <circle cx="123" cy="521" r="5" fill="#c9a227" /><circle cx="337" cy="521" r="5" fill="#c9a227" />
        <g><rect x="52" y="428" width="74" height="16" rx="3" fill="#22391f" transform="rotate(-3 89 436)" /><rect x="58" y="414" width="66" height="15" rx="3" fill="#8c6d1f" transform="rotate(2 91 421)" /><rect x="64" y="401" width="56" height="14" rx="3" fill="#6e2f27" transform="rotate(-2 92 408)" /></g>
        <g transform="rotate(-4 330 446)"><rect x="292" y="428" width="76" height="30" rx="3" fill="#f7f1de" /><path d="M300 438h60M300 446h48" stroke="#b9a97e" strokeWidth="3" strokeLinecap="round" /></g>
        <path d="M376 452 l26-16 5 7-24 15z" fill="#c9a227" />
      </g>
      <g className="armL"><path d="M152 302 Q112 344 104 396" fill="none" stroke="#26351f" strokeWidth="36" strokeLinecap="round" /><path d="M104 396 Q126 432 176 444" fill="none" stroke="#2d4024" strokeWidth="30" strokeLinecap="round" /><path d="M162 432 l16 8-5 12-17-7z" fill="#f2ead2" /><ellipse cx="192" cy="448" rx="20" ry="12" fill="#bd7f57" transform="rotate(-8 192 448)" /><path d="M196 442 q14-2 20 3 M198 450 q14 0 20 5" stroke="#a96f49" strokeWidth="5" fill="none" strokeLinecap="round" /></g>
      <g className="armR"><path d="M308 302 Q348 344 356 396" fill="none" stroke="#26351f" strokeWidth="36" strokeLinecap="round" /><path d="M356 396 Q334 432 284 444" fill="none" stroke="#2d4024" strokeWidth="30" strokeLinecap="round" /><path d="M282 440 l16-8 5 12-16 8z" fill="#f2ead2" /><ellipse cx="268" cy="448" rx="20" ry="12" fill="#bd7f57" transform="rotate(8 268 448)" /><path d="M244 445 q6-5 20-3 M242 453 q7-5 20-5" stroke="#a96f49" strokeWidth="5" fill="none" strokeLinecap="round" /></g>
      <g className="head">
        <rect x="214" y="218" width="32" height="44" rx="12" fill="#a96f49" />
        <ellipse cx="230" cy="156" rx="57" ry="72" fill="#bd7f57" />
        <ellipse cx="173" cy="160" rx="10" ry="20" fill="#b27650" /><ellipse cx="287" cy="160" rx="10" ry="20" fill="#b27650" />
        <path d="M172 148 Q166 72 230 66 Q294 72 288 148 Q284 98 252 88 Q230 76 206 90 Q178 100 172 148Z" fill="#3b332b" />
        <path d="M174 132 Q180 92 210 82 Q186 104 182 140Z M286 132 Q280 92 250 82 Q274 104 278 140Z" fill="#8b857a" />
        <path d="M186 190 Q196 238 230 240 Q264 238 274 190 Q264 222 230 224 Q196 222 186 190Z" fill="#4a4036" />
        <path d="M192 132 Q208 126 222 132 M238 132 Q252 126 268 132" stroke="#33291f" strokeWidth="5" fill="none" strokeLinecap="round" />
        <g className="eyes"><ellipse cx="207" cy="148" rx="8" ry="6" fill="#fff" /><ellipse cx="253" cy="148" rx="8" ry="6" fill="#fff" /><circle cx="207" cy="148" r="3.4" fill="#241d16" /><circle cx="253" cy="148" r="3.4" fill="#241d16" /></g>
        <path className="lid" d="M197 142 q10-6 20 0 M243 142 q10-6 20 0" stroke="#9b6845" strokeWidth="7" fill="none" strokeLinecap="round" />
        <rect x="188" y="134" width="38" height="28" rx="9" fill="#ffffff10" stroke="#2a241d" strokeWidth="3.5" /><rect x="234" y="134" width="38" height="28" rx="9" fill="#ffffff10" stroke="#2a241d" strokeWidth="3.5" /><path d="M226 144h8M188 142l-14-5M272 142l14-5" stroke="#2a241d" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M230 150 Q224 172 231 179 Q237 183 242 180" stroke="#9b6845" strokeWidth="4.5" fill="none" strokeLinecap="round" />
        <g className="jaw"><g className="mouth"><ellipse cx="230" cy="199" rx="15" ry="9" fill="#6e2f27" /><path d="M218 194 q12 5 24 0 l-2 5 q-10 4-20 0z" fill="#f2ead2" /><ellipse cx="230" cy="204" rx="8" ry="3.6" fill="#a8513f" /></g><path d="M215 196 Q230 206 245 196" stroke="#d99a76" strokeWidth="3.5" fill="none" strokeLinecap="round" /></g>
      </g>
    </svg>
  );
}

export function AulasProfessorSection() {
  const [aulas, setAulas] = useState<AulaProf[]>([]);
  const [erro, setErro] = useState(false);
  const [li, setLi] = useState(0);
  const [si, setSi] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [auto, setAuto] = usePersistedState('dalet-prof-auto-v1', false);
  const [rate, setRate] = usePersistedState('dalet-prof-rate-v1', 1);
  const [musicOn, setMusicOn] = usePersistedState('dalet-prof-musica-v1', false);
  const [notesOpen, setNotesOpen] = usePersistedState('dalet-prof-notas-abertas-v1', false);
  const [indexOpen, setIndexOpen] = useState(false);
  const [buscaIndice, setBuscaIndice] = useState('');
  const [docked, setDocked] = useState(false);
  const [full, setFull] = useState(false);
  const [notes, setNotes] = usePersistedState<Record<string, string>>('dalet-curso-anotacoes-v1', {});
  const [answer, setAnswer] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioBlobRef = useRef('');
  const audioSeqRef = useRef(0);
  const [audioErro, setAudioErro] = useState(false);
  const musicRef = useRef<{ ctx: AudioContext; nodes: AudioNode[] } | null>(null);
  const stageRef = useRef<HTMLElement>(null);
  const bocaRef = useRef<{ ctx: AudioContext; analyser: AnalyserNode } | null>(null);
  const bocaRaf = useRef(0);
  const stateRef = useRef({ li, si, auto, rate, aulas });
  stateRef.current = { li, si, auto, rate, aulas };

  useEffect(() => {
    let vivo = true;
    fetch('/dados/cursos/professor-96-v2.json')
      .then((r) => { if (!r.ok) throw new Error('dados'); return r.json(); })
      .then((d) => { if (vivo) setAulas(d.aulas as AulaProf[]); })
      .catch(() => { if (vivo) setErro(true); });
    return () => { vivo = false; };
  }, []);

  const pararBoca = useCallback(() => {
    cancelAnimationFrame(bocaRaf.current);
    stageRef.current?.style.setProperty('--boca', '.22');
  }, []);
  // Sincronização labial: a boca abre pelo nível real da voz da cena
  // (medidor de volume do áudio), fechando nas pausas entre palavras.
  const sincronizarBoca = useCallback((audio: HTMLAudioElement) => {
    cancelAnimationFrame(bocaRaf.current);
    try {
      if (!bocaRef.current) {
        const ctx = new AudioContext();
        const fonte = ctx.createMediaElementSource(audio);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        fonte.connect(analyser); analyser.connect(ctx.destination);
        bocaRef.current = { ctx, analyser };
      }
      void bocaRef.current.ctx.resume();
    } catch { /* sem medidor: boca segue por ritmo abaixo */ }
    const dados = new Uint8Array(256);
    let nivel = 0.22;
    const passo = () => {
      let alvo = 0.22;
      const an = bocaRef.current?.analyser;
      if (an) {
        an.getByteTimeDomainData(dados);
        let soma = 0;
        for (let i = 0; i < dados.length; i++) { const v = (dados[i] - 128) / 128; soma += v * v; }
        const rms = Math.sqrt(soma / dados.length);
        alvo = Math.min(1, Math.max(0.14, (rms - 0.015) * 7));
      } else {
        alvo = 0.35 + Math.abs(Math.sin(performance.now() / 130)) * 0.55;
      }
      nivel += (alvo - nivel) * (alvo > nivel ? 0.65 : 0.35);
      stageRef.current?.style.setProperty('--boca', nivel.toFixed(3));
      if (!audio.paused && !audio.ended) bocaRaf.current = requestAnimationFrame(passo);
      else stageRef.current?.style.setProperty('--boca', '.22');
    };
    bocaRaf.current = requestAnimationFrame(passo);
  }, []);
  const stop = useCallback(() => {
    setPlaying(false); setSpeaking(false); pararBoca();
    audioSeqRef.current++;
    window.clearTimeout(timer.current);
    audioRef.current?.pause();
  }, [pararBoca]);

  useEffect(() => () => { stop(); musicRef.current?.nodes.forEach((n) => { try { (n as OscillatorNode).stop(); } catch { /* já parado */ } }); }, [stop]);

  // Voltar sobre a animação/aula, nunca para o cabeçalho da página:
  // ao diminuir à direita a tela sai do fluxo e a rolagem da página
  // cai no topo; ao sair da tela inteira acontece o mesmo. Espera
  // dois quadros para o tamanho normal já estar desenhado e rola
  // até o começo da aula (a margem de rolagem deixa a aula abaixo
  // da barra fixa do sumário).
  const voltarParaAnimacao = useCallback(() => {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      rootRef.current?.scrollIntoView({ block: 'start', behavior: 'auto' });
    }));
  }, []);
  const estavaEmTelaInteira = useRef(false);
  useEffect(() => {
    const onFs = () => {
      const agora = Boolean(document.fullscreenElement);
      setFull(agora);
      if (estavaEmTelaInteira.current && !agora) voltarParaAnimacao();
      estavaEmTelaInteira.current = agora;
    };
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, [voltarParaAnimacao]);
  const alternarDiminuir = () => {
    const restaurar = docked;
    setDocked(!docked);
    if (restaurar) voltarParaAnimacao();
  };

  const speak = useCallback((done?: () => void) => {
    const { li: l, si: s, rate: r, aulas: lista } = stateRef.current;
    const cena = lista[l]?.scenes[s];
    const audio = audioRef.current;
    if (!cena || !audio) return;
    setAudioErro(false);
    audio.onended = () => { setSpeaking(false); pararBoca(); done?.(); };
    audio.onerror = () => { setSpeaking(false); pararBoca(); setAudioErro(true); setPlaying(false); };
    setSpeaking(true);
    const seq = ++audioSeqRef.current;
    void (async () => {
      try {
        if (audio.dataset.cena !== cena.audio) {
          // Voz da cena no Backblaze B2 pelo /api/audio, só ao tocar.
          // Na transição, se o B2 ainda não estiver ativo, volta ao
          // arquivo em texto que já está no servidor.
          const nomeMp3 = cena.audio.split('/').pop()?.replace('.mp3.b64.txt', '.mp3') ?? '';
          let bytes: Uint8Array | null = null;
          try {
            const respB2 = await fetch(`/api/audio?f=cursos/professor/${nomeMp3}`);
            if (respB2.ok) bytes = new Uint8Array(await respB2.arrayBuffer());
          } catch { /* reserva abaixo */ }
          if (!bytes || bytes.length === 0) {
            const resp = await fetch(cena.audio);
            if (!resp.ok) throw new Error('voz');
            const bin = atob((await resp.text()).trim());
            bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          }
          if (seq !== audioSeqRef.current) return;
          if (audioBlobRef.current) URL.revokeObjectURL(audioBlobRef.current);
          audioBlobRef.current = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'audio/mpeg' }));
          audio.src = audioBlobRef.current;
          audio.dataset.cena = cena.audio;
        }
        if (seq !== audioSeqRef.current) return;
        audio.playbackRate = r;
        audio.preservesPitch = true;
        await audio.play();
        sincronizarBoca(audio);
      } catch {
        if (seq === audioSeqRef.current) { setSpeaking(false); pararBoca(); setAudioErro(true); setPlaying(false); }
      }
    })();
  }, [pararBoca, sincronizarBoca]);

  const advance = useCallback(() => {
    const { li: l, si: s, aulas: lista } = stateRef.current;
    if (s < lista[l].scenes.length - 1) {
      setSi(s + 1); setAnswer(null);
      timer.current = window.setTimeout(() => speak(() => { timer.current = window.setTimeout(advance, 500); }), 60);
    } else if (l < lista.length - 1) {
      setLi(l + 1); setSi(0); setAnswer(null);
      timer.current = window.setTimeout(() => speak(() => { timer.current = window.setTimeout(advance, 500); }), 60);
    } else stop();
  }, [speak, stop]);

  const start = () => {
    setPlaying(true);
    speak(() => { if (stateRef.current.auto) timer.current = window.setTimeout(advance, 500); else stop(); });
  };
  const choose = (i: number) => { stop(); setLi(i); setSi(0); setAnswer(null); setIndexOpen(false); };
  const toggleIndex = () => { const v = !indexOpen; setIndexOpen(v); if (v) setNotesOpen(false); };
  useEffect(() => {
    if (!indexOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setIndexOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [indexOpen]);
  const prev = () => { stop(); setAnswer(null); if (si > 0) setSi(si - 1); else if (li > 0) { setLi(li - 1); setSi(aulas[li - 1].scenes.length - 1); } };
  const next = () => { stop(); setAnswer(null); if (si < aulas[li].scenes.length - 1) setSi(si + 1); else if (li < aulas.length - 1) { setLi(li + 1); setSi(0); } };

  useEffect(() => { if (audioRef.current) audioRef.current.playbackRate = rate; }, [rate]);
  const toggleMusic = () => {
    const ligar = !musicOn;
    setMusicOn(ligar);
    if (ligar) {
      const ctx = musicRef.current?.ctx ?? new AudioContext();
      void ctx.resume();
      const g = ctx.createGain(); g.gain.value = 0.035; g.connect(ctx.destination);
      const nodes: AudioNode[] = [g];
      [196, 246.94, 293.66].forEach((f) => {
        const o = ctx.createOscillator(); const og = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f; og.gain.value = 0.33;
        o.connect(og); og.connect(g); o.start(); nodes.push(o);
      });
      musicRef.current = { ctx, nodes };
    } else {
      musicRef.current?.nodes.forEach((n) => { try { (n as OscillatorNode).stop(); } catch { /* já parado */ } try { n.disconnect(); } catch { /* já desligado */ } });
      if (musicRef.current) musicRef.current.nodes = [];
    }
  };

  const toggleFull = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await rootRef.current?.requestFullscreen();
    } catch { /* aparelho sem tela inteira: segue no tamanho atual */ }
  };

  if (erro) return <p className="text-sm">Não foi possível carregar as aulas com professor agora. Confira a internet e abra de novo.</p>;
  if (!aulas.length) return <p className="text-sm text-[var(--dalet-ink-muted)]">Carregando as aulas com professor…</p>;

  const aula = aulas[li];
  const cena = aula.scenes[si];
  const ultima = si === aula.scenes.length - 1;
  const chaveNota = `${aula.lang}-${aula.num}`;
  const termo = buscaIndice.trim().toLowerCase();
  const idiomas = [...new Set(aulas.map((a) => a.lang))];
  const noIndice = aulas
    .map((a, i) => ({ a, i }))
    .filter(({ a }) => !termo || `${a.lang} ${a.num} ${a.title} ${a.objective}`.toLowerCase().includes(termo));

  return (
    <div ref={rootRef} className={`dalet-prof${docked ? ' docked' : ''}`}>
      <style>{CSS}</style>
      <div className="topbar">
        <button type="button" className={`indexbtn${indexOpen ? ' on' : ''}`} title="Índice das aulas" aria-label="Índice das aulas" aria-expanded={indexOpen} onClick={toggleIndex}>
          ☰<small>Índice</small>
        </button>
      </div>
      <div className="body">
        {indexOpen && (
          <aside className="index" aria-label="Índice das aulas">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <h4 style={{ flex: 1 }}>Índice das aulas</h4>
              <button type="button" className="btn" title="Fechar índice" aria-label="Fechar índice" onClick={() => setIndexOpen(false)}>✕</button>
            </div>
            <input
              className="busca"
              type="search"
              value={buscaIndice}
              onChange={(e) => setBuscaIndice(e.target.value)}
              placeholder="Buscar aula…"
              aria-label="Buscar aula no índice"
            />
            <div className="lista">
              {idiomas.map((lang) => {
                const doIdioma = noIndice.filter(({ a }) => a.lang === lang);
                if (!doIdioma.length) return null;
                return (
                  <div key={lang} style={{ display: 'contents' }}>
                    <p className="grupo">{lang}</p>
                    {doIdioma.map(({ a, i }) => (
                      <button
                        key={a.lang + a.num}
                        type="button"
                        className={`item${i === li ? ' active' : ''}`}
                        aria-current={i === li ? 'true' : undefined}
                        onClick={() => choose(i)}
                      >
                        <small>{a.num}{i === li ? ' · aula atual' : ''}</small>
                        <strong>{a.title}</strong>
                        <span>{a.objective}</span>
                      </button>
                    ))}
                  </div>
                );
              })}
              {!noIndice.length && <p className="vazio">Nenhuma aula com esse nome. Apague a busca para ver todas.</p>}
            </div>
            <span style={{ fontSize: 12, color: '#4c5a3c' }}>{aulas.length} aulas · toque numa aula para abrir</span>
          </aside>
        )}
        {notesOpen && (
          <aside className="notes" aria-label="Anotações do curso">
            <h4>Anotações do curso</h4>
            <span style={{ fontSize: 13 }}>{aula.lang} · {aula.num} — {aula.title}</span>
            <textarea
              value={notes[chaveNota] ?? ''}
              onChange={(e) => setNotes({ ...notes, [chaveNota]: e.target.value })}
              placeholder="Escreva aqui o que você quer guardar desta aula. Fica salvo neste aparelho, só para o curso."
              aria-label={`Anotações de ${aula.lang} ${aula.num}`}
            />
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="btn" title="Anotar nesta cena" aria-label="Anotar nesta cena" onClick={() => setNotes({ ...notes, [chaveNota]: `${notes[chaveNota] ?? ''}${notes[chaveNota] ? '\n' : ''}[${cena.h}] ` })}>＋</button>
              <button type="button" className="btn" title="Fechar anotações" aria-label="Fechar anotações" onClick={() => setNotesOpen(false)}>✕</button>
            </div>
          </aside>
        )}
        <section ref={stageRef} className={`stage${speaking ? ' speaking' : ''}`} data-gaze={cena.gaze} data-gesture={cena.g}>
          <div className="board">
            <div className="kicker">{aula.lang} · {aula.num}</div>
            <h2>{cena.h}</h2>
            <div dangerouslySetInnerHTML={{ __html: cena.b }} />
            {ultima && (
              <div className="quiz">
                <p><b>Verificação:</b> {aula.quiz.q}</p>
                {aula.quiz.o.map((o, i) => (
                  <button key={o} type="button" className={answer === i ? (i === aula.quiz.a ? 'correct' : 'wrong') : ''} onClick={() => setAnswer(i)}>{o}</button>
                ))}
                {answer !== null && <p>{answer === aula.quiz.a ? aula.quiz.why : 'Ainda não. Tente de novo.'}</p>}
              </div>
            )}
          </div>
          <div className="prof" aria-hidden="true"><Professor /></div>
          <div className="caption"><b>Professor:</b> {cena.s}{audioErro && <span> (áudio desta cena indisponível agora)</span>}</div>
          <audio ref={audioRef} preload="none" />
        </section>
      </div>
      <div className="controls">
        <button type="button" className="btn primary" title={playing ? 'Pausar' : 'Iniciar'} aria-label={playing ? 'Pausar' : 'Iniciar'} onClick={() => (playing ? stop() : start())}>{playing ? '⏸' : '▶'}</button>
        <button type="button" className="btn" title="Anterior" aria-label="Anterior" onClick={prev}>⏮</button>
        <button type="button" className="btn" title="Próxima" aria-label="Próxima" onClick={next}>⏭</button>
        <button type="button" className={`btn${auto ? ' on' : ''}`} title="Automático" aria-label="Automático" aria-pressed={auto} onClick={() => { const v = !auto; setAuto(v); if (v && !playing) { setPlaying(true); speak(() => { timer.current = window.setTimeout(advance, 500); }); } }}>🔁</button>
        <button type="button" className={`btn${musicOn ? ' on' : ''}`} title="Música de fundo" aria-label="Música de fundo" aria-pressed={musicOn} onClick={toggleMusic}>♫</button>
        <button type="button" className="btn" title="Mais lento" aria-label="Mais lento" onClick={() => setRate(Math.max(0.6, +(rate - 0.1).toFixed(2)))}>−</button>
        <span className="meta">{rate.toFixed(2).replace('.', ',')}×</span>
        <button type="button" className="btn" title="Mais rápido" aria-label="Mais rápido" onClick={() => setRate(Math.min(1.6, +(rate + 0.1).toFixed(2)))}>＋</button>
        <button type="button" className={`btn${notesOpen ? ' on' : ''}`} title="Anotações" aria-label="Anotações" aria-pressed={notesOpen} onClick={() => { const v = !notesOpen; setNotesOpen(v); if (v) setIndexOpen(false); }}>✎</button>
        <button type="button" className="btn" title={docked ? 'Restaurar' : 'Diminuir à direita'} aria-label={docked ? 'Restaurar' : 'Diminuir à direita'} onClick={alternarDiminuir}>{docked ? '⤢' : '⤡'}</button>
        <button type="button" className="btn" title={full ? 'Sair da tela inteira' : 'Tela inteira'} aria-label={full ? 'Sair da tela inteira' : 'Tela inteira'} onClick={toggleFull}>⛶</button>
        <div className="progress"><i style={{ width: `${((si + 1) / aula.scenes.length) * 100}%` }} /></div>
        <span className="meta">{si + 1}/{aula.scenes.length}</span>
      </div>
    </div>
  );
}
