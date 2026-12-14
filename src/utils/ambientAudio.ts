/**
 * Procedural Web Audio Engine for:
 * 1. Gentle Ambient Tanpura / Temple Nada Drone (toggled via 'M' or UI control)
 * 2. Vedic Swara Chanting Guide (Anudatta / Udatta / Svarita pitch visualization + audio)
 */

let tanpuraCtx: AudioContext | null = null;
let tanpuraGain: GainNode | null = null;
let tanpuraOscillators: OscillatorNode[] = [];
let tanpuraActive = false;

export function isTanpuraPlaying(): boolean {
  return tanpuraActive;
}

export function stopTanpuraDrone(): void {
  if (!tanpuraActive && !tanpuraCtx) return;
  tanpuraActive = false;
  try {
    if (tanpuraGain && tanpuraCtx) {
      tanpuraGain.gain.exponentialRampToValueAtTime(0.0001, tanpuraCtx.currentTime + 0.35);
    }
    const oscs = [...tanpuraOscillators];
    const ctx = tanpuraCtx;
    setTimeout(() => {
      oscs.forEach((o) => {
        try {
          o.stop();
          o.disconnect();
        } catch {
          // ignore already stopped
        }
      });
      if (ctx && ctx.state !== 'closed') {
        void ctx.close().catch(() => {});
      }
    }, 380);
  } catch {
    // ignore audio shutdown failure
  }
  tanpuraOscillators = [];
  tanpuraGain = null;
  tanpuraCtx = null;
}

export function toggleTanpuraDrone(): boolean {
  if (tanpuraActive) {
    stopTanpuraDrone();
    return false;
  }

  if (typeof window === 'undefined') return false;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return false;

  try {
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 1.1);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, ctx.currentTime);

    filter.connect(master);
    master.connect(ctx.destination);

    // Classic Tanpura tuning in C# / Sa-Pa-Sa-Sa (130.81Hz, 196Hz, 261.63Hz)
    const freqs = [130.81, 196.0, 261.63];
    const oscs: OscillatorNode[] = [];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.detune.setValueAtTime(idx === 2 ? -3 : 0, ctx.currentTime);

      const g = ctx.createGain();
      g.gain.setValueAtTime(idx === 0 ? 0.45 : idx === 1 ? 0.35 : 0.28, ctx.currentTime);
      osc.connect(g);
      g.connect(filter);
      osc.start();
      oscs.push(osc);
    });

    tanpuraCtx = ctx;
    tanpuraGain = master;
    tanpuraOscillators = oscs;
    tanpuraActive = true;
    return true;
  } catch {
    tanpuraActive = false;
    return false;
  }
}

export type SwaraTone = 'anudatta' | 'udatta' | 'svarita';

export interface SwaraSegment {
  text: string;
  tone: SwaraTone;
  startsWord: boolean;
}

/**
 * Splits a Vedic Devanagari string into visual Swara accent segments:
 * - U+0952 (॒): Anudatta (low tone)
 * - U+0951 (॑): Svarita (falling high-to-mid tone)
 * - unmarked: Udatta / Prachaya (steady mid-high tone)
 */
export function parseSwaraSegments(sanskritSwara: string): SwaraSegment[] {
  const words = sanskritSwara.trim().split(/\s+/).filter(Boolean);
  const segments: SwaraSegment[] = [];
  const tokenRx = /[^\s\u0951\u0952]+[\u0951\u0952][\u0901-\u0903]?|[^\s\u0951\u0952]+/g;

  for (const word of words) {
    const matches = word.match(tokenRx) ?? [word];
    matches.forEach((part, idx) => {
      let tone: SwaraTone = 'udatta';
      if (part.includes('\u0952')) {
        tone = 'anudatta';
      } else if (part.includes('\u0951')) {
        tone = 'svarita';
      }
      segments.push({
        text: part,
        tone,
        startsWord: idx === 0,
      });
    });
  }
  return segments;
}

let activeSwaraTimer: number | null = null;
let swaraCtx: AudioContext | null = null;

export function stopSwaraChant(): void {
  if (activeSwaraTimer !== null) {
    window.clearTimeout(activeSwaraTimer);
    activeSwaraTimer = null;
  }
  if (swaraCtx && swaraCtx.state !== 'closed') {
    void swaraCtx.close().catch(() => {});
    swaraCtx = null;
  }
}

export function playSwaraContour(
  segments: SwaraSegment[],
  onStep: (index: number | null) => void,
  onDone: () => void
): () => void {
  stopSwaraChant();
  if (segments.length === 0 || typeof window === 'undefined') {
    onDone();
    return () => {};
  }

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioCtx) {
    onDone();
    return () => {};
  }

  const ctx = new AudioCtx();
  swaraCtx = ctx;
  if (ctx.state === 'suspended') {
    void ctx.resume();
  }

  let cancelled = false;
  let idx = 0;

  const playNext = () => {
    if (cancelled || idx >= segments.length) {
      onStep(null);
      onDone();
      stopSwaraChant();
      return;
    }

    const seg = segments[idx];
    onStep(idx);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';

    const now = ctx.currentTime;
    const dur = 0.42;
    if (seg.tone === 'anudatta') {
      osc.frequency.setValueAtTime(207.65, now); // Low G#3
    } else if (seg.tone === 'svarita') {
      osc.frequency.setValueAtTime(277.18, now); // High C#4 -> drops to B3
      osc.frequency.exponentialRampToValueAtTime(246.94, now + 0.28);
    } else {
      osc.frequency.setValueAtTime(246.94, now); // Udatta B3
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);

    idx += 1;
    activeSwaraTimer = window.setTimeout(playNext, 440);
  };

  playNext();

  return () => {
    cancelled = true;
    onStep(null);
    stopSwaraChant();
  };
}
