'use client';

/**
 * Paddle Out — Level 1: Point Break (Luis, 2027-01-01).
 * Vertical: beach at the BOTTOM, lineup at the TOP, paddle UP/out.
 * Peak breaks on the left, channel runs calm on the right, sets roll
 * shoreward (down toward the beach). The board turns toward movement;
 * one tap = one alternating arm stroke (pump the button, boom-boom);
 * holding never thrusts. A rider crosses the shoulder down the line
 * with the foam ball behind them. The kick is a stamina-costing boost.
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
interface Rider { x: number; y: number; vx: number; vy: number; hit: boolean; scored: boolean; hue: number; age: number; closest: number }
interface GameState {
  x: number; y: number; vx: number; vy: number; heading: number;
  stamina: number; score: number; time: number;
  waves: Wave[]; nextWave: number; setCount: number;
  duckUntil: number; duckCooldown: number; invulnUntil: number;
  kickUntil: number; kickCooldown: number; kickUsed: boolean;
  channelFound: boolean; washbacks: number; cleanDucks: number;
  tip: string; tipUntil: number; paddlePhase: number; moving: boolean; particles: Particle[];
  strokeArm: number; strokeAt: number; lastStrokeAt: number;
  rider: Rider | null; riderTimer: number; giveways: number; riderCount: number;
}

const STR: Record<Lang, Record<string, string>> = {
  en: {
    title: 'Paddle Out', level: 'Level 1 · Point break',
    intro: 'Read the break first: the peak breaks on the left, the channel runs calm on the right. Paddle up and wide, find the channel, reach the lineup at the top.',
    start: 'Paddle out', again: 'Play again', score: 'Score', stamina: 'Stamina', time: 'Time',
    paddle: 'Tap paddle', duck: 'Duck dive', up: 'Angle up', down: 'Angle down',
    controls: 'Tap Paddle or arrows/WASD — one tap = one arm stroke, pump it boom-boom · ◀ ▶ steer only · Space duck · Shift/K kick · Gamepad: tap A/X/dpad to stroke, stick steers, B duck, Y/RT kick',
    peak: 'PEAK', channel: 'CHANNEL', lineup: 'LINEUP', beach: 'BEACH',
    tipChannel: 'You found the channel — deeper water, waves don\'t break here. The calm way out. +150',
    tipInside: 'Caught inside! The peak will eat you — paddle wide, around it, through the channel.',
    tipDuck: 'Clean duck dive. Manage yourself through the whitewater. +50',
    tipRest: 'Stamina low — rest in the channel, let the current help you.',
    win: 'You made the lineup!', winSub: 'Closest to the peak has priority — and now you know the way out.',
    washbacks: 'Wash-backs', ducks: 'Clean duck dives',
    kick: 'Kick', tipKick: 'The kick — surfing\'s hidden gem. A little leg kick, core engaged, posture straight: free boost. It costs energy, so save it for when it counts.', pad: 'Controller connected', left: 'Steer left', right: 'Steer right',
    fullscreen: 'Fullscreen', exitFullscreen: 'Exit fullscreen', out: 'Out of stamina', outSub: 'The ocean wins this round. Rest in the channel, let the current help, and save the kick for when it counts.', low: 'Low stamina!',
    tipRider: 'Surfer up! A rider is coming down the line — give way, paddle into the whitewater, not the shoulder.', tipGiveWay: 'Clean give-way. You left the canvas free. +75', tipRiderHit: 'You were in the way! Paddle into the whitewater, never race the shoulder. -100', giveways: 'Clean give-ways',
  },
  fr: {
    title: 'Paddle Out', level: 'Niveau 1 · Point break',
    intro: 'Lis le spot d\'abord : le pic casse à gauche, le chenal coule calme à droite. Rame vers le haut, large, trouve le chenal, rejoins le lineup.',
    start: 'Ramer', again: 'Rejouer', score: 'Score', stamina: 'Énergie', time: 'Temps',
    paddle: 'Tape · ramer', duck: 'Canard', up: 'Monter', down: 'Descendre',
    controls: 'Touche Ramer ou flèches/WASD — un tap = un coup de bras, pompe boom-boom · ◀ ▶ diriger seulement · Espace canard · Maj/K pied · Manette : tape A/X/croix pour ramer, stick dirige, B canard, Y/RT pied',
    peak: 'PIC', channel: 'CHENAL', lineup: 'LINEUP', beach: 'PLAGE',
    tipChannel: 'Tu as trouvé le chenal — eau profonde, les vagues n\'y cassent pas. La sortie calme. +150',
    tipInside: 'Pris à l\'intérieur ! Le pic va te manger — rame large, contourne-le par le chenal.',
    tipDuck: 'Canard propre. Gère-toi dans la mousse. +50',
    tipRest: 'Énergie basse — repose-toi dans le chenal, laisse le courant t\'aider.',
    win: 'Tu es au lineup !', winSub: 'Le plus près du pic a priorité — et tu connais la sortie.',
    washbacks: 'Retours mousse', ducks: 'Canards propres',
    kick: 'Pied', tipKick: 'Le coup de pied — le secret caché. Petit coup de jambes, gainage, posture droite : boost gratuit. Il coûte de l\'énergie, garde-le pour le bon moment.', pad: 'Manette connectée', left: 'Tourner à gauche', right: 'Tourner à droite',
    fullscreen: 'Plein écran', exitFullscreen: 'Quitter le plein écran', out: 'Plus d\'énergie', outSub: 'L\'océan gagne cette manche. Repose-toi dans le chenal, laisse le courant aider, et garde le coup de pied pour le bon moment.', low: 'Énergie basse !',
    tipRider: 'Surfeur debout ! Il descend la ligne — laisse passer, rame dans la mousse, pas sur l’épaule.', tipGiveWay: 'Passage propre. Tu as laissé la toile libre. +75', tipRiderHit: 'Tu étais sur son chemin ! Rame dans la mousse, jamais sur l’épaule. -100', giveways: 'Passages propres',
  },
  es: {
    title: 'Paddle Out', level: 'Nivel 1 · Point break',
    intro: 'Lee la rompiente: el pico rompe a la izquierda, el canal corre tranquilo a la derecha. Rema hacia arriba, amplio, encuentra el canal, llega al lineup.',
    start: 'Remar', again: 'Jugar otra vez', score: 'Puntos', stamina: 'Energía', time: 'Tiempo',
    paddle: 'Toca · remar', duck: 'Pato', up: 'Subir', down: 'Bajar',
    controls: 'Toca Remar o flechas/WASD — un toque = una brazada, bombea boom-boom · ◀ ▶ solo dirigir · Espacio pato · Shift/K patada · Mando: toca A/X/cruceta para remar, stick dirige, B pato, Y/RT patada',
    peak: 'PICO', channel: 'CANAL', lineup: 'LINEUP', beach: 'PLAYA',
    tipChannel: 'Encontraste el canal — agua profunda, ahí no rompen las olas. La salida tranquila. +150',
    tipInside: '¡Atrapado adentro! El pico te va a comer — rema amplio, rodéalo por el canal.',
    tipDuck: 'Pato limpio. Contrólate en la espuma. +50',
    tipRest: 'Energía baja — descansa en el canal, deja que la corriente ayude.',
    win: '¡Llegaste al lineup!', winSub: 'El más cerca del pico tiene prioridad — y ya conoces la salida.',
    washbacks: 'Lavadas', ducks: 'Patos limpios',
    kick: 'Patada', tipKick: 'La patada — la joya escondida. Pequeña patada, core activo, postura recta: impulso extra. Cuesta energía, guárdala para cuando cuenta.', pad: 'Mando conectado', left: 'Girar a la izquierda', right: 'Girar a la derecha',
    fullscreen: 'Pantalla completa', exitFullscreen: 'Salir de pantalla completa', out: 'Sin energía', outSub: 'El océano gana esta ronda. Descansa en el canal, deja que la corriente ayude y guarda la patada para cuando cuenta.', low: '¡Energía baja!',
    tipRider: '¡Surfer de pie! Baja por la línea — cede el paso, rema hacia la espuma, no hacia el hombro.', tipGiveWay: 'Cedida limpia. Dejaste el lienzo libre. +75', tipRiderHit: '¡Estabas en su camino! Rema hacia la espuma, nunca corras por el hombro. -100', giveways: 'Cedidas limpias',
  },
  pt: {
    title: 'Paddle Out', level: 'Nível 1 · Point break',
    intro: 'Lê a rebentação: o pico parte à esquerda, o canal corre calmo à direita. Rema para cima, largo, encontra o canal, chega ao lineup.',
    start: 'Remar', again: 'Jogar outra vez', score: 'Pontos', stamina: 'Energia', time: 'Tempo',
    paddle: 'Toca · remar', duck: 'Mergulho', up: 'Subir', down: 'Descer',
    controls: 'Toca Remar ou setas/WASD — um toque = uma braçada, bombeia boom-boom · ◀ ▶ só dirigir · Espaço mergulho · Shift/K pontapé · Comando: toca A/X/dpad para remar, stick dirige, B mergulho, Y/RT pontapé',
    peak: 'PICO', channel: 'CANAL', lineup: 'LINEUP', beach: 'PRAIA',
    tipChannel: 'Encontraste o canal — água profunda, as ondas não partem aqui. A saída calma. +150',
    tipInside: 'Apanhado lá dentro! O pico vai comer-te — rema largo, contorna pelo canal.',
    tipDuck: 'Mergulho limpo. Gere-te na espuma. +50',
    tipRest: 'Energia baixa — descansa no canal, deixa a corrente ajudar.',
    win: 'Chegaste ao lineup!', winSub: 'O mais perto do pico tem prioridade — e já conheces a saída.',
    washbacks: 'Lavagens', ducks: 'Mergulhos limpos',
    kick: 'Pontapé', tipKick: 'O pontapé — a joia escondida. Pequeno pontapé, core ativo, postura direita: impulso extra. Custa energia, guarda para quando conta.', pad: 'Comando ligado', left: 'Virar à esquerda', right: 'Virar à direita',
    fullscreen: 'Ecrã inteiro', exitFullscreen: 'Sair do ecrã inteiro', out: 'Sem energia', outSub: 'O oceano ganha esta ronda. Descansa no canal, deixa a corrente ajudar e guarda o pontapé para quando conta.', low: 'Energia baixa!',
    tipRider: 'Surfer de pé! Vem a descer a linha — dá passagem, rema para a espuma, não para o ombro.', tipGiveWay: 'Passagem limpa. Deixaste a tela livre. +75', tipRiderHit: 'Estavas no caminho! Rema para a espuma, nunca corras pelo ombro. -100', giveways: 'Passagens limpas',
  },
  de: {
    title: 'Paddle Out', level: 'Level 1 · Point Break',
    intro: 'Lies den Break: Der Peak bricht links, der Kanal läuft ruhig rechts. Paddle nach oben, weit, finde den Kanal, erreiche das Lineup.',
    start: 'Rauspaddeln', again: 'Nochmal', score: 'Punkte', stamina: 'Kraft', time: 'Zeit',
    paddle: 'Tippen · paddeln', duck: 'Duck Dive', up: 'Hoch', down: 'Runter',
    controls: 'Tippe Paddeln oder Pfeile/WASD — ein Tap = ein Armzug, pump boom-boom · ◀ ▶ nur steuern · Leertaste Duck · Shift/K Kick · Gamepad: A/X/Dpad tippen zum Paddeln, Stick steuert, B Duck, Y/RT Kick',
    peak: 'PEAK', channel: 'KANAL', lineup: 'LINEUP', beach: 'STRAND',
    tipChannel: 'Du hast den Kanal gefunden — tiefes Wasser, hier brechen keine Wellen. Der ruhige Weg raus. +150',
    tipInside: 'Innen gefangen! Der Peak frisst dich — paddle weit herum, durch den Kanal.',
    tipDuck: 'Sauberer Duck Dive. Bring dich ruhig durchs Weißwasser. +50',
    tipRest: 'Kraft niedrig — ruh dich im Kanal aus, lass die Strömung helfen.',
    win: 'Du bist im Lineup!', winSub: 'Am nächsten zum Peak hat Vorfahrt — und du kennst den Weg raus.',
    washbacks: 'Zurückgespült', ducks: 'Saubere Duck Dives',
    kick: 'Kick', tipKick: 'Der Kick — das versteckte Juwel. Kleiner Beinkick, Core an, Haltung gerade: Extra-Schub. Kostet Kraft, spar ihn für den Moment.', pad: 'Gamepad verbunden', left: 'Links steuern', right: 'Rechts steuern',
    fullscreen: 'Vollbild', exitFullscreen: 'Vollbild beenden', out: 'Kraft leer', outSub: 'Der Ozean gewinnt diese Runde. Ruh dich im Kanal aus, lass die Strömung helfen und spar den Kick für den Moment.', low: 'Kraft niedrig!',
    tipRider: 'Surfer steht! Er fährt die Linie herunter — mach Platz, paddle ins Weißwasser, nicht auf die Schulter.', tipGiveWay: 'Sauber ausgewichen. Die Leinwand blieb frei. +75', tipRiderHit: 'Du warst im Weg! Paddle ins Weißwasser, nie auf die Schulter. -100', giveways: 'Sauber ausgewichen',
  },
  it: {
    title: 'Paddle Out', level: 'Livello 1 · Point break',
    intro: 'Leggi lo spot: il picco rompe a sinistra, il canale scorre calmo a destra. Rema in alto, largo, trova il canale, raggiungi la lineup.',
    start: 'Rema fuori', again: 'Gioca ancora', score: 'Punti', stamina: 'Energia', time: 'Tempo',
    paddle: 'Tocca · rema', duck: 'Anatra', up: 'Su', down: 'Giù',
    controls: 'Tocca Rema o frecce/WASD — un tocco = una bracciata, pompa boom-boom · ◀ ▶ solo sterza · Spazio anatra · Shift/K calcio · Controller: tocca A/X/dpad per remare, stick sterza, B anatra, Y/RT calcio',
    peak: 'PICCO', channel: 'CANALE', lineup: 'LINEUP', beach: 'SPIAGGIA',
    tipChannel: 'Hai trovato il canale — acqua profonda, qui le onde non rompono. L\'uscita calma. +150',
    tipInside: 'Preso dentro! Il picco ti mangia — rema largo, giralo dal canale.',
    tipDuck: 'Anatra pulita. Gestisciti nella schiuma. +50',
    tipRest: 'Energia bassa — riposa nel canale, lascia che la corrente aiuti.',
    win: 'Sei in lineup!', winSub: 'Chi è più vicino al picco ha priorità — e ora conosci l\'uscita.',
    washbacks: 'Risciacqui', ducks: 'Anatre pulite',
    kick: 'Calcio', tipKick: 'Il calcio — la gemma nascosta. Piccolo calcio, core attivo, postura dritta: spinta extra. Costa energia, conservalo per quando conta.', pad: 'Controller connesso', left: 'Sterza a sinistra', right: 'Sterza a destra',
    fullscreen: 'Schermo intero', exitFullscreen: 'Esci da schermo intero', out: 'Energia finita', outSub: 'L\'oceano vince questo round. Riposa nel canale, lascia che la corrente aiuti e conserva il calcio per quando conta.', low: 'Energia bassa!',
    tipRider: 'Surfer in piedi! Scende lungo la linea — lascia passare, rema nella schiuma, non sulla spalla.', tipGiveWay: 'Passaggio pulito. Hai lasciato libera la tela. +75', tipRiderHit: 'Eri sulla sua strada! Rema nella schiuma, mai sulla spalla. -100', giveways: 'Passaggi puliti',
  },
  nl: {
    title: 'Paddle Out', level: 'Level 1 · Point break',
    intro: 'Lees de break: de peak breekt links, het kanaal loopt rustig rechts. Peddel omhoog, wijd, vind het kanaal, bereik de lineup.',
    start: 'Peddel uit', again: 'Opnieuw', score: 'Score', stamina: 'Energie', time: 'Tijd',
    paddle: 'Tik · peddelen', duck: 'Duck dive', up: 'Omhoog', down: 'Omlaag',
    controls: 'Tik Peddelen of pijlen/WASD — één tik = één armslag, pomp boom-boom · ◀ ▶ alleen sturen · Spatie duck · Shift/K kick · Gamepad: tik A/X/dpad om te peddelen, stick stuurt, B duck, Y/RT kick',
    peak: 'PEAK', channel: 'KANAAL', lineup: 'LINEUP', beach: 'STRAND',
    tipChannel: 'Je vond het kanaal — diep water, golven breken hier niet. De rustige weg naar buiten. +150',
    tipInside: 'Binnen gevangen! De peak eet je op — peddel wijd eromheen, door het kanaal.',
    tipDuck: 'Schone duck dive. Beheer jezelf door het witwater. +50',
    tipRest: 'Energie laag — rust in het kanaal, laat de stroming helpen.',
    win: 'Je bent in de lineup!', winSub: 'Dichtst bij de peak heeft voorrang — en jij kent de weg naar buiten.',
    washbacks: 'Teruggespoeld', ducks: 'Schone duck dives',
    kick: 'Kick', tipKick: 'De kick — het verborgen juweel. Kleine beenschop, core aan, houding recht: extra boost. Kost energie, bewaar hem voor het moment.', pad: 'Gamepad verbonden', left: 'Stuur links', right: 'Stuur rechts',
    fullscreen: 'Volledig scherm', exitFullscreen: 'Volledig scherm verlaten', out: 'Energie op', outSub: 'De oceaan wint deze ronde. Rust in het kanaal, laat de stroming helpen en bewaar de kick voor het moment.', low: 'Energie laag!',
    tipRider: 'Surfer staat! Hij rijdt de lijn af — geef ruimte, peddel het witwater in, niet de schouder op.', tipGiveWay: 'Schoon uitgeweken. Je liet het canvas vrij. +75', tipRiderHit: 'Je stond in de weg! Peddel het witwater in, race nooit de schouder op. -100', giveways: 'Schoon uitgeweken',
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
    strokeArm: 0, strokeAt: -10, lastStrokeAt: -10,
    rider: null, riderTimer: 6.5, giveways: 0, riderCount: 0,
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
  const padStickLatch = useRef(false); // stick flick strokes once until it returns to neutral
  const [hud, setHud] = useState({ score: 0, stamina: 100, time: 0, tip: '', kickReady: true, paddleActive: false });
  const [final, setFinal] = useState({ score: 0, time: 0, washbacks: 0, ducks: 0, giveways: 0 });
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
    padStickLatch.current = false;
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

  // Tap-to-stroke pumping (Luis): one press = ONE alternating arm stroke.
  // Holding gives nothing beyond the first stroke — pump boom-boom.
  // Rhythmic taps (~3/s) move best; frantic spam fatigues (less impulse,
  // more stamina) so mashing can't farm speed.
  const stroke = useCallback((dirX?: number, dirY?: number) => {
    const g = stateRef.current;
    if (phaseRef.current !== 'playing' || g.time < g.duckUntil || g.stamina <= 0) return;
    const interval = g.time - g.lastStrokeAt;
    const factor = interval < 0.18 ? 0.35 : interval < 0.27 ? 0.68 : 1;
    const cost = interval < 0.18 ? 2.5 : interval < 0.27 ? 1.9 : 1.45;
    let dx = dirX ?? Math.cos(g.heading);
    let dy = dirY ?? Math.sin(g.heading);
    const len = Math.hypot(dx, dy) || 1;
    dx /= len; dy /= len;
    // Soft speed cap: strokes top out around a strong paddle pace.
    const along = g.vx * dx + g.vy * dy;
    const capFactor = along > 235 ? 0.25 : along > 195 ? 0.6 : 1;
    const impulse = 112 * factor * capFactor;
    g.vx += dx * impulse;
    g.vy += dy * impulse;
    g.stamina = Math.max(0, g.stamina - cost);
    g.strokeArm = 1 - g.strokeArm; // alternate arms, boom-boom
    g.strokeAt = g.time;
    g.lastStrokeAt = g.time;
    g.moving = true;
  }, []);

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
      if (k === ' ') { if (!e.repeat) duck(); return; }
      if (k === 'shift' || k === 'k') { if (!e.repeat) kick(); return; }
      if (k === 'escape') setPseudoFs(false);
      if (k === 'enter' && phaseRef.current !== 'playing') { start(); return; }
      const wasHeld = keysRef.current.has(k);
      keysRef.current.add(k);
      // One fresh direction press = one arm stroke that way.
      // Held keys only steer the heading; auto-repeat never strokes.
      if (!e.repeat && !wasHeld && ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's'].includes(k)) {
        const keys = keysRef.current;
        const dx = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0);
        const dy = (keys.has('arrowdown') || keys.has('s') ? 1 : 0) - (keys.has('arrowup') || keys.has('w') ? 1 : 0);
        if (dx !== 0 || dy !== 0) stroke(dx, dy);
      }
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
  }, [duck, kick, start, clearAllInput, syncTouch, stroke]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const fit = () => {
      const r = parent.getBoundingClientRect();
      if (r.width < 10 || r.height < 10) return;
      viewWRef.current = Math.max(640, Math.min(1440, Math.round(H * (r.width / r.height))));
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
      const paddle = false; // tap-to-stroke: holding never thrusts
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
        const prev = padPrevRef.current;
        // Fresh A/X or dpad press = one stroke; holding gives nothing more.
        if (phaseRef.current === 'playing' && !padPaddleLatch.current) {
          const dpadFresh = [12, 13, 14, 15].some((i) => btn(i) && !prev[i]);
          if (((btn(0) || btn(2)) && !(prev[0] || prev[2])) || dpadFresh) {
            if (dx !== 0 || dy !== 0) stroke(dx, dy); else stroke();
          }
          // Stick flick: crossing the threshold fresh = one stroke that way;
          // return to neutral before the next flick counts.
          const stickOut = Math.hypot(ax, ay) > 0.55;
          if (stickOut && !padStickLatch.current) { padStickLatch.current = true; stroke(ax, ay); }
          if (Math.hypot(ax, ay) < 0.25) padStickLatch.current = false;
        }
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
        const strokeActive = g.time - g.strokeAt < 0.3 && !ducking;
        const wantsMove = strokeActive;

        // Board TURNS toward desired direction (smooth heading)
        if (inp.dx !== 0 || inp.dy !== 0) {
          const desired = Math.atan2(inp.dy, inp.dx);
          const turn = 3.6 * dt;
          g.heading += Math.max(-turn, Math.min(turn, angDiff(desired, g.heading)));
        }
        if (inp.steer !== 0) g.heading += inp.steer * 2.4 * dt;

        // Tap-to-stroke: thrust comes only from stroke() impulses;
        // between taps you glide and decay. Arms animate per stroke.
        g.moving = wantsMove;
        const speed = Math.hypot(g.vx, g.vy);
        if (wantsMove) g.paddlePhase += dt * 16;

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
        if (!wantsMove && g.time - g.lastStrokeAt > 0.8 && !inPeak) g.stamina = Math.min(100, g.stamina + dt * 2);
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

        // A lineup surfer catches the wave AT THE PEAK and rides ACROSS
        // the shoulder, down the line — not hunting you. The breaking
        // foam ball trails behind them; you monitor and give way.
        // Lesson: paddle into the whitewater, never race the shoulder.
        g.riderTimer -= dt;
        if (!g.rider && g.riderTimer <= 0 && g.y > LINEUP_Y + 130) {
          g.riderCount += 1;
          g.rider = {
            x: vw * (0.13 + Math.random() * 0.1), y: 88 + Math.random() * 26,
            vx: 205 + Math.random() * 38, vy: 34 + Math.random() * 18,
            hit: false, scored: false, hue: g.riderCount % 4, age: 0, closest: 9999,
          };
          g.tip = s.tipRider; g.tipUntil = g.time + 3.2;
        }
        if (g.rider) {
          const r = g.rider;
          r.age += dt;
          r.x += r.vx * dt;
          r.y += r.vy * dt; // shoulder carries them across, easing shoreward
          const dist = Math.hypot(r.x - g.x, r.y - g.y);
          r.closest = Math.min(r.closest, dist);
          if (!r.hit && dist < 44 && g.time > g.invulnUntil) {
            r.hit = true;
            g.washbacks += 1;
            g.score = Math.max(0, g.score - 100);
            g.vy = 240; g.vx = (g.x < r.x ? -1 : 1) * 90;
            g.stamina = Math.max(0, g.stamina - 12);
            g.invulnUntil = g.time + 1.1;
            g.tip = s.tipRiderHit; g.tipUntil = g.time + 3.6;
          } else if (!r.hit && !r.scored && r.x > g.x + 80 && r.closest < 200) {
            // They crossed your line and you stayed clear: clean give-way.
            r.scored = true;
            g.giveways += 1;
            g.score += 75;
            g.tip = s.tipGiveWay; g.tipUntil = g.time + 2.8;
          }
          if (r.x > vw + 90 || r.y > H - BEACH_H + 30) {
            g.rider = null;
            g.riderTimer = 8 + Math.random() * 6;
          }
        }

        if (g.stamina <= 0) {
          g.stamina = 0;
          clearAllInput(); g.moving = false;
          setFinal({ score: g.score, time: g.time, washbacks: g.washbacks, ducks: g.cleanDucks, giveways: g.giveways });
          setPhaseBoth('out');
        } else if (g.y <= LINEUP_Y) {
          const timeBonus = Math.max(0, Math.round(600 - g.time * 8));
          g.score += 500 + timeBonus + Math.round(g.stamina * 2);
          clearAllInput(); g.moving = false;
          setFinal({ score: g.score, time: g.time, washbacks: g.washbacks, ducks: g.cleanDucks, giveways: g.giveways });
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
            x: g.x - Math.cos(g.heading) * 22, y: g.y - Math.sin(g.heading) * 22,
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
      stroke(); // one tap = one arm stroke; holding adds nothing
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
          <canvas ref={canvasRef} width={W} height={H} className="block h-full w-full touch-none select-none [image-rendering:pixelated]" aria-label={s.title} />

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
              steer with one thumb, tap Paddle with the other — pump it */}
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
                  type="button" aria-label={s.paddle} aria-pressed={paddleHeld || hud.paddleActive} {...holdPaddle}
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
                    {s.time} {Math.floor(final.time)}s · {s.ducks} {final.ducks} · {s.washbacks} {final.washbacks} · {s.giveways} {final.giveways}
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

// ---- 16-bit pixel rendering (Luis): chunky programmatic sprites, limited palette ----
const PX = 4; // pixel grid unit
function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x / PX) * PX, Math.round(y / PX) * PX, Math.max(PX, Math.round(w / PX) * PX), Math.max(PX, Math.round(h / PX) * PX));
}

function draw(
  canvas: HTMLCanvasElement | null, g: GameState,
  s: Record<string, string>, phase: Phase, reduced: boolean, t: number, W: number,
) {
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  ctx.imageSmoothingEnabled = false;

  // Ocean: stepped 16-bit depth bands, deep navy at lineup -> pale turquoise inside
  const bands = ['#062a4a', '#073b63', '#075985', '#0369a1', '#0284c7', '#0891b2', '#06b6d4', '#22d3ee', '#67e8f9', '#a5f3fc'];
  const oceanH = H - BEACH_H;
  bands.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(0, Math.floor((oceanH / bands.length) * i), W, Math.ceil(oceanH / bands.length) + 1);
  });
  // Dithered sparkle pixels (deterministic checker sparkle, animated)
  for (let i = 0; i < 220; i++) {
    const sx = ((i * 173) % 100) / 100 * W;
    const sy = ((i * 271 + (reduced ? 0 : Math.floor(t * 2) * 37)) % 100) / 100 * oceanH;
    if ((i + Math.floor(t * 2)) % 3 === 0 && !reduced) continue;
    px(ctx, sx, sy, PX, PX, i % 4 ? 'rgba(255,255,255,0.35)' : 'rgba(4,47,76,0.35)');
  }
  // Pixel current dashes drifting shoreward
  if (!reduced) {
    for (let i = 0; i < 36; i++) {
      const cx = ((i * 211) % 100) / 100 * W;
      const cy = ((i * 97 + t * 26) % oceanH);
      px(ctx, cx, cy, 20, PX, 'rgba(255,255,255,0.16)');
      px(ctx, cx + 8, cy + PX, 12, PX, 'rgba(255,255,255,0.10)');
    }
  }

  // Peak zone tint (left) + channel lane (right, calm mint) with pixel edge
  ctx.fillStyle = 'rgba(190,24,93,0.16)';
  ctx.fillRect(0, 0, W * PEAK_X, oceanH);
  ctx.fillStyle = 'rgba(110,231,183,0.30)';
  ctx.fillRect(W * CHANNEL_X, 0, W * (1 - CHANNEL_X), oceanH);
  for (let y = 0; y < oceanH; y += 16) {
    px(ctx, W * CHANNEL_X - 4, y + ((y / 16) % 2) * 8, PX, 8, 'rgba(167,243,208,0.8)');
  }
  // Channel current: pixel arrows flowing up/out
  const drift = reduced ? 0 : (t * 90) % 120;
  for (let y = oceanH - 30 - drift; y > 70; y -= 120) {
    for (const ax of [W * 0.76, W * 0.86, W * 0.95]) {
      px(ctx, ax, y, PX, 16, 'rgba(6,95,70,0.55)');
      px(ctx, ax - 4, y + 4, PX, 8, 'rgba(6,95,70,0.55)');
      px(ctx, ax + 4, y + 4, PX, 8, 'rgba(6,95,70,0.55)');
    }
  }

  // Lineup zone (top) with dashed pixel boundary
  ctx.fillStyle = 'rgba(251,191,36,0.22)';
  ctx.fillRect(0, 0, W, LINEUP_Y);
  for (let x = 0; x < W; x += 24) px(ctx, x, LINEUP_Y - 2, 14, PX, 'rgba(251,191,36,0.95)');

  // Beach: stepped sand bands + pixel speckles + footprints
  const sandBands = ['#fef3c7', '#fde68a', '#fcd34d', '#fbbf24', '#f59e0b'];
  sandBands.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(0, H - BEACH_H + Math.floor((BEACH_H / sandBands.length) * i), W, Math.ceil(BEACH_H / sandBands.length) + 1);
  });
  for (let i = 0; i < 160; i++) {
    px(ctx, ((i * 167) % 100) / 100 * W, H - BEACH_H + 8 + ((i * 89) % (BEACH_H - 16)), PX, PX, i % 4 ? 'rgba(180,83,9,0.4)' : 'rgba(255,255,255,0.6)');
  }
  for (let i = 0; i < 7; i++) {
    px(ctx, W * 0.5 + (i % 2 ? 10 : -14), H - 22 - i * 13, 8, 10, 'rgba(146,64,14,0.35)');
  }
  // Animated pixel foam edge (stepped scallops)
  const foam = reduced ? 0 : Math.round(Math.sin(t * 1.6) * 1.5) * PX;
  for (let x = -16; x < W + 16; x += 16) {
    const step = reduced ? 0 : Math.round(Math.sin(t * 2.2 + x * 0.04)) * PX;
    px(ctx, x, H - BEACH_H - 6 + foam + step, 16, 8, 'rgba(255,255,255,0.95)');
    px(ctx, x + 4, H - BEACH_H + 2 + foam + step, 8, PX, 'rgba(255,255,255,0.7)');
  }

  // Labels, pixel-monospace with hard shadow
  ctx.font = '800 16px ui-monospace, monospace';
  const label = (txt: string, x: number, y: number, c: string) => {
    ctx.fillStyle = 'rgba(4,47,76,0.65)'; ctx.fillText(txt, x + 2, y + 2);
    ctx.fillStyle = c; ctx.fillText(txt, x, y);
  };
  label(s.peak, 18, 150, '#fda4af');
  label(s.channel, W - 118, 150, '#6ee7b7');
  label(s.lineup, 18, 34, '#fde68a');
  ctx.textAlign = 'center';
  label(s.beach, W / 2, H - 42, '#92400e');
  ctx.textAlign = 'left';

  // Waves: stepped glassy face bands + chunky pixel whitewater rolling DOWN
  for (const w of g.waves) {
    const faceBands = ['rgba(3,105,161,0.0)', 'rgba(3,105,161,0.22)', 'rgba(8,145,178,0.34)', 'rgba(103,232,249,0.5)'];
    faceBands.forEach((c, i) => {
      ctx.fillStyle = c;
      const inset = i * W * 0.05;
      ctx.fillRect(0, w.y - 72 + i * 18, W * CHANNEL_X - inset + W * 0.2, 18);
    });
    for (let x = 0; x < W; x += 12) {
      const frac = x / W;
      const strength = frac < PEAK_X ? 1 : frac > CHANNEL_X ? 0.15 : 0.55;
      const wobble = reduced ? 0 : Math.round(Math.sin(t * 4.4 + x * 0.055)) * PX;
      const thick = Math.round((12 + strength * 38) / PX) * PX;
      px(ctx, x, w.y - thick / 2 + wobble, 12, thick, `rgba(255,255,255,${0.25 + strength * 0.7})`);
      if (strength > 0.5) {
        px(ctx, x + 2, w.y - thick / 2 - 6 + wobble, 6, 6, 'rgba(207,250,254,0.9)');
        px(ctx, x + 6, w.y + thick / 4 + wobble, PX, PX, 'rgba(8,145,178,0.5)');
      }
    }
    // Curling lip: stepped white pixel line over the peak
    for (let x = 0; x < W * PEAK_X; x += 12) {
      const lipY = w.y - 22 - Math.round(Math.sin((x / (W * PEAK_X)) * Math.PI) * 3) * PX;
      px(ctx, x, lipY, 12, 6, 'rgba(255,255,255,0.98)');
    }
  }

  // Spray / wake particles as pixels
  for (const pt of g.particles) {
    const a = Math.max(0, 1 - pt.life / pt.max);
    px(ctx, pt.x, pt.y, pt.r * 1.4, pt.r * 1.4, `rgba(255,255,255,${a * 0.85})`);
  }

  // Real lineup: crowd sitting at the peak (bobbing), a couple wider on the shoulder/channel edge
  const crowd: Array<[number, number, number]> = [
    [0.07, 62, 0], [0.14, 44, 1], [0.2, 70, 2], [0.27, 48, 3], [0.33, 66, 1], [0.4, 46, 0],
    [0.52, 58, 2], [0.63, 44, 3], [0.8, 60, 1], [0.92, 48, 0],
  ];
  crowd.forEach(([fx, ly, hue], i) => {
    const bob = reduced ? 0 : Math.round(Math.sin(t * 1.8 + i * 1.3)) * 2;
    drawSittingSurfer(ctx, W * fx, ly + bob, hue);
  });

  // Rider coming down the line (standing, spray trail)
  if (g.rider) drawRider(ctx, g.rider, W, t, reduced);

  const ducking = phase === 'playing' && g.time < g.duckUntil;
  const kicking = phase === 'playing' && g.time < g.kickUntil;
  const bob = reduced ? 0 : Math.round(Math.sin(t * 2.4)) * 2;
  // Player scaled DOWN for a bigger scene (Luis)
  drawSurfer(ctx, g.x, g.y + bob, g.heading, 0.72, ducking, kicking, g.paddlePhase, reduced, true, phase === 'playing' && g.moving, g.strokeArm, Math.min(1, Math.max(0, (g.time - g.strokeAt) / 0.3)));
}

const BOARD_COLORS = ['#f8fafc', '#fde047', '#38bdf8', '#fb7185'];
const SKIN = '#b45309';
const HAIR = '#1f2937';

function drawSittingSurfer(ctx: CanvasRenderingContext2D, x: number, y: number, hue: number) {
  // Sitting on board, facing the beach (down): board vertical, torso up, legs dangling
  px(ctx, x - 14, y + 10, 28, 6, 'rgba(4,47,76,0.35)'); // shadow
  px(ctx, x - 5, y - 16, 10, 40, BOARD_COLORS[hue % 4]); // board
  px(ctx, x - 2, y - 20, 5, 6, BOARD_COLORS[hue % 4]); // nose
  px(ctx, x - 1, y - 14, 2, 34, 'rgba(100,116,139,0.8)'); // stringer
  px(ctx, x - 6, y - 6, 12, 14, hue % 2 ? '#0f766e' : '#7c3aed'); // torso
  px(ctx, x - 11, y - 4, 5, 12, SKIN); // arms resting on board
  px(ctx, x + 6, y - 4, 5, 12, SKIN);
  px(ctx, x - 10, y + 6, 5, 12, SKIN); // dangling legs
  px(ctx, x + 5, y + 6, 5, 12, SKIN);
  px(ctx, x - 5, y - 16, 10, 10, SKIN); // head
  px(ctx, x - 5, y - 18, 10, 5, HAIR); // hair
}

function drawRider(ctx: CanvasRenderingContext2D, r: Rider, viewW: number, t: number, reduced: boolean) {
  const { x, y, hue } = r;
  // The peak breaking behind them: foam ball + whitewater band trailing
  // back toward the peak, growing as the wave peels across the shoulder.
  const foamR = Math.min(46, 16 + r.age * 13);
  for (let bx = Math.max(8, x - foamR * 3.4); bx < x - 18; bx += 12) {
    const fade = Math.max(0.18, 1 - (x - bx) / (foamR * 3.6));
    const wob = reduced ? 0 : Math.round(Math.sin(t * 5 + bx * 0.09)) * PX;
    px(ctx, bx, y - 4 + wob, 12, 20, `rgba(255,255,255,${0.28 + fade * 0.55})`);
    px(ctx, bx + 3, y + 12 + wob, 7, 7, `rgba(207,250,254,${fade * 0.8})`);
  }
  // Foam ball right behind the board — the breaking pocket chasing them
  const ballX = x - 34 - foamR * 0.35;
  const ballY = y + 2;
  for (let dy = -foamR; dy <= foamR; dy += PX) {
    const half = Math.sqrt(Math.max(0, foamR * foamR - dy * dy));
    px(ctx, ballX - half, ballY + dy, half * 2, PX, 'rgba(255,255,255,0.92)');
  }
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + (reduced ? 0 : t * 2.4);
    px(ctx, ballX + Math.cos(a) * foamR * 0.72, ballY + Math.sin(a) * foamR * 0.72, 7, 7, 'rgba(165,243,252,0.95)');
  }
  void viewW;
  // Standing rider travelling ACROSS the shoulder, down the line
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(r.vy, r.vx)); // board points along the shoulder
  // spray trail
  if (!reduced) {
    for (let i = 0; i < 5; i++) {
      px(ctx, -26 - i * 9, 6 + (i % 2) * 6, 7, 7, `rgba(255,255,255,${0.85 - i * 0.15})`);
    }
  }
  px(ctx, -24, 8, 52, 6, 'rgba(4,47,76,0.35)');
  px(ctx, -26, 2, 54, 8, BOARD_COLORS[hue % 4]); // board
  px(ctx, 22, 3, 8, 6, '#a855f7'); // nose accent
  px(ctx, -14, -14, 7, 16, SKIN); // back leg bent
  px(ctx, 4, -16, 7, 18, SKIN); // front leg
  px(ctx, -10, -30, 16, 16, hue % 2 ? '#db2777' : '#0369a1'); // torso
  px(ctx, -24, -34, 14, 6, SKIN); // trailing arm
  px(ctx, 8, -38, 14, 6, SKIN); // leading arm up
  px(ctx, -4, -42, 11, 11, SKIN); // head
  px(ctx, -4, -44, 11, 5, HAIR);
  ctx.restore();
  // Subtle marker only — the rider isn't hunting you; you read the line.
  if (reduced || Math.floor(t * 2) % 2 === 0) px(ctx, x - 2, y - 58, 5, 5, 'rgba(251,191,36,0.9)');
}

function drawSurfer(
  ctx: CanvasRenderingContext2D, x: number, y: number, heading: number, scale: number,
  ducking: boolean, kicking: boolean, phase: number, reduced: boolean, player = false, paddling = false,
  strokeArm = 0, strokeProgress = 1,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(heading); // nose = local +x; board turns toward movement
  ctx.scale(scale, scale);
  if (ducking) ctx.globalAlpha = 0.55;
  const sink = ducking ? 6 : 0;
  if (kicking && !reduced) {
    for (const [wx, wy] of [[-42, -10], [-52, 2], [-40, 12]] as const) {
      px(ctx, wx, wy, 9, 9, 'rgba(255,255,255,0.75)');
    }
  }
  px(ctx, -30, sink + 8, 66, 8, 'rgba(4,47,76,0.35)'); // shadow
  // Pixel board: stepped nose/tail, stringer, accent
  px(ctx, -32, sink - 6, 58, 12, player ? '#ec4899' : '#f8fafc');
  px(ctx, 26, sink - 4, 10, 8, player ? '#f9a8d4' : '#e2e8f0');
  px(ctx, 34, sink - 2, 6, 5, player ? '#a855f7' : '#94a3b8');
  px(ctx, -36, sink - 4, 6, 8, player ? '#db2777' : '#cbd5e1');
  px(ctx, -30, sink - 1, 62, 3, player ? 'rgba(255,255,255,0.9)' : 'rgba(100,116,139,0.8)');
  // Legs trailing; kick = flutter
  const flutter = kicking && !reduced ? Math.round(Math.sin(phase * 3.2)) * 6 : 0;
  px(ctx, -34, -8 + flutter + sink, 20, 6, SKIN);
  px(ctx, -34, 3 - flutter + sink, 20, 6, SKIN);
  // Body prone; kick straightens posture (chest up a pixel step)
  px(ctx, -18, -6 + sink - (kicking ? 2 : 0), 34, 12, '#0f766e');
  px(ctx, 12, -5 + sink - (kicking ? 3 : 0), 8, 10, '#14b8a6');
  // One tap = one arm: the active arm sweeps front-to-back through the
  // stroke while the other rests; arms alternate boom-boom per tap.
  const sweep = paddling && !reduced ? Math.round((1 - strokeProgress * 2) * 9) : 0;
  const leftArm = paddling && strokeArm === 0 ? sweep : 0;
  const rightArm = paddling && strokeArm === 1 ? sweep : 0;
  void phase;
  px(ctx, 4 + leftArm, -16 + sink, 16, 6, SKIN);
  px(ctx, 4 + rightArm, 11 + sink, 16, 6, SKIN);
  // Head + hair
  px(ctx, 18, -6 + sink - (kicking ? 2 : 0), 12, 12, SKIN);
  px(ctx, 17, -8 + sink - (kicking ? 2 : 0), 10, 6, HAIR);
  ctx.restore();
}
