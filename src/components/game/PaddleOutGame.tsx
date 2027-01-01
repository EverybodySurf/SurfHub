'use client';

/**
 * Paddle Out — Level 1: Point Break (Luis, 2027-01-01).
 * The guide come to life: read the break, paddle wide around the peak,
 * find the channel, reach the lineup. Side-view 2D canvas, drawn shapes
 * only, no assets. Beach left, ocean right; the peak breaks up top,
 * the channel runs calm below it.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Play, RotateCcw, Trophy, Waves } from 'lucide-react';
import { useLanguage, type Lang } from '@/lib/i18n';

const W = 960;
const H = 540;
const BEACH = 110; // sand width
const LINEUP_X = 860; // reach here to win
const PEAK_Y = 0.42; // above this fraction: breaking zone
const CHANNEL_Y = 0.62; // below this fraction: calm channel

type Phase = 'ready' | 'playing' | 'won';

interface Wave { x: number; speed: number; hit: boolean; scored: boolean }
interface GameState {
  x: number; y: number; vx: number; vy: number;
  stamina: number; score: number; time: number;
  waves: Wave[]; nextWave: number; setCount: number;
  duckUntil: number; duckCooldown: number; invulnUntil: number;
  channelFound: boolean; washbacks: number; cleanDucks: number;
  tip: string; tipUntil: number; paddlePhase: number;
}

const STR: Record<Lang, Record<string, string>> = {
  en: {
    title: 'Paddle Out', level: 'Level 1 · Point break',
    intro: 'Read the break first: the peak breaks up top, the channel runs calm below. Paddle wide, find the channel, reach the lineup.',
    start: 'Paddle out', again: 'Play again', score: 'Score', stamina: 'Stamina', time: 'Time',
    paddle: 'Paddle', duck: 'Duck dive', up: 'Angle up', down: 'Angle down',
    controls: 'Hold Paddle (or →) to move · ↑ ↓ to angle · Space / Duck dive as whitewater hits',
    peak: 'PEAK', channel: 'CHANNEL', lineup: 'LINEUP', beach: 'BEACH',
    tipChannel: 'You found the channel — deeper water, waves don\'t break here. The calm way out. +150',
    tipInside: 'Caught inside! The peak will eat you — paddle wide, around it, through the channel.',
    tipDuck: 'Clean duck dive. Manage yourself through the whitewater. +50',
    tipRest: 'Stamina low — rest in the channel, let the current help you.',
    win: 'You made the lineup!', winSub: 'Closest to the peak has priority — and now you know the way out.',
    washbacks: 'Wash-backs', ducks: 'Clean duck dives',
  },
  fr: {
    title: 'Paddle Out', level: 'Niveau 1 · Point break',
    intro: 'Lis le spot d\'abord : le pic casse en haut, le chenal coule calme en bas. Rame large, trouve le chenal, rejoins le lineup.',
    start: 'Ramer', again: 'Rejouer', score: 'Score', stamina: 'Énergie', time: 'Temps',
    paddle: 'Ramer', duck: 'Canard', up: 'Monter', down: 'Descendre',
    controls: 'Maintiens Ramer (ou →) · ↑ ↓ pour l\'angle · Espace / Canard quand la mousse arrive',
    peak: 'PIC', channel: 'CHENAL', lineup: 'LINEUP', beach: 'PLAGE',
    tipChannel: 'Tu as trouvé le chenal — eau profonde, les vagues n\'y cassent pas. La sortie calme. +150',
    tipInside: 'Pris à l\'intérieur ! Le pic va te manger — rame large, contourne-le par le chenal.',
    tipDuck: 'Canard propre. Gère-toi dans la mousse. +50',
    tipRest: 'Énergie basse — repose-toi dans le chenal, laisse le courant t\'aider.',
    win: 'Tu es au lineup !', winSub: 'Le plus près du pic a priorité — et tu connais la sortie.',
    washbacks: 'Retours mousse', ducks: 'Canards propres',
  },
  es: {
    title: 'Paddle Out', level: 'Nivel 1 · Point break',
    intro: 'Lee la rompiente: el pico rompe arriba, el canal corre tranquilo abajo. Rema amplio, encuentra el canal, llega al lineup.',
    start: 'Remar', again: 'Jugar otra vez', score: 'Puntos', stamina: 'Energía', time: 'Tiempo',
    paddle: 'Remar', duck: 'Pato', up: 'Subir', down: 'Bajar',
    controls: 'Mantén Remar (o →) · ↑ ↓ para el ángulo · Espacio / Pato cuando llega la espuma',
    peak: 'PICO', channel: 'CANAL', lineup: 'LINEUP', beach: 'PLAYA',
    tipChannel: 'Encontraste el canal — agua profunda, ahí no rompen las olas. La salida tranquila. +150',
    tipInside: '¡Atrapado adentro! El pico te va a comer — rema amplio, rodéalo por el canal.',
    tipDuck: 'Pato limpio. Contrólate en la espuma. +50',
    tipRest: 'Energía baja — descansa en el canal, deja que la corriente ayude.',
    win: '¡Llegaste al lineup!', winSub: 'El más cerca del pico tiene prioridad — y ya conoces la salida.',
    washbacks: 'Lavadas', ducks: 'Patos limpios',
  },
  pt: {
    title: 'Paddle Out', level: 'Nível 1 · Point break',
    intro: 'Lê a rebentação: o pico parte em cima, o canal corre calmo em baixo. Rema largo, encontra o canal, chega ao lineup.',
    start: 'Remar', again: 'Jogar outra vez', score: 'Pontos', stamina: 'Energia', time: 'Tempo',
    paddle: 'Remar', duck: 'Mergulho', up: 'Subir', down: 'Descer',
    controls: 'Mantém Remar (ou →) · ↑ ↓ para o ângulo · Espaço / Mergulho quando a espuma chega',
    peak: 'PICO', channel: 'CANAL', lineup: 'LINEUP', beach: 'PRAIA',
    tipChannel: 'Encontraste o canal — água profunda, as ondas não partem aqui. A saída calma. +150',
    tipInside: 'Apanhado lá dentro! O pico vai comer-te — rema largo, contorna pelo canal.',
    tipDuck: 'Mergulho limpo. Gere-te na espuma. +50',
    tipRest: 'Energia baixa — descansa no canal, deixa a corrente ajudar.',
    win: 'Chegaste ao lineup!', winSub: 'O mais perto do pico tem prioridade — e já conheces a saída.',
    washbacks: 'Lavagens', ducks: 'Mergulhos limpos',
  },
  de: {
    title: 'Paddle Out', level: 'Level 1 · Point Break',
    intro: 'Lies den Break: Der Peak bricht oben, der Kanal läuft ruhig unten. Paddle weit, finde den Kanal, erreiche das Lineup.',
    start: 'Rauspaddeln', again: 'Nochmal', score: 'Punkte', stamina: 'Kraft', time: 'Zeit',
    paddle: 'Paddeln', duck: 'Duck Dive', up: 'Hoch', down: 'Runter',
    controls: 'Paddeln halten (oder →) · ↑ ↓ für den Winkel · Leertaste / Duck Dive bei Weißwasser',
    peak: 'PEAK', channel: 'KANAL', lineup: 'LINEUP', beach: 'STRAND',
    tipChannel: 'Du hast den Kanal gefunden — tiefes Wasser, hier brechen keine Wellen. Der ruhige Weg raus. +150',
    tipInside: 'Innen gefangen! Der Peak frisst dich — paddle weit herum, durch den Kanal.',
    tipDuck: 'Sauberer Duck Dive. Bring dich ruhig durchs Weißwasser. +50',
    tipRest: 'Kraft niedrig — ruh dich im Kanal aus, lass die Strömung helfen.',
    win: 'Du bist im Lineup!', winSub: 'Am nächsten zum Peak hat Vorfahrt — und du kennst den Weg raus.',
    washbacks: 'Zurückgespült', ducks: 'Saubere Duck Dives',
  },
  it: {
    title: 'Paddle Out', level: 'Livello 1 · Point break',
    intro: 'Leggi lo spot: il picco rompe in alto, il canale scorre calmo in basso. Rema largo, trova il canale, raggiungi la lineup.',
    start: 'Rema fuori', again: 'Gioca ancora', score: 'Punti', stamina: 'Energia', time: 'Tempo',
    paddle: 'Rema', duck: 'Anatra', up: 'Su', down: 'Giù',
    controls: 'Tieni Rema (o →) · ↑ ↓ per l\'angolo · Spazio / Anatra quando arriva la schiuma',
    peak: 'PICCO', channel: 'CANALE', lineup: 'LINEUP', beach: 'SPIAGGIA',
    tipChannel: 'Hai trovato il canale — acqua profonda, qui le onde non rompono. L\'uscita calma. +150',
    tipInside: 'Preso dentro! Il picco ti mangia — rema largo, giralo dal canale.',
    tipDuck: 'Anatra pulita. Gestisciti nella schiuma. +50',
    tipRest: 'Energia bassa — riposa nel canale, lascia che la corrente aiuti.',
    win: 'Sei in lineup!', winSub: 'Chi è più vicino al picco ha priorità — e ora conosci l\'uscita.',
    washbacks: 'Risciacqui', ducks: 'Anatre pulite',
  },
  nl: {
    title: 'Paddle Out', level: 'Level 1 · Point break',
    intro: 'Lees de break: de peak breekt boven, het kanaal loopt rustig onder. Peddel wijd, vind het kanaal, bereik de lineup.',
    start: 'Peddel uit', again: 'Opnieuw', score: 'Score', stamina: 'Energie', time: 'Tijd',
    paddle: 'Peddelen', duck: 'Duck dive', up: 'Omhoog', down: 'Omlaag',
    controls: 'Houd Peddelen vast (of →) · ↑ ↓ voor de hoek · Spatie / Duck dive bij witwater',
    peak: 'PEAK', channel: 'KANAAL', lineup: 'LINEUP', beach: 'STRAND',
    tipChannel: 'Je vond het kanaal — diep water, golven breken hier niet. De rustige weg naar buiten. +150',
    tipInside: 'Binnen gevangen! De peak eet je op — peddel wijd eromheen, door het kanaal.',
    tipDuck: 'Schone duck dive. Beheer jezelf door het witwater. +50',
    tipRest: 'Energie laag — rust in het kanaal, laat de stroming helpen.',
    win: 'Je bent in de lineup!', winSub: 'Dichtst bij de peak heeft voorrang — en jij kent de weg naar buiten.',
    washbacks: 'Teruggespoeld', ducks: 'Schone duck dives',
  },
};

function freshState(): GameState {
  return {
    x: BEACH + 30, y: H * 0.52, vx: 0, vy: 0,
    stamina: 100, score: 0, time: 0,
    waves: [], nextWave: 1.2, setCount: 0,
    duckUntil: 0, duckCooldown: 0, invulnUntil: 0,
    channelFound: false, washbacks: 0, cleanDucks: 0,
    tip: '', tipUntil: 0, paddlePhase: 0,
  };
}

export function PaddleOutGame() {
  const { lang } = useLanguage();
  const s = STR[lang] ?? STR.en;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<GameState>(freshState());
  const keysRef = useRef({ paddle: false, up: false, down: false });
  const phaseRef = useRef<Phase>('ready');
  const [phase, setPhase] = useState<Phase>('ready');
  const [hud, setHud] = useState({ score: 0, stamina: 100, time: 0, tip: '' });
  const [final, setFinal] = useState({ score: 0, time: 0, washbacks: 0, ducks: 0 });
  const reduced = useRef(false);

  const setPhaseBoth = (p: Phase) => { phaseRef.current = p; setPhase(p); };

  const start = useCallback(() => {
    stateRef.current = freshState();
    setPhaseBoth('playing');
  }, []);

  const duck = useCallback(() => {
    const g = stateRef.current;
    if (phaseRef.current !== 'playing') return;
    if (g.time < g.duckCooldown || g.stamina < 6) return;
    g.duckUntil = g.time + 0.55;
    g.duckCooldown = g.time + 1.1;
    g.stamina = Math.max(0, g.stamina - 6);
  }, []);

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'd') keysRef.current.paddle = true;
      if (e.key === 'ArrowUp' || e.key === 'w') { keysRef.current.up = true; e.preventDefault(); }
      if (e.key === 'ArrowDown' || e.key === 's') { keysRef.current.down = true; e.preventDefault(); }
      if (e.key === ' ') { duck(); e.preventDefault(); }
      if (e.key === 'Enter' && phaseRef.current !== 'playing') start();
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'd') keysRef.current.paddle = false;
      if (e.key === 'ArrowUp' || e.key === 'w') keysRef.current.up = false;
      if (e.key === 'ArrowDown' || e.key === 's') keysRef.current.down = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, [duck, start]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let hudTick = 0;

    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const g = stateRef.current;
      const playing = phaseRef.current === 'playing';

      if (playing) {
        g.time += dt;
        const inChannel = g.y > H * CHANNEL_Y;
        const inPeak = g.y < H * PEAK_Y;
        const ducking = g.time < g.duckUntil;

        // Paddle + angle
        const k = keysRef.current;
        if (k.paddle && !ducking) {
          const power = g.stamina > 0 ? 150 : 55;
          g.vx += power * dt * 2.2;
          g.stamina = Math.max(0, g.stamina - dt * 7);
          g.paddlePhase += dt * 10;
        }
        if (k.up) g.vy -= 340 * dt;
        if (k.down) g.vy += 340 * dt;

        // Channel current: gentle push out + drift toward lineup lane
        if (inChannel && g.x > BEACH + 60) {
          g.vx += 26 * dt;
          g.stamina = Math.min(100, g.stamina + dt * 5);
          if (!g.channelFound) {
            g.channelFound = true;
            g.score += 150;
            g.tip = s.tipChannel; g.tipUntil = g.time + 4;
          }
        }
        if (!k.paddle && !inPeak) g.stamina = Math.min(100, g.stamina + dt * 3);
        if (g.stamina <= 12 && g.time > g.tipUntil) { g.tip = s.tipRest; g.tipUntil = g.time + 3; }

        // Drag + integrate
        g.vx *= Math.pow(0.35, dt);
        g.vy *= Math.pow(0.12, dt);
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        g.x = Math.max(BEACH + 16, Math.min(W - 30, g.x));
        g.y = Math.max(46, Math.min(H - 40, g.y));

        // Sets: wave bands roll shoreward, strong at peak, weak in channel
        g.nextWave -= dt;
        if (g.nextWave <= 0) {
          g.setCount += 1;
          const inSet = g.setCount % 4 !== 0; // lull every 4th
          g.waves.push({ x: W + 40, speed: 105 + Math.random() * 35, hit: false, scored: false });
          g.nextWave = inSet ? 2.1 + Math.random() * 0.9 : 4.2;
        }
        for (const w of g.waves) {
          w.x -= w.speed * dt;
          const near = Math.abs(w.x - g.x) < 26;
          if (near && !w.hit && g.time > g.invulnUntil) {
            const strength = inPeak ? 1 : inChannel ? 0.18 : 0.55;
            if (ducking && strength > 0.3) {
              w.hit = true; w.scored = true;
              g.cleanDucks += 1; g.score += 50;
              g.tip = s.tipDuck; g.tipUntil = g.time + 2.6;
            } else if (!ducking && strength > 0.3) {
              w.hit = true;
              g.washbacks += 1;
              g.vx = -190 * strength;
              g.stamina = Math.max(0, g.stamina - 14 * strength);
              g.invulnUntil = g.time + 1.2;
              g.tip = s.tipInside; g.tipUntil = g.time + 3.4;
            }
          }
        }
        g.waves = g.waves.filter((w) => w.x > BEACH - 60);

        // Win: reach the lineup lane
        if (g.x >= LINEUP_X) {
          const timeBonus = Math.max(0, Math.round(600 - g.time * 8));
          g.score += 500 + timeBonus + Math.round(g.stamina * 2);
          setFinal({ score: g.score, time: g.time, washbacks: g.washbacks, ducks: g.cleanDucks });
          setPhaseBoth('won');
        }

        hudTick += dt;
        if (hudTick > 0.12) {
          hudTick = 0;
          setHud({
            score: g.score, stamina: Math.round(g.stamina), time: Math.floor(g.time),
            tip: g.time < g.tipUntil ? g.tip : '',
          });
        }
      }

      draw(canvasRef.current, g, s, phaseRef.current, reduced.current, now / 1000);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const hold = (key: 'paddle' | 'up' | 'down') => ({
    onPointerDown: (e: React.PointerEvent) => { e.preventDefault(); keysRef.current[key] = true; },
    onPointerUp: () => { keysRef.current[key] = false; },
    onPointerLeave: () => { keysRef.current[key] = false; },
    onPointerCancel: () => { keysRef.current[key] = false; },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  return (
    <main className="mx-auto max-w-5xl px-4 pb-16 pt-24">
      <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-primary">
        <Waves className="h-4 w-4" /> {s.level}
      </p>
      <h1 className="mt-1 text-4xl font-extrabold leading-tight sm:text-5xl">{s.title}</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{s.intro}</p>

      <div className="relative mt-6 overflow-hidden rounded-3xl shadow-lg ring-1 ring-black/5">
        <canvas ref={canvasRef} width={W} height={H} className="block aspect-[16/9] w-full touch-none select-none" aria-label={s.title} />
        {phase !== 'playing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-teal-950/45 p-6 text-center text-white backdrop-blur-[2px]">
            {phase === 'won' ? (
              <>
                <Trophy className="h-10 w-10 text-amber-300" />
                <p className="mt-2 text-3xl font-extrabold">{s.win}</p>
                <p className="mt-1 max-w-md text-white/85">{s.winSub}</p>
                <p className="mt-4 text-5xl font-extrabold tabular-nums">{final.score}</p>
                <p className="mt-1 text-sm text-white/80">
                  {s.time} {Math.floor(final.time)}s · {s.ducks} {final.ducks} · {s.washbacks} {final.washbacks}
                </p>
              </>
            ) : (
              <p className="max-w-md text-lg font-semibold">{s.intro}</p>
            )}
            <button
              type="button" onClick={start}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-300 via-teal-300 to-cyan-400 px-6 py-3 font-bold text-teal-950 shadow-lg transition active:scale-95"
            >
              {phase === 'won' ? <RotateCcw className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              {phase === 'won' ? s.again : s.start}
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold">
        <span>{s.score} <span className="tabular-nums text-primary">{hud.score}</span></span>
        <span className="flex items-center gap-2">{s.stamina}
          <span className="h-2.5 w-28 overflow-hidden rounded-full bg-muted">
            <span className={`block h-full rounded-full transition-all ${hud.stamina > 30 ? 'bg-gradient-to-r from-emerald-300 to-cyan-400' : 'bg-amber-400'}`} style={{ width: `${hud.stamina}%` }} />
          </span>
        </span>
        <span>{s.time} <span className="tabular-nums">{hud.time}s</span></span>
      </div>
      <p className="mt-2 min-h-6 text-sm font-medium text-teal-700 dark:text-teal-300" role="status">{hud.tip}</p>

      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="flex flex-col gap-2">
          <button type="button" aria-label={s.up} {...hold('up')} className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-300/70 via-teal-300/70 to-cyan-400/70 text-teal-950 shadow backdrop-blur transition active:scale-95">
            <ChevronUp className="h-7 w-7" />
          </button>
          <button type="button" aria-label={s.down} {...hold('down')} className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-300/70 via-teal-300/70 to-cyan-400/70 text-teal-950 shadow backdrop-blur transition active:scale-95">
            <ChevronDown className="h-7 w-7" />
          </button>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={duck} className="h-16 rounded-2xl border-2 border-pink-400/70 px-5 font-bold text-pink-600 shadow-sm transition active:scale-95 dark:text-pink-300">
            {s.duck}
          </button>
          <button type="button" {...hold('paddle')} className="h-16 rounded-2xl bg-gradient-to-br from-emerald-300 via-teal-300 to-cyan-400 px-7 text-lg font-extrabold text-teal-950 shadow transition active:scale-95">
            {s.paddle}
          </button>
        </div>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{s.controls}</p>
    </main>
  );
}

function draw(
  canvas: HTMLCanvasElement | null, g: GameState,
  s: Record<string, string>, phase: Phase, reduced: boolean, t: number,
) {
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;

  // Ocean gradient: deep at lineup, turquoise inside
  const ocean = ctx.createLinearGradient(BEACH, 0, W, 0);
  ocean.addColorStop(0, '#67e8f9');
  ocean.addColorStop(0.45, '#22d3ee');
  ocean.addColorStop(1, '#0e7490');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, W, H);

  // Channel lane (calm, mint) + peak zone tint
  ctx.fillStyle = 'rgba(167,243,208,0.35)';
  ctx.fillRect(BEACH, H * CHANNEL_Y, W - BEACH, H * (1 - CHANNEL_Y));
  ctx.fillStyle = 'rgba(236,72,153,0.10)';
  ctx.fillRect(BEACH, 0, W - BEACH, H * PEAK_Y);

  // Current arrows in channel
  ctx.fillStyle = 'rgba(6,95,70,0.45)';
  ctx.font = 'bold 20px system-ui';
  const drift = reduced ? 0 : (t * 30) % 90;
  for (let x = BEACH + 60 + drift; x < W - 40; x += 90) {
    ctx.fillText('››', x, H * 0.82);
  }

  // Beach
  const sand = ctx.createLinearGradient(0, 0, BEACH, 0);
  sand.addColorStop(0, '#fde68a');
  sand.addColorStop(1, '#fef3c7');
  ctx.fillStyle = sand;
  ctx.fillRect(0, 0, BEACH, H);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const foam = reduced ? 0 : Math.sin(t * 1.6) * 6;
  ctx.fillRect(BEACH - 8 + foam, 0, 10, H);

  // Lineup zone
  ctx.fillStyle = 'rgba(251,191,36,0.25)';
  ctx.fillRect(LINEUP_X, 0, W - LINEUP_X, H);
  ctx.strokeStyle = 'rgba(251,191,36,0.9)';
  ctx.setLineDash([8, 8]);
  ctx.beginPath(); ctx.moveTo(LINEUP_X, 0); ctx.lineTo(LINEUP_X, H); ctx.stroke();
  ctx.setLineDash([]);

  // Labels
  ctx.font = '800 15px system-ui';
  ctx.fillStyle = 'rgba(131,24,67,0.75)';
  ctx.fillText(s.peak, BEACH + 18, 30);
  ctx.fillStyle = 'rgba(6,95,70,0.8)';
  ctx.fillText(s.channel, BEACH + 18, H - 18);
  ctx.fillStyle = 'rgba(146,64,14,0.9)';
  ctx.fillText(s.lineup, LINEUP_X + 8, 30);
  ctx.save();
  ctx.translate(26, H / 2); ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(146,64,14,0.75)';
  ctx.fillText(s.beach, 0, 0);
  ctx.restore();

  // Waves: whitewater bands, tall at peak, fading through channel
  for (const w of g.waves) {
    for (let y = 0; y < H; y += 14) {
      const frac = y / H;
      const strength = frac < PEAK_Y ? 1 : frac > CHANNEL_Y ? 0.15 : 0.55;
      const wobble = reduced ? 0 : Math.sin(t * 4 + y * 0.05) * 5;
      ctx.fillStyle = `rgba(255,255,255,${0.25 + strength * 0.65})`;
      const width = 12 + strength * 30;
      ctx.beginPath();
      ctx.ellipse(w.x + wobble, y + 7, width / 2, 9 + strength * 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Crest line at peak
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w.x + 16, 0);
    ctx.lineTo(w.x + 16, H * PEAK_Y);
    ctx.stroke();
  }

  // Waiting surfers in lineup (dots on boards)
  for (const [lx, ly] of [[895, 120], [915, 210], [890, 300]] as const) {
    drawSurfer(ctx, lx, ly, 0.8, false, t, reduced);
  }

  // Player
  const ducking = phase === 'playing' && g.time < g.duckUntil;
  const bob = reduced ? 0 : Math.sin(t * 2.4) * 3;
  drawSurfer(ctx, g.x, g.y + bob, 1.25, ducking, g.paddlePhase, reduced, true);
}

function drawSurfer(
  ctx: CanvasRenderingContext2D, x: number, y: number, scale: number,
  ducking: boolean, phase: number, reduced: boolean, player = false,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (ducking) ctx.globalAlpha = 0.55;
  const sink = ducking ? 7 : 0;
  // Board
  ctx.fillStyle = player ? '#ec4899' : '#f8fafc';
  ctx.beginPath();
  ctx.ellipse(0, 6 + sink, 30, 6, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = player ? '#a855f7' : '#94a3b8';
  ctx.beginPath();
  ctx.ellipse(24, 4 + sink, 8, 4.5, -0.2, 0, Math.PI * 2);
  ctx.fill();
  // Body prone
  ctx.strokeStyle = '#0f766e';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, 2 + sink);
  ctx.quadraticCurveTo(2, -4 + sink, 14, -2 + sink);
  ctx.stroke();
  // Paddle arm
  const arm = reduced ? 0 : Math.sin(phase) * 9;
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(8, -2 + sink);
  ctx.lineTo(14 + arm, 8 + sink);
  ctx.stroke();
  // Head
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.arc(19, -7 + sink, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.arc(18, -9.5 + sink, 6, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
