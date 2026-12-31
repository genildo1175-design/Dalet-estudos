import { useCallback, useEffect, useRef, useState } from 'react';
import { usePersistedState } from '../core/usePersistedState';

/**
 * Aulas profissionais com professor animado (hebraico e grego bíblico).
 * Primeiras 4 aulas publicadas; os dados ficam no servidor e só baixam
 * ao abrir os cursos. Tela fixa sem rolagem, tela inteira, diminuir
 * encaixando do lado direito e anotações próprias do curso, guardadas
 * neste aparelho por aula. A voz é a do aparelho nesta etapa.
 */

interface Cena { g: string; gaze: string; h: string; b: string; s: string }
interface AulaProf {
  lang: string; num: string; title: string; objective: string;
  quiz: { q: string; o: string[]; a: number; why: string };
  scenes: Cena[];
}

const CSS = `
.dalet-prof{font-family:Inter,Arial,sans-serif;background:#101a0d;color:#f4ecd7;display:grid;grid-template-rows:auto 1fr auto;gap:8px;padding:8px;height:min(82dvh,860px);border-radius:16px;overflow:hidden}
.dalet-prof:fullscreen{height:100dvh;border-radius:0}
.dalet-prof.docked{position:fixed;top:0;right:0;bottom:0;width:min(560px,96vw);height:100dvh;z-index:90;border-radius:16px 0 0 16px;box-shadow:-18px 0 40px #0008}
.dalet-prof .tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.dalet-prof .tab{border:1px solid #ffffff2a;background:#1b2b15;color:#f4ecd7;border-radius:12px;padding:9px 11px;text-align:left;cursor:pointer;min-width:0}
.dalet-prof .tab small{display:block;color:#e7c65a;letter-spacing:.1em;text-transform:uppercase;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dalet-prof .tab strong{display:block;font-family:Georgia,serif;font-size:15px;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dalet-prof .tab.active{background:#e9dfc4;color:#1d2b16}
.dalet-prof .body{display:flex;gap:8px;min-height:0}
.dalet-prof .notes{width:min(340px,42%);flex:none;background:#f7f1de;color:#26301d;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:8px;min-height:0}
.dalet-prof .notes h4{margin:0;font-family:Georgia,serif;font-size:19px}
.dalet-prof .notes textarea{flex:1;min-height:0;resize:none;border:1px solid #33461f55;border-radius:12px;padding:11px;font:15px/1.5 Georgia,serif;background:#fffdf6;color:#26301d}
.dalet-prof .stage{position:relative;flex:1;border-radius:20px;overflow:hidden;background:linear-gradient(180deg,#ded2b4 0 74%,#7b5a36 74%);min-height:0;min-width:0}
.dalet-prof .board{position:absolute;left:2.5%;top:4%;width:64%;height:64%;background:linear-gradient(145deg,#1d3120,#2b4729);border:8px solid #5d4125;border-radius:10px;padding:clamp(12px,2.4vw,28px);color:#fff8df;overflow:hidden}
.dalet-prof .kicker{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#e7c65a}
.dalet-prof .board h2{font-family:Georgia,serif;font-weight:500;font-size:clamp(22px,3.2vw,42px);line-height:1.08;margin:8px 0}
.dalet-prof .board p{font-family:Georgia,serif;font-size:clamp(15px,1.8vw,22px);line-height:1.4;margin:7px 0}
.dalet-prof .big{font-size:clamp(42px,6vw,82px);line-height:1.1;text-align:center}
.dalet-prof .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin:10px 0}
.dalet-prof .cell{border:1px solid #fff8df66;border-radius:12px;padding:10px;text-align:center;background:#ffffff0d}
.dalet-prof .cell b{display:block;font-size:clamp(20px,3.2vw,40px);font-weight:500}
.dalet-prof .cell span{font-size:13px;color:#e9dfc4}
.dalet-prof .hl{color:#e7c65a}.dalet-prof .rule{height:1px;background:#fff8df55;margin:12px 0}
.dalet-prof .prof{position:absolute;right:1%;bottom:2%;height:88%;aspect-ratio:420/640;filter:drop-shadow(0 18px 18px #0005)}
.dalet-prof .prof svg{display:block;width:100%;height:100%;overflow:visible}
.dalet-prof .torso{transform-origin:210px 470px;animation:daletBreath 4.8s ease-in-out infinite}
@keyframes daletBreath{50%{transform:translateY(-2px)}}
.dalet-prof .head{transform-origin:210px 205px;transition:transform 1.1s}
.dalet-prof [data-gaze=board] .head{transform:rotate(-4deg) translateX(-3px)}
.dalet-prof [data-gaze=student] .head{transform:rotate(1.5deg)}
.dalet-prof .eyes{transition:transform 1s}.dalet-prof [data-gaze=board] .eyes{transform:translateX(-3px)}
.dalet-prof .lid{transform-origin:center;animation:daletBlink 5.6s infinite}
@keyframes daletBlink{0%,93%,100%{transform:scaleY(0)}96%{transform:scaleY(1)}}
.dalet-prof .armR{transform-origin:286px 302px;transition:transform 1.15s}
.dalet-prof .armL{transform-origin:134px 302px;transition:transform 1.15s}
.dalet-prof [data-gesture=point] .armR{transform:rotate(-24deg)}
.dalet-prof [data-gesture=write] .armR{transform:rotate(-13deg)}
.dalet-prof [data-gesture=open] .armR{transform:rotate(-8deg)}
.dalet-prof [data-gesture=open] .armL{transform:rotate(10deg)}
.dalet-prof [data-gesture=count] .armL{transform:rotate(18deg)}
.dalet-prof .mouth{transform-origin:210px 187px}
.dalet-prof .speaking .mouth{animation:daletViseme .28s ease-in-out infinite alternate}
@keyframes daletViseme{from{transform:scaleY(.28)}to{transform:scaleY(1)}}
.dalet-prof .caption{position:absolute;left:2.5%;right:2.5%;bottom:10px;background:#101a0df2;border:1px solid #e7c65a55;border-radius:14px;padding:11px 14px;font-size:clamp(14px,1.7vw,19px);line-height:1.35;max-height:24%;overflow:hidden}
.dalet-prof .caption b{color:#e7c65a}
.dalet-prof .controls{display:flex;gap:7px;align-items:center;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}
.dalet-prof .btn{border:0;border-radius:999px;padding:10px 14px;background:#e9dfc4;color:#1d2b16;font-weight:700;cursor:pointer;white-space:nowrap}
.dalet-prof .btn.primary{background:#c9a227}.dalet-prof .btn.on{background:#7a9a4d;color:#fff}
.dalet-prof .progress{height:8px;background:#ffffff22;border-radius:99px;overflow:hidden;flex:1;min-width:70px}
.dalet-prof .progress i{display:block;height:100%;background:#c9a227;transition:width .4s}
.dalet-prof .meta{font-size:13px;color:#d8cfae;white-space:nowrap}
.dalet-prof dialog{border:0;border-radius:18px;background:#f7f1de;color:#26301d;width:min(560px,92vw);max-height:88dvh;padding:20px}
.dalet-prof dialog::backdrop{background:#000a}
.dalet-prof dialog h3{font-family:Georgia,serif;margin:0 0 12px;font-size:24px}
.dalet-prof .sum{display:block;width:100%;text-align:left;margin:8px 0;padding:13px;border-radius:12px;border:1px solid #33461f55;background:#fffdf6;cursor:pointer;font-size:16px}
.dalet-prof .quiz button{display:block;width:100%;text-align:left;margin:7px 0;padding:10px;border-radius:10px;border:0;cursor:pointer}
.dalet-prof .correct{background:#dce8c9}.dalet-prof .wrong{background:#f0d2c9}
@media(max-width:700px){.dalet-prof .tab strong{font-size:12px}.dalet-prof .board{width:94%;height:52%}.dalet-prof .prof{height:52%;bottom:18%}.dalet-prof .caption{max-height:30%}.dalet-prof .grid{gap:6px}.dalet-prof .cell{padding:7px}.dalet-prof .notes{position:absolute;left:8px;right:8px;bottom:64px;width:auto;height:52%;z-index:5;box-shadow:0 18px 40px #0009}}
`;

function Professor() {
  return (
    <svg viewBox="0 0 420 640" role="img" aria-label="Professor adulto em sala de aula">
      <defs><linearGradient id="daletSuit" x1="0" x2="1"><stop offset="0" stopColor="#26351f" /><stop offset=".55" stopColor="#35492a" /><stop offset="1" stopColor="#1f2d19" /></linearGradient></defs>
      <path d="M178 470 L170 612 L205 612 L210 500 L218 612 L253 612 L244 470Z" fill="#20261d" />
      <path d="M158 612 h52 q12 0 10 12 h-70 q-4-12 8-12M214 612h52q14 0 10 12h-70q-4-12 8-12" fill="#17130f" />
      <g className="armL"><path d="M140 300 Q104 350 96 402" fill="none" stroke="#26351f" strokeWidth="34" strokeLinecap="round" /><path d="M96 402 Q92 448 112 482" fill="none" stroke="#2d4024" strokeWidth="29" strokeLinecap="round" /><path d="M104 468 l14 12-6 10-16-8z" fill="#f2ead2" /><ellipse cx="116" cy="500" rx="15" ry="22" fill="#bd7f57" transform="rotate(-18 116 500)" /><path d="M105 514 q4 14 11 15 M116 518 q3 13 10 13 M127 512 q6 10 12 8" stroke="#a96f49" strokeWidth="5" fill="none" strokeLinecap="round" /></g>
      <g className="armR"><path d="M280 300 Q318 348 328 398" fill="none" stroke="#26351f" strokeWidth="34" strokeLinecap="round" /><path d="M328 398 Q334 444 316 480" fill="none" stroke="#2d4024" strokeWidth="29" strokeLinecap="round" /><path d="M304 468 l16-10 7 11-15 11z" fill="#f2ead2" /><ellipse cx="308" cy="500" rx="15" ry="22" fill="#bd7f57" transform="rotate(18 308 500)" /><path d="M292 510 q-7 11-13 9 M303 518 q-4 13-11 14 M315 518 q-2 14-9 15" stroke="#a96f49" strokeWidth="5" fill="none" strokeLinecap="round" /></g>
      <g className="torso">
        <path d="M132 292 Q150 258 210 254 Q270 258 288 292 L302 478 Q210 496 118 478Z" fill="url(#daletSuit)" />
        <path d="M176 258 L210 342 L244 258 L228 250 L210 282 L192 250Z" fill="#f2ead2" />
        <path d="M201 282 h18 l-4 92-5 18-5-18z" fill="#8c6d1f" />
        <path d="M132 292 L176 258 L210 342 L188 482 L118 478Z" fill="#2d4024" /><path d="M288 292 L244 258 L210 342 L232 482 L302 478Z" fill="#22311b" />
        <circle cx="210" cy="410" r="5" fill="#c9a227" /><circle cx="210" cy="442" r="5" fill="#c9a227" />
        <rect x="248" y="354" width="34" height="8" rx="3" fill="#e9dfc4" opacity=".85" />
      </g>
      <g className="head">
        <rect x="194" y="218" width="32" height="44" rx="12" fill="#a96f49" />
        <ellipse cx="210" cy="156" rx="57" ry="72" fill="#bd7f57" />
        <ellipse cx="153" cy="160" rx="10" ry="20" fill="#b27650" /><ellipse cx="267" cy="160" rx="10" ry="20" fill="#b27650" />
        <path d="M152 148 Q146 72 210 66 Q274 72 268 148 Q264 98 232 88 Q210 76 186 90 Q158 100 152 148Z" fill="#3b332b" />
        <path d="M154 132 Q160 92 190 82 Q166 104 162 140Z M266 132 Q260 92 230 82 Q254 104 258 140Z" fill="#8b857a" />
        <path d="M166 190 Q176 238 210 240 Q244 238 254 190 Q244 222 210 224 Q176 222 166 190Z" fill="#4a4036" />
        <path d="M172 132 Q188 126 202 132 M218 132 Q232 126 248 132" stroke="#33291f" strokeWidth="5" fill="none" strokeLinecap="round" />
        <g className="eyes"><ellipse cx="187" cy="148" rx="8" ry="6" fill="#fff" /><ellipse cx="233" cy="148" rx="8" ry="6" fill="#fff" /><circle cx="187" cy="148" r="3.4" fill="#241d16" /><circle cx="233" cy="148" r="3.4" fill="#241d16" /></g>
        <path className="lid" d="M177 142 q10-6 20 0 M223 142 q10-6 20 0" stroke="#9b6845" strokeWidth="7" fill="none" strokeLinecap="round" />
        <rect x="168" y="134" width="38" height="28" rx="9" fill="#ffffff10" stroke="#2a241d" strokeWidth="3.5" /><rect x="214" y="134" width="38" height="28" rx="9" fill="#ffffff10" stroke="#2a241d" strokeWidth="3.5" /><path d="M206 144h8M168 142l-14-5M252 142l14-5" stroke="#2a241d" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M210 150 Q204 172 211 179 Q217 183 222 180" stroke="#9b6845" strokeWidth="4.5" fill="none" strokeLinecap="round" />
        <ellipse className="mouth" cx="210" cy="198" rx="15" ry="8" fill="#6e2f27" /><path d="M196 195 Q210 204 224 195" stroke="#d99a76" strokeWidth="3.5" fill="none" strokeLinecap="round" />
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
  const [docked, setDocked] = useState(false);
  const [full, setFull] = useState(false);
  const [notes, setNotes] = usePersistedState<Record<string, string>>('dalet-curso-anotacoes-v1', {});
  const [answer, setAnswer] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const dlgRef = useRef<HTMLDialogElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const musicRef = useRef<{ ctx: AudioContext; nodes: AudioNode[] } | null>(null);
  const stateRef = useRef({ li, si, auto, rate, aulas });
  stateRef.current = { li, si, auto, rate, aulas };

  useEffect(() => {
    let vivo = true;
    fetch('/dados/cursos/professor-4-v1.json')
      .then((r) => { if (!r.ok) throw new Error('dados'); return r.json(); })
      .then((d) => { if (vivo) setAulas(d.aulas as AulaProf[]); })
      .catch(() => { if (vivo) setErro(true); });
    return () => { vivo = false; };
  }, []);

  const stop = useCallback(() => {
    setPlaying(false); setSpeaking(false);
    window.clearTimeout(timer.current);
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }, []);

  useEffect(() => () => { stop(); musicRef.current?.nodes.forEach((n) => { try { (n as OscillatorNode).stop(); } catch { /* já parado */ } }); }, [stop]);
  useEffect(() => {
    const onFs = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const speak = useCallback((done?: () => void) => {
    const { li: l, si: s, rate: r, aulas: lista } = stateRef.current;
    const cena = lista[l]?.scenes[s];
    if (!cena) return;
    setSpeaking(true);
    if (!('speechSynthesis' in window)) {
      timer.current = window.setTimeout(() => { setSpeaking(false); done?.(); }, 9000 / r);
      return;
    }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(cena.s);
    u.lang = 'pt-BR'; u.rate = r;
    const v = speechSynthesis.getVoices().find((x) => x.lang?.toLowerCase().startsWith('pt'));
    if (v) u.voice = v;
    u.onend = () => { setSpeaking(false); done?.(); };
    u.onerror = () => { setSpeaking(false); };
    speechSynthesis.speak(u);
  }, []);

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
  const choose = (i: number) => { stop(); setLi(i); setSi(0); setAnswer(null); dlgRef.current?.close(); };
  const prev = () => { stop(); setAnswer(null); if (si > 0) setSi(si - 1); else if (li > 0) { setLi(li - 1); setSi(aulas[li - 1].scenes.length - 1); } };
  const next = () => { stop(); setAnswer(null); if (si < aulas[li].scenes.length - 1) setSi(si + 1); else if (li < aulas.length - 1) { setLi(li + 1); setSi(0); } };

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

  return (
    <div ref={rootRef} className={`dalet-prof${docked ? ' docked' : ''}`}>
      <style>{CSS}</style>
      <nav className="tabs" aria-label="Aulas com professor">
        {aulas.map((a, i) => (
          <button key={a.lang + a.num} type="button" className={`tab${i === li ? ' active' : ''}`} onClick={() => choose(i)}>
            <small>{a.lang} · {a.num}</small><strong>{a.title}</strong>
          </button>
        ))}
      </nav>
      <div className="body">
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
            <button type="button" className="btn" onClick={() => setNotes({ ...notes, [chaveNota]: `${notes[chaveNota] ?? ''}${notes[chaveNota] ? '\n' : ''}[${cena.h}] ` })}>
              Anotar nesta cena
            </button>
            <button type="button" className="btn" onClick={() => setNotesOpen(false)}>Fechar anotações</button>
          </aside>
        )}
        <section className={`stage${speaking ? ' speaking' : ''}`} data-gaze={cena.gaze} data-gesture={cena.g}>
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
          <div className="caption"><b>Professor:</b> {cena.s}</div>
        </section>
      </div>
      <div className="controls">
        <button type="button" className="btn primary" onClick={() => (playing ? stop() : start())}>{playing ? '⏸ Pausar' : '▶ Iniciar'}</button>
        <button type="button" className="btn" onClick={prev}>← Anterior</button>
        <button type="button" className="btn" onClick={next}>Próxima →</button>
        <button type="button" className={`btn${auto ? ' on' : ''}`} onClick={() => { const v = !auto; setAuto(v); if (v && !playing) { setPlaying(true); speak(() => { timer.current = window.setTimeout(advance, 500); }); } }}>Automático: {auto ? 'ligado' : 'desligado'}</button>
        <button type="button" className={`btn${musicOn ? ' on' : ''}`} onClick={toggleMusic}>Música: {musicOn ? 'ligada' : 'desligada'}</button>
        <button type="button" className="btn" onClick={() => setRate(Math.max(0.6, +(rate - 0.1).toFixed(2)))}>− Lento</button>
        <span className="meta">{rate.toFixed(2).replace('.', ',')}×</span>
        <button type="button" className="btn" onClick={() => setRate(Math.min(1.6, +(rate + 0.1).toFixed(2)))}>Rápido +</button>
        <button type="button" className={`btn${notesOpen ? ' on' : ''}`} onClick={() => setNotesOpen(!notesOpen)}>✎ Anotações</button>
        <button type="button" className="btn" onClick={() => dlgRef.current?.showModal()}>☰ Sumário</button>
        <button type="button" className="btn" onClick={() => { setDocked(!docked); }}>{docked ? '⤢ Restaurar' : '⤡ Diminuir à direita'}</button>
        <button type="button" className="btn" onClick={toggleFull}>{full ? '⛶ Sair da tela inteira' : '⛶ Tela inteira'}</button>
        <div className="progress"><i style={{ width: `${((si + 1) / aula.scenes.length) * 100}%` }} /></div>
        <span className="meta">{si + 1}/{aula.scenes.length}</span>
      </div>
      <dialog ref={dlgRef}>
        <h3>Sumário das aulas</h3>
        {aulas.map((a, i) => (
          <button key={a.lang + a.num} type="button" className="sum" onClick={() => choose(i)}><b>{a.lang} · {a.num}</b><br />{a.title}</button>
        ))}
        <button type="button" className="btn" onClick={() => dlgRef.current?.close()}>Fechar</button>
      </dialog>
    </div>
  );
}
