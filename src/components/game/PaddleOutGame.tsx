'use client';

/**
 * Paddle Out — Level 1: Point Break (Luis, 2027-01-01).
 * Vertical: beach at the BOTTOM, lineup at the TOP, paddle UP/out.
 * Peak breaks on the left, channel runs calm on the right, sets roll
 * shoreward (down toward the beach). The board turns toward movement;
 * every move is paddling; the kick is a stamina-costing boost.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Footprints, Gamepad2, Maximize2, Minimize2, Play, RotateCcw, Trophy, Waves } from 'lucide-react';
import { useLanguage, type Lang } from '@/lib/i18n';

const W = 720;
const H = 960;
const BEACH_H = 110; // sand at bottom
const LINEUP_Y = 118; // reach above here to win
const PEAK_X = 0.46; // left of this fraction: breaking zone (harder, Luis)
const CHANNEL_X = 0.68; // right: narrower calm channel
const KICK_COST = 15;
const KICK_COOLDOWN = 3.2;

type Phase = 'ready' | 'playing' | 'won' | 'out';
interface Wave { y: number; speed: number; hit: boolean }
interface Particle { x: number; y: number; vx: number; vy: number; r: number; life: number; max: number }
interface GameState {
  x: number; y: number; vx: number; vy: number; heading: number;
  stamina: number; score: number; time: number;
  waves: Wave[]; nextWave: number; setCount: number;
  duckUntil: number; duckCooldown: number; invulnUntil: number;
  kickUntil: number; kickCooldown: number; kickUsed: boolean;
  channelFound: boolean; washbacks: number; cleanDucks: number;
  tip: string; tipUntil: number; paddlePhase: number; moving: boolean; particles: Particle[];
}

const STR: Record<Lang, Record<string, string>> = {
  en: {
    title: 'Paddle Out', level: 'Level 1 · Point break',
    intro: 'Read the break first: the peak breaks on the left, the channel runs calm on the right. Paddle up and wide, find the channel, reach the lineup at the top.',
    start: 'Paddle out', again: 'Play again', score: 'Score', stamina: 'Stamina', time: 'Time',
    paddle: 'Paddle', duck: 'Duck dive', up: 'Angle up', down: 'Angle down',
    controls: 'Arrows/WASD steer + paddle · Space duck dive · Shift/K kick boost · Gamepad: stick steer, A paddle, B duck, Y/RT kick',
    peak: 'PEAK', channel: 'CHANNEL', lineup: 'LINEUP', beach: 'BEACH',
    tipChannel: 'You found the channel — deeper water, waves don\'t break here. The calm way out. +150',
    tipInside: 'Caught inside! The peak will eat you — paddle wide, around it, through the channel.',
    tipDuck: 'Clean duck dive. Manage yourself through the whitewater. +50',
    tipRest: 'Stamina low — rest in the channel, let the current help you.',
    win: 'You made the lineup!', winSub: 'Closest to the peak has priority — and now you know the way out.',
    washbacks: 'Wash-backs', ducks: 'Clean duck dives',
    kick: 'Kick', tipKick: 'The kick — surfing\'s hidden gem. A little leg kick, core engaged, posture straight: free boost. It costs energy, so save it for when it counts.', pad: 'Controller connected', left: 'Steer left', right: 'Steer right',
    fullscreen: 'Fullscreen', exitFullscreen: 'Exit fullscreen', out: 'Out of stamina', outSub: 'The ocean wins this round. Rest in the channel, let the current help, and save the kick for when it counts.', low: 'Low stamina!',
  },
  fr: {
    title: 'Paddle Out', level: 'Niveau 1 · Point break',
    intro: 'Lis le spot d\'abord : le pic casse à gauche, le chenal coule calme à droite. Rame vers le haut, large, trouve le chenal, rejoins le lineup.',
    start: 'Ramer', again: 'Rejouer', score: 'Score', stamina: 'Énergie', time: 'Temps',
    paddle: 'Ramer', duck: 'Canard', up: 'Monter', down: 'Descendre',
    controls: 'Flèches/WASD diriger + ramer · Espace canard · Maj/K coup de pied · Manette : stick, A ramer, B canard, Y/RT pied',
    peak: 'PIC', channel: 'CHENAL', lineup: 'LINEUP', beach: 'PLAGE',
    tipChannel: 'Tu as trouvé le chenal — eau profonde, les vagues n\'y cassent pas. La sortie calme. +150',
    tipInside: 'Pris à l\'intérieur ! Le pic va te manger — rame large, contourne-le par le chenal.',
    tipDuck: 'Canard propre. Gère-toi dans la mousse. +50',
    tipRest: 'Énergie basse — repose-toi dans le chenal, laisse le courant t\'aider.',
    win: 'Tu es au lineup !', winSub: 'Le plus près du pic a priorité — et tu connais la sortie.',
    washbacks: 'Retours mousse', ducks: 'Canards propres',
    kick: 'Pied', tipKick: 'Le coup de pied — le secret caché. Petit coup de jambes, gainage, posture droite : boost gratuit. Il coûte de l\'énergie, garde-le pour le bon moment.', pad: 'Manette connectée', left: 'Tourner à gauche', right: 'Tourner à droite',
    fullscreen: 'Plein écran', exitFullscreen: 'Quitter le plein écran', out: 'Plus d\'énergie', outSub: 'L\'océan gagne cette manche. Repose-toi dans le chenal, laisse le courant aider, et garde le coup de pied pour le bon moment.', low: 'Énergie basse !',
  },
  es: {
    title: 'Paddle Out', level: 'Nivel 1 · Point break',
    intro: 'Lee la rompiente: el pico rompe a la izquierda, el canal corre tranquilo a la derecha. Rema hacia arriba, amplio, encuentra el canal, llega al lineup.',
    start: 'Remar', again: 'Jugar otra vez', score: 'Puntos', stamina: 'Energía', time: 'Tiempo',
    paddle: 'Remar', duck: 'Pato', up: 'Subir', down: 'Bajar',
    controls: 'Flechas/WASD dirigir + remar · Espacio pato · Shift/K patada · Mando: stick, A remar, B pato, Y/RT patada',
    peak: 'PICO', channel: 'CANAL', lineup: 'LINEUP', beach: 'PLAYA',
    tipChannel: 'Encontraste el canal — agua profunda, ahí no rompen las olas. La salida tranquila. +150',
    tipInside: '¡Atrapado adentro! El pico te va a comer — rema amplio, rodéalo por el canal.',
    tipDuck: 'Pato limpio. Contrólate en la espuma. +50',
    tipRest: 'Energía baja — descansa en el canal, deja que la corriente ayude.',
    win: '¡Llegaste al lineup!', winSub: 'El más cerca del pico tiene prioridad — y ya conoces la salida.',
    washbacks: 'Lavadas', ducks: 'Patos limpios',
    kick: 'Patada', tipKick: 'La patada — la joya escondida. Pequeña patada, core activo, postura recta: impulso extra. Cuesta energía, guárdala para cuando cuenta.', pad: 'Mando conectado', left: 'Girar a la izquierda', right: 'Girar a la derecha',
    fullscreen: 'Pantalla completa', exitFullscreen: 'Salir de pantalla completa', out: 'Sin energía', outSub: 'El océano gana esta ronda. Descansa en el canal, deja que la corriente ayude y guarda la patada para cuando cuenta.', low: '¡Energía baja!',
  },
  pt: {
    title: 'Paddle Out', level: 'Nível 1 · Point break',
    intro: 'Lê a rebentação: o pico parte à esquerda, o canal corre calmo à direita. Rema para cima, largo, encontra o canal, chega ao lineup.',
    start: 'Remar', again: 'Jogar outra vez', score: 'Pontos', stamina: 'Energia', time: 'Tempo',
    paddle: 'Remar', duck: 'Mergulho', up: 'Subir', down: 'Descer',
    controls: 'Setas/WASD dirigir + remar · Espaço mergulho · Shift/K pontapé · Comando: stick, A remar, B mergulho, Y/RT pontapé',
    peak: 'PICO', channel: 'CANAL', lineup: 'LINEUP', beach: 'PRAIA',
    tipChannel: 'Encontraste o canal — água profunda, as ondas não partem aqui. A saída calma. +150',
    tipInside: 'Apanhado lá dentro! O pico vai comer-te — rema largo, contorna pelo canal.',
    tipDuck: 'Mergulho limpo. Gere-te na espuma. +50',
    tipRest: 'Energia baixa — descansa no canal, deixa a corrente ajudar.',
    win: 'Chegaste ao lineup!', winSub: 'O mais perto do pico tem prioridade — e já conheces a saída.',
    washbacks: 'Lavagens', ducks: 'Mergulhos limpos',
    kick: 'Pontapé', tipKick: 'O pontapé — a joia escondida. Pequeno pontapé, core ativo, postura direita: impulso extra. Custa energia, guarda para quando conta.', pad: 'Comando ligado', left: 'Virar à esquerda', right: 'Virar à direita',
    fullscreen: 'Ecrã inteiro', exitFullscreen: 'Sair do ecrã inteiro', out: 'Sem energia', outSub: 'O oceano ganha esta ronda. Descansa no canal, deixa a corrente ajudar e guarda o pontapé para quando conta.', low: 'Energia baixa!',
  },
  de: {
    title: 'Paddle Out', level: 'Level 1 · Point Break',
    intro: 'Lies den Break: Der Peak bricht links, der Kanal läuft ruhig rechts. Paddle nach oben, weit, finde den Kanal, erreiche das Lineup.',
    start: 'Rauspaddeln', again: 'Nochmal', score: 'Punkte', stamina: 'Kraft', time: 'Zeit',
    paddle: 'Paddeln', duck: 'Duck Dive', up: 'Hoch', down: 'Runter',
    controls: 'Pfeile/WASD steuern + paddeln · Leertaste Duck Dive · Shift/K Kick · Gamepad: Stick, A paddeln, B Duck, Y/RT Kick',
    peak: 'PEAK', channel: 'KANAL', lineup: 'LINEUP', beach: 'STRAND',
    tipChannel: 'Du hast den Kanal gefunden — tiefes Wasser, hier brechen keine Wellen. Der ruhige Weg raus. +150',
    tipInside: 'Innen gefangen! Der Peak frisst dich — paddle weit herum, durch den Kanal.',
    tipDuck: 'Sauberer Duck Dive. Bring dich ruhig durchs Weißwasser. +50',
    tipRest: 'Kraft niedrig — ruh dich im Kanal aus, lass die Strömung helfen.',
    win: 'Du bist im Lineup!', winSub: 'Am nächsten zum Peak hat Vorfahrt — und du kennst den Weg raus.',
    washbacks: 'Zurückgespült', ducks: 'Saubere Duck Dives',
    kick: 'Kick', tipKick: 'Der Kick — das versteckte Juwel. Kleiner Beinkick, Core an, Haltung gerade: Extra-Schub. Kostet Kraft, spar ihn für den Moment.', pad: 'Gamepad verbunden', left: 'Links steuern', right: 'Rechts steuern',
    fullscreen: 'Vollbild', exitFullscreen: 'Vollbild beenden', out: 'Kraft leer', outSub: 'Der Ozean gewinnt diese Runde. Ruh dich im Kanal aus, lass die Strömung helfen und spar den Kick für den Moment.', low: 'Kraft niedrig!',
  },
  it: {
    title: 'Paddle Out', level: 'Livello 1 · Point break',
    intro: 'Leggi lo spot: il picco rompe a sinistra, il canale scorre calmo a destra. Rema in alto, largo, trova il canale, raggiungi la lineup.',
    start: 'Rema fuori', again: 'Gioca ancora', score: 'Punti', stamina: 'Energia', time: 'Tempo',
    paddle: 'Rema', duck: 'Anatra', up: 'Su', down: 'Giù',
    controls: 'Frecce/WASD sterza + rema · Spazio anatra · Shift/K calcio · Controller: stick, A rema, B anatra, Y/RT calcio',
    peak: 'PICCO', channel: 'CANALE', lineup: 'LINEUP', beach: 'SPIAGGIA',
    tipChannel: 'Hai trovato il canale — acqua profonda, qui le onde non rompono. L\'uscita calma. +150',
    tipInside: 'Preso dentro! Il picco ti mangia — rema largo, giralo dal canale.',
    tipDuck: 'Anatra pulita. Gestisciti nella schiuma. +50',
    tipRest: 'Energia bassa — riposa nel canale, lascia che la corrente aiuti.',
    win: 'Sei in lineup!', winSub: 'Chi è più vicino al picco ha priorità — e ora conosci l\'uscita.',
    washbacks: 'Risciacqui', ducks: 'Anatre pulite',
    kick: 'Calcio', tipKick: 'Il calcio — la gemma nascosta. Piccolo calcio, core attivo, postura dritta: spinta extra. Costa energia, conservalo per quando conta.', pad: 'Controller connesso', left: 'Sterza a sinistra', right: 'Sterza a destra',
    fullscreen: 'Schermo intero', exitFullscreen: 'Esci da schermo intero', out: 'Energia finita', outSub: 'L\'oceano vince questo round. Riposa nel canale, lascia che la corrente aiuti e conserva il calcio per quando conta.', low: 'Energia bassa!',
  },
  nl: {
    title: 'Paddle Out', level: 'Level 1 · Point break',
    intro: 'Lees de break: de peak breekt links, het kanaal loopt rustig rechts. Peddel omhoog, wijd, vind het kanaal, bereik de lineup.',
    start: 'Peddel uit', again: 'Opnieuw', score: 'Score', stamina: 'Energie', time: 'Tijd',
    paddle: 'Peddelen', duck: 'Duck dive', up: 'Omhoog', down: 'Omlaag',
    controls: 'Pijlen/WASD sturen + peddelen · Spatie duck dive · Shift/K kick · Gamepad: stick, A peddelen, B duck, Y/RT kick',
    peak: 'PEAK', channel: 'KANAAL', lineup: 'LINEUP', beach: 'STRAND',
    tipChannel: 'Je vond het kanaal — diep water, golven breken hier niet. De rustige weg naar buiten. +150',
    tipInside: 'Binnen gevangen! De peak eet je op — peddel wijd eromheen, door het kanaal.',
    tipDuck: 'Schone duck dive. Beheer jezelf door het witwater. +50',
    tipRest: 'Energie laag — rust in het kanaal, laat de stroming helpen.',
    win: 'Je bent in de lineup!', winSub: 'Dichtst bij de peak heeft voorrang — en jij kent de weg naar buiten.',
    washbacks: 'Teruggespoeld', ducks: 'Schone duck dives',
    kick: 'Kick', tipKick: 'De kick — het verborgen juweel. Kleine beenschop, core aan, houding recht: extra boost. Kost energie, bewaar hem voor het moment.', pad: 'Gamepad verbonden', left: 'Stuur links', right: 'Stuur rechts',
    fullscreen: 'Volledig scherm', exitFullscreen: 'Volledig scherm verlaten', out: 'Energie op', outSub: 'De oceaan wint deze ronde. Rust in het kanaal, laat de stroming helpen en bewaar de kick voor het moment.', low: 'Energie laag!',
  },
};

function freshState(): GameState {
  return {
    x: W * 0.52, y: H - BEACH_H - 40, vx: 0, vy: 0, heading: -Math.PI / 2,
    stamina: 100, score: 0, time: 0,
    waves: [], nextWave: 1.2, setCount: 0,
    duckUntil: 0, duckCooldown: 0, invulnUntil: 0,
    kickUntil: 0, kickCooldown: 0, kickUsed: false,
    channelFound: false, washbacks: 0, cleanDucks: 0,
    tip: '', tipUntil: 0, paddlePhase: 0, moving: false, particles: [],
  };
}

const angDiff = (a: number, b: number) => {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
};

export function PaddleOutGame() {
  const { lang } = useLanguage();
  const s = STR[lang] ?? STR.en;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const paddlePointers = useRef(new Set<number>());
  const steerPointers = useRef(new Map<number, number>());
  const [isFs, setIsFs] = useState(false);
  const [pseudoFs, setPseudoFs] = useState(false);
  const stateRef = useRef<GameState>(freshState());
  const viewWRef = useRef(W);
  // desired direction vector (keyboard/touch/gamepad merged each frame)
  const inputRef = useRef({ dx: 0, dy: 0, paddle: false, steer: 0 });
  const keysRef = useRef(new Set<string>());
  const touchRef = useRef({ paddle: false, steer: 0 });
  const padPrevRef = useRef<boolean[]>([]);
  const phaseRef = useRef<Phase>('ready');
  const [phase, setPhase] = useState<Phase>('ready');
  const [padName, setPadName] = useState('');
  const [paddleHeld, setPaddleHeld] = useState(false);
  const [steerHeld, setSteerHeld] = useState(0);
  const padPaddleLatch = useRef(false); // ignore a gamepad A/X still held from starting until released
  const [hud, setHud] = useState({ score: 0, stamina: 100, time: 0, tip: '', kickReady: true, paddleActive: false });
  const [final, setFinal] = useState({ score: 0, time: 0, washbacks: 0, ducks: 0 });
  const reduced = useRef(false);

  const setPhaseBoth = (p: Phase) => { phaseRef.current = p; setPhase(p); };
  const fullscreenActive = isFs || pseudoFs;
  // Paddle thrust must NEVER stick: every release path funnels through here.
  const syncTouch = useCallback(() => {
    // Steer alone only turns the board — paddle thrust needs the Paddle button itself.
    touchRef.current.paddle = paddlePointers.current.size > 0;
    const dirs = Array.from(steerPointers.current.values());
    touchRef.current.steer = dirs.length ? dirs[dirs.length - 1] : 0;
    setPaddleHeld(paddlePointers.current.size > 0);
    setSteerHeld(touchRef.current.steer);
  }, []);
  const clearAllInput = useCallback(() => {
    paddlePointers.current.clear();
    steerPointers.current.clear();
    keysRef.current.clear();
    touchRef.current = { paddle: false, steer: 0 };
    inputRef.current = { dx: 0, dy: 0, paddle: false, steer: 0 };
    setPaddleHeld(false);
    setSteerHeld(0);
    setHud((h) => (h.paddleActive ? { ...h, paddleActive: false } : h));
  }, []);
  const toggleFullscreen = useCallback(async () => {
    clearAllInput();
    try {
      if (document.fullscreenElement) { await document.exitFullscreen(); return; }
      if (pseudoFs) { setPseudoFs(false); return; }
      const el = containerRef.current;
      if (el?.requestFullscreen) await el.requestFullscreen();
      else setPseudoFs(true); // iPad Safari fallback: maximized fixed layout
    } catch { setPseudoFs(true); }
  }, [pseudoFs, clearAllInput]);
  useEffect(() => {
    const onFs = () => { clearAllInput(); setIsFs(!!document.fullscreenElement); };
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, [clearAllInput]);
  const start = useCallback(() => { clearAllInput(); padPaddleLatch.current = Array.from(navigator.getGamepads?.() ?? []).some((pad) => pad && (pad.buttons[0]?.pressed || pad.buttons[2]?.pressed)); stateRef.current = freshState(); setPhaseBoth('playing'); }, [clearAllInput]);

  const duck = useCallback(() => {
    const g = stateRef.current;
    if (phaseRef.current !== 'playing') return;
    if (g.time < g.duckCooldown || g.stamina < 8) return;
    g.duckUntil = g.time + 0.55;
    g.duckCooldown = g.time + 1.1;
    g.stamina = Math.max(0, g.stamina - 8);
  }, []);

  const kick = useCallback(() => {
    const g = stateRef.current;
    if (phaseRef.current !== 'playing') return;
    if (g.time < g.kickCooldown || g.stamina < KICK_COST) return;
    g.kickUntil = g.time + 0.45;
    g.kickCooldown = g.time + KICK_COOLDOWN;
    g.stamina = Math.max(0, g.stamina - KICK_COST);
    // propulsion along heading — the hidden-gem boost
    g.vx += Math.cos(g.heading) * 240;
    g.vy += Math.sin(g.heading) * 240;
    if (!g.kickUsed) {
      g.kickUsed = true;
      g.tip = s.tipKick; g.tipUntil = g.time + 4.5;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
      if (k === ' ') { duck(); return; }
      if (k === 'shift' || k === 'k') { kick(); return; }
      if (k === 'escape') setPseudoFs(false);
      if (k === 'enter' && phaseRef.current !== 'playing') { start(); return; }
      keysRef.current.add(k);
    };
    const up = (e: KeyboardEvent) => keysRef.current.delete(e.key.toLowerCase());
    const padOn = (e: GamepadEvent) => setPadName(e.gamepad.id.slice(0, 42));
    const padOff = () => { clearAllInput(); setPadName(''); };
    const onBlur = () => clearAllInput();
    const onVis = () => { if (document.hidden) clearAllInput(); };
    const onPointerRelease = (e: PointerEvent) => {
      if (paddlePointers.current.delete(e.pointerId) || steerPointers.current.delete(e.pointerId)) syncTouch();
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('gamepadconnected', padOn);
    window.addEventListener('gamepaddisconnected', padOff);
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pointerup', onPointerRelease);
    window.addEventListener('pointercancel', onPointerRelease);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('gamepadconnected', padOn);
      window.removeEventListener('gamepaddisconnected', padOff);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pointerup', onPointerRelease);
      window.removeEventListener('pointercancel', onPointerRelease);
    };
  }, [duck, kick, start, clearAllInput, syncTouch]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const fit = () => {
      const r = parent.getBoundingClientRect();
      if (r.width < 10 || r.height < 10) return;
      viewWRef.current = Math.max(500, Math.min(1150, Math.round(H * (r.width / r.height))));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(parent);
    return () => ro.disconnect();
  }, [fullscreenActive]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let hudTick = 0;

    const readInput = () => {
      const keys = keysRef.current;
      let dx = 0; let dy = 0;
      if (keys.has('arrowleft') || keys.has('a')) dx -= 1;
      if (keys.has('arrowright') || keys.has('d')) dx += 1;
      if (keys.has('arrowup') || keys.has('w')) dy -= 1;
      if (keys.has('arrowdown') || keys.has('s')) dy += 1;
      let paddle = touchRef.current.paddle;
      const steer = touchRef.current.steer;

      // Gamepad: left stick / dpad steer+paddle, A/X paddle, B duck, Y/RT kick
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = Array.from(pads).find(Boolean);
      if (pad) {
        const ax = pad.axes[0] ?? 0; const ay = pad.axes[1] ?? 0;
        if (Math.hypot(ax, ay) > 0.28) { dx = ax; dy = ay; }
        const btn = (i: number) => !!pad.buttons[i]?.pressed;
        if (btn(14)) dx = -1; if (btn(15)) dx = 1;
        if (btn(12)) dy = -1; if (btn(13)) dy = 1;
        if (padPaddleLatch.current && !btn(0) && !btn(2)) padPaddleLatch.current = false;
        if ((btn(0) || btn(2)) && !padPaddleLatch.current) paddle = true;
        const prev = padPrevRef.current;
        if (btn(1) && !prev[1]) duck();
        if ((btn(3) || btn(7)) && !(prev[3] || prev[7])) kick();
        if ((btn(0) || btn(9)) && phaseRef.current !== 'playing' && !prev[0]) start();
        padPrevRef.current = pad.buttons.map((b) => b.pressed);
      }
      const len = Math.hypot(dx, dy);
      inputRef.current = {
        dx: len > 0 ? dx / Math.max(1, len) : 0,
        dy: len > 0 ? dy / Math.max(1, len) : 0,
        paddle, steer,
      };
    };

    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const g = stateRef.current;
      readInput();

      if (phaseRef.current === 'playing') {
        g.time += dt;
        const vw = viewWRef.current;
        const inChannel = g.x > vw * CHANNEL_X;
        const inPeak = g.x < vw * PEAK_X;
        const ducking = g.time < g.duckUntil;
        const inp = inputRef.current;
        const wantsMove = (inp.dx !== 0 || inp.dy !== 0 || inp.paddle) && !ducking;

        // Board TURNS toward desired direction (smooth heading)
        if (inp.dx !== 0 || inp.dy !== 0) {
          const desired = Math.atan2(inp.dy, inp.dx);
          const turn = 3.6 * dt;
          g.heading += Math.max(-turn, Math.min(turn, angDiff(desired, g.heading)));
        }
        if (inp.steer !== 0) g.heading += inp.steer * 2.4 * dt;

        // Paddle along heading — every movement is paddling
        g.moving = wantsMove;
        if (wantsMove) {
          const power = g.stamina > 0 ? 350 : 120;
          g.vx += Math.cos(g.heading) * power * dt;
          g.vy += Math.sin(g.heading) * power * dt;
          g.stamina = Math.max(0, g.stamina - dt * 8.5);
        }
        const speed = Math.hypot(g.vx, g.vy);
        if (wantsMove) g.paddlePhase += dt * (6 + speed * 0.045); // arms only while actively paddling, never on glide/wash-back

        // Channel current pushes UP/out + stamina regen
        if (inChannel && g.y < H - BEACH_H - 60) {
          g.vy -= 24 * dt;
          g.vx -= 11 * dt; // channel drift pulls toward the peak — hold your line
          g.stamina = Math.min(100, g.stamina + dt * 4);
          if (!g.channelFound) {
            g.channelFound = true;
            g.score += 150;
            g.tip = s.tipChannel; g.tipUntil = g.time + 4;
          }
        }
        if (!wantsMove && !inPeak) g.stamina = Math.min(100, g.stamina + dt * 2);
        if (g.stamina <= 25 && g.time > g.tipUntil) { g.tip = s.tipRest; g.tipUntil = g.time + 3; }

        g.vx *= Math.pow(0.32, dt);
        g.vy *= Math.pow(0.32, dt);
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        g.x = Math.max(36, Math.min(vw - 36, g.x));
        g.y = Math.max(40, Math.min(H - BEACH_H + 26, g.y));

        // Sets roll shoreward: spawn at top, travel DOWN to beach
        g.nextWave -= dt;
        if (g.nextWave <= 0) {
          g.setCount += 1;
          const inSet = g.setCount % 5 !== 0;
          g.waves.push({ y: -30, speed: 132 + Math.random() * 46, hit: false });
          g.nextWave = inSet ? 1.65 + Math.random() * 0.75 : 3.1;
        }
        for (const w of g.waves) {
          w.y += w.speed * dt;
          const near = Math.abs(w.y - g.y) < 26;
          if (near && !w.hit && g.time > g.invulnUntil) {
            const strength = inPeak ? 1 : inChannel ? 0.18 : 0.55;
            if (ducking && strength > 0.3) {
              w.hit = true;
              g.cleanDucks += 1; g.score += 50;
              g.tip = s.tipDuck; g.tipUntil = g.time + 2.6;
            } else if (!ducking && strength > 0.3) {
              w.hit = true;
              g.washbacks += 1;
              g.vy = 258 * strength; // washed back toward beach
              g.stamina = Math.max(0, g.stamina - 18 * strength);
              g.invulnUntil = g.time + 0.9;
              g.tip = s.tipInside; g.tipUntil = g.time + 3.4;
            }
          }
        }
        g.waves = g.waves.filter((w) => w.y < H - BEACH_H + 70);

        if (g.stamina <= 0) {
          g.stamina = 0;
          clearAllInput(); g.moving = false;
          setFinal({ score: g.score, time: g.time, washbacks: g.washbacks, ducks: g.cleanDucks });
          setPhaseBoth('out');
        } else if (g.y <= LINEUP_Y) {
          const timeBonus = Math.max(0, Math.round(600 - g.time * 8));
          g.score += 500 + timeBonus + Math.round(g.stamina * 2);
          clearAllInput(); g.moving = false;
          setFinal({ score: g.score, time: g.time, washbacks: g.washbacks, ducks: g.cleanDucks });
          setPhaseBoth('won');
        }

        // Spray/foam particles (capped for 60fps)
        if (!reduced.current && g.particles.length < 240) {
          for (const w of g.waves) {
            if (Math.random() < 0.55) g.particles.push({
              x: Math.random() * vw * PEAK_X, y: w.y - 14,
              vx: (Math.random() - 0.5) * 60, vy: -30 - Math.random() * 70,
              r: 2 + Math.random() * 5, life: 0, max: 0.7 + Math.random() * 0.7,
            });
          }
          if (speed > 60 && Math.random() < 0.8) g.particles.push({
            x: g.x - Math.cos(g.heading) * 34, y: g.y - Math.sin(g.heading) * 34,
            vx: -g.vx * 0.25, vy: -g.vy * 0.25 + 24,
            r: 3 + Math.random() * 6, life: 0, max: 0.9,
          });
        }
        for (const pt of g.particles) { pt.life += dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 130 * dt; }
        g.particles = g.particles.filter((pt) => pt.life < pt.max);

        hudTick += dt;
        if (hudTick > 0.12) {
          hudTick = 0;
          setHud({
            score: g.score, stamina: Math.round(g.stamina), time: Math.floor(g.time),
            tip: g.time < g.tipUntil ? g.tip : '',
            kickReady: g.time >= g.kickCooldown && g.stamina >= KICK_COST,
            paddleActive: wantsMove,
          });
        }
      }
      draw(canvasRef.current, g, s, phaseRef.current, reduced.current, now / 1000, viewWRef.current);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const releasePointer = (e: React.PointerEvent) => {
    paddlePointers.current.delete(e.pointerId);
    steerPointers.current.delete(e.pointerId);
    try { if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* already released */ }
    syncTouch();
  };
  const holdPaddle = {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* window release still clears */ }
      paddlePointers.current.add(e.pointerId); syncTouch();
    },
    onPointerUp: releasePointer,
    onPointerCancel: releasePointer,
    onLostPointerCapture: releasePointer,
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  };
  const holdSteer = (dir: number) => ({
    onPointerDown: (e: React.PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* window release still clears */ }
      steerPointers.current.set(e.pointerId, dir); syncTouch();
    },
    onPointerUp: releasePointer,
    onPointerCancel: releasePointer,
    onLostPointerCapture: releasePointer,
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });
  const glass = 'flex items-center justify-center rounded-full border border-white/50 bg-white/25 text-teal-950 shadow-lg backdrop-blur-md transition active:scale-95 active:bg-white/45 touch-none select-none';
  const lowStamina = phase === 'playing' && hud.stamina <= 25;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[70] h-dvh w-full overflow-hidden bg-teal-950"
    >
        <div className="relative h-full w-full overflow-hidden">
          <canvas ref={canvasRef} width={W} height={H} className="block h-full w-full touch-none select-none" aria-label={s.title} />

          {lowStamina && (
            <div aria-hidden className="pointer-events-none absolute inset-0 z-10 animate-pulse shadow-[inset_0_0_70px_22px_rgba(220,38,38,0.45)]" />
          )}

          {/* HUD overlay */}
          <div className="absolute left-3 top-3 z-20 flex items-center gap-3 rounded-full border border-white/40 bg-teal-950/35 px-3.5 py-2 text-sm font-bold text-white backdrop-blur-md">
            <span className="tabular-nums">{s.score} {hud.score}</span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-20 overflow-hidden rounded-full bg-white/30 sm:w-24">
                <span
                  className={`block h-full rounded-full transition-all ${hud.stamina > 25 ? 'bg-gradient-to-r from-emerald-300 to-cyan-400' : 'animate-pulse bg-red-400'}`}
                  style={{ width: `${hud.stamina}%` }}
                />
              </span>
              {lowStamina ? <span className="text-red-200">{s.low}</span> : <span className="sr-only">{s.stamina}</span>}
            </span>
            <span className="tabular-nums">{hud.time}s</span>
          </div>

          <button
            type="button" onClick={toggleFullscreen}
            aria-label={fullscreenActive ? s.exitFullscreen : s.fullscreen}
            title={fullscreenActive ? s.exitFullscreen : s.fullscreen}
            className="absolute right-3 top-3 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-white/50 bg-teal-950/35 text-white shadow-lg backdrop-blur-md transition active:scale-95"
          >
            {fullscreenActive ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
          </button>

          <p className="pointer-events-none absolute left-3 top-[4.25rem] z-20 flex items-center gap-1.5 rounded-full bg-teal-950/30 px-3 py-1 text-xs font-bold uppercase tracking-widest text-white/90 backdrop-blur-md">
            <Waves className="h-3.5 w-3.5" /> {s.title} · {s.level}
          </p>
          {hud.tip && phase === 'playing' && (
            <p role="status" className="absolute left-1/2 top-16 z-20 w-[92%] max-w-md -translate-x-1/2 rounded-2xl border border-white/40 bg-teal-950/45 px-4 py-2 text-center text-sm font-semibold text-white backdrop-blur-md">
              {hud.tip}
            </p>
          )}
          {padName && (
            <p className="absolute bottom-28 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-full bg-teal-950/35 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
              <Gamepad2 className="h-3.5 w-3.5" /> {s.pad}
            </p>
          )}

          {/* iPad touch controls ON the game screen — multi-touch:
              steer with one thumb, hold Paddle with the other */}
          {phase === 'playing' && (
            <>
              <div className="absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-20 flex gap-3">
                <button type="button" aria-label={s.left} aria-pressed={steerHeld === -1} {...holdSteer(-1)} className={`${glass} h-[4.5rem] w-[4.5rem] ${steerHeld === -1 ? 'scale-95 bg-white/55 ring-4 ring-cyan-200/70' : ''}`}>
                  <ChevronLeft className="h-10 w-10" />
                </button>
                <button type="button" aria-label={s.right} aria-pressed={steerHeld === 1} {...holdSteer(1)} className={`${glass} h-[4.5rem] w-[4.5rem] ${steerHeld === 1 ? 'scale-95 bg-white/55 ring-4 ring-cyan-200/70' : ''}`}>
                  <ChevronRight className="h-10 w-10" />
                </button>
              </div>
              <div className="absolute bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-20 flex flex-col items-end gap-3">
                <div className="flex gap-3">
                  <button
                    type="button" onClick={kick} disabled={!hud.kickReady}
                    className="flex h-14 items-center gap-1 rounded-full border-2 border-purple-300/80 bg-purple-500/35 px-4 font-extrabold text-white shadow-lg backdrop-blur-md transition active:scale-95 disabled:opacity-40 touch-none select-none"
                  >
                    <Footprints className="h-5 w-5" /> {s.kick}
                  </button>
                  <button
                    type="button" onClick={duck}
                    className="flex h-14 items-center rounded-full border-2 border-pink-300/80 bg-pink-500/35 px-4 font-extrabold text-white shadow-lg backdrop-blur-md transition active:scale-95 touch-none select-none"
                  >
                    {s.duck}
                  </button>
                </div>
                <button
                  type="button" aria-pressed={paddleHeld || hud.paddleActive} {...holdPaddle}
                  className={`flex h-24 w-24 items-center justify-center rounded-full border-2 text-lg font-extrabold text-teal-950 shadow-xl backdrop-blur-md transition touch-none select-none ${(paddleHeld || hud.paddleActive) ? 'scale-95 border-white bg-gradient-to-br from-emerald-200 via-teal-200 to-cyan-300 ring-4 ring-white/80' : 'border-white/60 bg-gradient-to-br from-emerald-300/80 via-teal-300/80 to-cyan-400/80'}`}
                >
                  {s.paddle}
                </button>
              </div>
            </>
          )}

          {phase !== 'playing' && (
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-teal-950/45 p-6 text-center text-white backdrop-blur-[2px]">
              {phase === 'won' || phase === 'out' ? (
                <>
                  {phase === 'won'
                    ? <Trophy className="h-10 w-10 text-amber-300" />
                    : <Waves className="h-10 w-10 text-cyan-300" />}
                  <p className="mt-2 text-3xl font-extrabold">{phase === 'won' ? s.win : s.out}</p>
                  <p className="mt-1 max-w-md text-white/85">{phase === 'won' ? s.winSub : s.outSub}</p>
                  <p className="mt-4 text-5xl font-extrabold tabular-nums">{final.score}</p>
                  <p className="mt-1 text-sm text-white/80">
                    {s.time} {Math.floor(final.time)}s · {s.ducks} {final.ducks} · {s.washbacks} {final.washbacks}
                  </p>
                </>
              ) : (
                <><p className="text-4xl font-extrabold">{s.title}</p><p className="mt-1 text-sm font-bold uppercase tracking-widest text-cyan-200">{s.level}</p><p className="mt-3 max-w-md text-lg font-semibold">{s.intro}</p></>
              )}
              <button
                type="button" onClick={start}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-300 via-teal-300 to-cyan-400 px-6 py-3 font-bold text-teal-950 shadow-lg transition active:scale-95"
              >
                {phase === 'ready' ? <Play className="h-5 w-5" /> : <RotateCcw className="h-5 w-5" />}
                {phase === 'ready' ? s.start : s.again}
              </button>
            </div>
          )}
        </div>
      <p className="pointer-events-none absolute bottom-1 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap text-[11px] font-medium text-teal-950/70 md:block">{s.controls}</p>
    </div>
  );
}

function draw(
  canvas: HTMLCanvasElement | null, g: GameState,
  s: Record<string, string>, phase: Phase, reduced: boolean, t: number, W: number,
) {
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);

  // Ocean: deep at lineup (top), turquoise inside (bottom)
  const ocean = ctx.createLinearGradient(0, 0, W * 0.35, H - BEACH_H);
  ocean.addColorStop(0, '#083344');
  ocean.addColorStop(0.32, '#0e7490');
  ocean.addColorStop(0.62, '#0891b2');
  ocean.addColorStop(0.85, '#22d3ee');
  ocean.addColorStop(1, '#a5f3fc');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, W, H);
  // Depth patches + sun caustic streaks (deterministic, cheap)
  for (let i = 0; i < 26; i++) {
    const px = ((i * 173) % 100) / 100 * W;
    const py = ((i * 271) % 100) / 100 * (H - BEACH_H);
    const pr = 60 + (i % 5) * 34;
    const rg = ctx.createRadialGradient(px, py, 0, px, py, pr);
    rg.addColorStop(0, i % 3 ? 'rgba(255,255,255,0.07)' : 'rgba(8,47,73,0.13)');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
  }
  if (!reduced) {
    ctx.strokeStyle = 'rgba(255,255,255,0.10)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      const yy = ((i * 97 + t * 22) % (H - BEACH_H));
      const xx = ((i * 211) % 100) / 100 * W;
      ctx.beginPath(); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + 34, yy + 7, xx + 72, yy); ctx.stroke();
    }
  }

  // Peak zone (left) + channel lane (right, calm mint)
  const peakGrad = ctx.createLinearGradient(0, 0, W * PEAK_X, 0);
  peakGrad.addColorStop(0, 'rgba(190,24,93,0.20)');
  peakGrad.addColorStop(1, 'rgba(236,72,153,0.02)');
  ctx.fillStyle = peakGrad;
  ctx.fillRect(0, 0, W * PEAK_X, H - BEACH_H);
  const chanGrad = ctx.createLinearGradient(W * CHANNEL_X, 0, W, 0);
  chanGrad.addColorStop(0, 'rgba(167,243,208,0.10)');
  chanGrad.addColorStop(1, 'rgba(110,231,183,0.42)');
  ctx.fillStyle = chanGrad;
  ctx.fillRect(W * CHANNEL_X, 0, W * (1 - CHANNEL_X), H - BEACH_H);
  // Channel current streaks flowing up/out
  if (!reduced) {
    ctx.strokeStyle = 'rgba(236,253,245,0.45)';
    ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const cx = W * (CHANNEL_X + 0.05 + (i % 3) * 0.09);
      const cy = H - BEACH_H - ((i * 137 + t * 95) % (H - BEACH_H - 80));
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - 5, cy - 42); ctx.stroke();
    }
  }

  // Current arrows in channel pointing UP/out
  ctx.fillStyle = 'rgba(6,95,70,0.5)';
  ctx.font = 'bold 22px system-ui';
  const drift = reduced ? 0 : (t * 34) % 110;
  for (let y = H - BEACH_H - 40 - drift; y > 60; y -= 110) {
    ctx.fillText('⌃⌃', W * 0.79, y);
  }

  // Lineup zone (top)
  ctx.fillStyle = 'rgba(251,191,36,0.25)';
  ctx.fillRect(0, 0, W, LINEUP_Y);
  ctx.strokeStyle = 'rgba(251,191,36,0.9)';
  ctx.setLineDash([8, 8]);
  ctx.beginPath(); ctx.moveTo(0, LINEUP_Y); ctx.lineTo(W, LINEUP_Y); ctx.stroke();
  ctx.setLineDash([]);

  // Beach (bottom)
  const sand = ctx.createLinearGradient(0, H - BEACH_H, 0, H);
  sand.addColorStop(0, '#fff7d6');
  sand.addColorStop(0.35, '#fde68a');
  sand.addColorStop(1, '#f59e0b');
  ctx.fillStyle = sand;
  ctx.fillRect(0, H - BEACH_H, W, BEACH_H);
  // Wet-sand sheen + speckles + footprints
  ctx.fillStyle = 'rgba(217,119,6,0.20)';
  ctx.fillRect(0, H - BEACH_H, W, 26);
  for (let i = 0; i < 130; i++) {
    ctx.fillStyle = i % 4 ? 'rgba(180,83,9,0.28)' : 'rgba(255,255,255,0.55)';
    ctx.fillRect(((i * 167) % 100) / 100 * W, H - BEACH_H + 8 + ((i * 89) % (BEACH_H - 16)), 2.4, 2.4);
  }
  ctx.fillStyle = 'rgba(146,64,14,0.30)';
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.ellipse(W * 0.5 + (i % 2 ? 13 : -13), H - 18 - i * 13, 6, 9, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Animated foam edge (scalloped)
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  const foam = reduced ? 0 : Math.sin(t * 1.6) * 6;
  for (let x = -20; x < W + 20; x += 34) {
    ctx.beginPath();
    ctx.ellipse(x, H - BEACH_H - 2 + foam + (reduced ? 0 : Math.sin(t * 2.2 + x * 0.04) * 3), 24, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Labels
  ctx.font = '800 16px system-ui';
  ctx.fillStyle = 'rgba(131,24,67,0.8)';
  ctx.fillText(s.peak, 18, 150);
  ctx.fillStyle = 'rgba(6,95,70,0.85)';
  ctx.fillText(s.channel, W - 118, 150);
  ctx.fillStyle = 'rgba(146,64,14,0.95)';
  ctx.fillText(s.lineup, 18, 34);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(146,64,14,0.8)';
  ctx.fillText(s.beach, W / 2, H - 42);
  ctx.textAlign = 'left';

  // Waves: glassy face, curling lip, textured whitewater rolling DOWN
  for (const w of g.waves) {
    // Wave face (translucent teal wall above the foam, tallest at peak)
    const face = ctx.createLinearGradient(0, w.y - 74, 0, w.y + 8);
    face.addColorStop(0, 'rgba(8,145,178,0)');
    face.addColorStop(0.75, 'rgba(14,116,144,0.34)');
    face.addColorStop(1, 'rgba(165,243,252,0.55)');
    ctx.fillStyle = face;
    ctx.beginPath();
    ctx.moveTo(0, w.y - 70);
    ctx.lineTo(W * PEAK_X, w.y - 70);
    ctx.lineTo(W * CHANNEL_X, w.y - 26);
    ctx.lineTo(W, w.y - 14);
    ctx.lineTo(W, w.y + 10);
    ctx.lineTo(0, w.y + 10);
    ctx.closePath(); ctx.fill();
    // Whitewater foam texture
    for (let x = 0; x < W; x += 13) {
      const frac = x / W;
      const strength = frac < PEAK_X ? 1 : frac > CHANNEL_X ? 0.15 : 0.55;
      const wobble = reduced ? 0 : Math.sin(t * 4.4 + x * 0.055) * 6;
      const thick = 14 + strength * 40;
      ctx.fillStyle = `rgba(255,255,255,${0.22 + strength * 0.68})`;
      ctx.beginPath();
      ctx.ellipse(x + 7, w.y + wobble, 10 + strength * 8, thick / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      if (strength > 0.5) {
        ctx.fillStyle = 'rgba(207,250,254,0.75)';
        ctx.beginPath();
        ctx.arc(x + 4, w.y - thick / 3 + wobble, 3.6, 0, Math.PI * 2);
        ctx.arc(x + 11, w.y + thick / 4 + wobble, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Curling lip line over the peak + spray glow
    ctx.save();
    ctx.shadowColor = 'rgba(255,255,255,0.95)';
    ctx.shadowBlur = reduced ? 0 : 13;
    ctx.strokeStyle = 'rgba(255,255,255,0.98)';
    ctx.lineWidth = 5.5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, w.y - 20);
    ctx.quadraticCurveTo(W * PEAK_X * 0.55, w.y - 34, W * PEAK_X, w.y - 18);
    ctx.stroke();
    ctx.restore();
  }

  // Spray / wake particles
  for (const pt of g.particles) {
    const a = Math.max(0, 1 - pt.life / pt.max);
    ctx.fillStyle = `rgba(255,255,255,${a * 0.85})`;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r * (1 + pt.life), 0, Math.PI * 2); ctx.fill();
  }

  // Waiting surfers in lineup (facing down toward beach/peak)
  for (const [lx, ly] of [[W * 0.2, 66], [W * 0.46, 50], [W * 0.72, 72], [W * 0.9, 54]] as const) {
    drawSurfer(ctx, lx, ly, Math.PI / 2, 0.8, false, false, t, reduced, false, true);
  }

  const ducking = phase === 'playing' && g.time < g.duckUntil;
  const kicking = phase === 'playing' && g.time < g.kickUntil;
  const bob = reduced ? 0 : Math.sin(t * 2.4) * 3;
  drawSurfer(ctx, g.x, g.y + bob, g.heading, 1.25, ducking, kicking, g.paddlePhase, reduced, true, phase === 'playing' && g.moving);
}

function drawSurfer(
  ctx: CanvasRenderingContext2D, x: number, y: number, heading: number, scale: number,
  ducking: boolean, kicking: boolean, phase: number, reduced: boolean, player = false, paddling = false,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(heading); // nose = local +x; board turns toward movement
  ctx.scale(scale, scale);
  if (ducking) ctx.globalAlpha = 0.55;
  const sink = ducking ? 6 : 0;
  // Kick wake
  if (kicking && !reduced) {
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (const [wx, wy, r] of [[-38, -8, 7], [-46, 4, 9], [-36, 12, 6]] as const) {
      ctx.beginPath(); ctx.arc(wx, wy, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Soft shadow on the water
  ctx.fillStyle = 'rgba(8,47,73,0.30)';
  ctx.beginPath(); ctx.ellipse(3, sink + 7, 34, 9, 0, 0, Math.PI * 2); ctx.fill();
  // Board with gradient + stringer stripe
  const boardGrad = ctx.createLinearGradient(-32, 0, 32, 0);
  if (player) { boardGrad.addColorStop(0, '#db2777'); boardGrad.addColorStop(0.6, '#ec4899'); boardGrad.addColorStop(1, '#f9a8d4'); }
  else { boardGrad.addColorStop(0, '#cbd5e1'); boardGrad.addColorStop(1, '#ffffff'); }
  ctx.fillStyle = boardGrad;
  ctx.beginPath();
  ctx.ellipse(0, sink, 32, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = player ? '#a855f7' : '#94a3b8';
  ctx.beginPath();
  ctx.ellipse(25, sink, 9, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = player ? 'rgba(255,255,255,0.85)' : 'rgba(100,116,139,0.7)';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(-28, sink); ctx.lineTo(30, sink); ctx.stroke();
  // Legs trailing; kick = flutter + straightened posture
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const flutter = kicking && !reduced ? Math.sin(phase * 3.2) * 8 : 0;
  ctx.beginPath(); ctx.moveTo(-14, -3 + sink); ctx.lineTo(-30, -6 + flutter + sink); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14, 3 + sink); ctx.lineTo(-30, 6 - flutter + sink); ctx.stroke();
  // Body prone; kick straightens core/posture (straighter, chest up)
  ctx.strokeStyle = '#0f766e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-16, sink);
  if (kicking) ctx.lineTo(14, sink);
  else ctx.quadraticCurveTo(0, -3 + sink, 14, sink);
  ctx.stroke();
  // Both paddle arms alternating — every movement paddles
  const arm = paddling && !reduced ? Math.sin(phase) * 10 : 0; // arms rest unless actively paddling
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(8, -4 + sink); ctx.lineTo(14 + arm, -13 + sink); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, 4 + sink); ctx.lineTo(14 - arm, 13 + sink); ctx.stroke();
  // Head (up a touch when kicking)
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.arc(20, sink - (kicking ? 2 : 0), 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.arc(18.5, sink - 2 - (kicking ? 2 : 0), 5.5, Math.PI * 0.6, Math.PI * 1.7);
  ctx.fill();
  ctx.restore();
}
