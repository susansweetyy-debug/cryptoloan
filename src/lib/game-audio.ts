/**
 * Moteur sonore de « Crypto Jackpot ».
 *
 * Tous les sons sont synthétisés à la volée par l'API Web Audio : aucun
 * fichier audio n'est embarqué, donc aucun poids supplémentaire dans le
 * bundle et aucune latence de chargement.
 *
 * Le contexte audio est créé au premier geste de l'utilisateur (politique
 * d'autoplay des navigateurs) et mis en sourdine par défaut tant que le
 * visiteur n'a pas activé le son.
 */

const STORAGE_KEY = 'cl_game_sound'

let ctx: AudioContext | null = null
let master: GainNode | null = null
let muted = false
let noiseBuffer: AudioBuffer | null = null

/* ── Réglages ──────────────────────────────────────────────────── */

function readStoredMuted(): boolean {
  if (typeof window === 'undefined') return true
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== 'on'
  } catch {
    return true
  }
}

muted = readStoredMuted()

/** Coupe ou rétablit tous les sons. */
export function setSoundEnabled(enabled: boolean) {
  muted = !enabled
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off')
  } catch {
    // Stockage indisponible : le réglage vaut pour la session en cours.
  }
  if (master && ctx) {
    master.gain.setTargetAtTime(enabled ? 0.9 : 0, ctx.currentTime, 0.02)
  }
}

/** Le son est-il activé ? */
export function isSoundEnabled(): boolean {
  return !muted
}

/* ── Contexte ──────────────────────────────────────────────────── */

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (ctx) {
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  }
  const Ctor: typeof AudioContext | undefined =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  try {
    ctx = new Ctor()
  } catch {
    return null
  }
  master = ctx.createGain()
  master.gain.value = muted ? 0 : 0.9
  master.connect(ctx.destination)
  return ctx
}

/** À appeler sur le premier clic : débloque le son. */
export function unlockAudio() {
  const audio = ensureContext()
  if (audio && audio.state === 'suspended') void audio.resume()
}

/* ── Briques de synthèse ───────────────────────────────────────── */

function getNoise(audio: AudioContext): AudioBuffer {
  if (noiseBuffer) return noiseBuffer
  const length = Math.floor(audio.sampleRate * 1.2)
  const buffer = audio.createBuffer(1, length, audio.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1
  noiseBuffer = buffer
  return buffer
}

/** Note unique, avec enveloppes attaque/déclin. */
function tone(
  audio: AudioContext,
  options: {
    freq: number
    duration: number
    type?: OscillatorType
    gain?: number
    delay?: number
    sweepTo?: number
    attack?: number
  },
) {
  const start = audio.currentTime + (options.delay ?? 0)
  const osc = audio.createOscillator()
  const env = audio.createGain()
  const peak = options.gain ?? 0.2
  const attack = options.attack ?? 0.008

  osc.type = options.type ?? 'triangle'
  osc.frequency.setValueAtTime(options.freq, start)
  if (options.sweepTo) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, options.sweepTo), start + options.duration)
  }

  env.gain.setValueAtTime(0.0001, start)
  env.gain.exponentialRampToValueAtTime(peak, start + attack)
  env.gain.exponentialRampToValueAtTime(0.0001, start + options.duration)

  osc.connect(env)
  env.connect(master as GainNode)
  osc.start(start)
  osc.stop(start + options.duration + 0.05)
}

/** Salve de bruit filtrée : impacts, souffle, « crac ». */
function noise(
  audio: AudioContext,
  options: {
    duration: number
    gain?: number
    delay?: number
    type?: BiquadFilterType
    freq?: number
    q?: number
    sweepTo?: number
  },
) {
  const start = audio.currentTime + (options.delay ?? 0)
  const src = audio.createBufferSource()
  src.buffer = getNoise(audio)
  const filter = audio.createBiquadFilter()
  const env = audio.createGain()

  filter.type = options.type ?? 'bandpass'
  filter.frequency.setValueAtTime(options.freq ?? 1200, start)
  filter.Q.value = options.q ?? 1
  if (options.sweepTo) {
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, options.sweepTo), start + options.duration)
  }

  env.gain.setValueAtTime(0.0001, start)
  env.gain.exponentialRampToValueAtTime(options.gain ?? 0.15, start + 0.01)
  env.gain.exponentialRampToValueAtTime(0.0001, start + options.duration)

  src.connect(filter)
  filter.connect(env)
  env.connect(master as GainNode)
  src.start(start)
  src.stop(start + options.duration + 0.05)
}

/* ── Sons du jeu ───────────────────────────────────────────────── */

/** Clic d'interface. */
export function playClick() {
  const audio = ensureContext()
  if (!audio || muted) return
  tone(audio, { freq: 880, duration: 0.05, type: 'square', gain: 0.05 })
}

/**
 * Boucle de tirage : ronronnement mécanique continu.
 * Le son s'arrête avec `stopSpinSound()`.
 */
let spinNodes: { osc: OscillatorNode; gain: GainNode } | null = null
let spinTicks: number | null = null

export function startSpinSound() {
  const audio = ensureContext()
  if (!audio || muted || spinNodes) return

  const osc = audio.createOscillator()
  const filter = audio.createBiquadFilter()
  const gain = audio.createGain()
  const lfo = audio.createOscillator()
  const lfoGain = audio.createGain()

  osc.type = 'sawtooth'
  osc.frequency.value = 72
  filter.type = 'lowpass'
  filter.frequency.value = 620
  filter.Q.value = 3
  gain.gain.value = 0.0001

  lfo.type = 'square'
  lfo.frequency.value = 19
  lfoGain.gain.value = 240

  gain.gain.exponentialRampToValueAtTime(0.075, audio.currentTime + 0.12)
  lfo.connect(lfoGain)
  lfoGain.connect(filter.frequency)
  osc.connect(filter)
  filter.connect(gain)
  gain.connect(master as GainNode)

  osc.start()
  lfo.start()
  spinNodes = { osc, gain }

  // cliquetis réguliers : le passage des symboles
  spinTicks = window.setInterval(() => {
    if (muted) return
    const now = ensureContext()
    if (!now) return
    noise(now, { duration: 0.035, gain: 0.03, type: 'bandpass', freq: 2600, q: 2 })
  }, 55)
}

export function stopSpinSound() {
  const audio = ctx
  if (audio && spinNodes) {
    const { osc, gain } = spinNodes
    gain.gain.cancelScheduledValues(audio.currentTime)
    gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), audio.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.12)
    osc.stop(audio.currentTime + 0.16)
  }
  spinNodes = null
  if (spinTicks !== null) {
    window.clearInterval(spinTicks)
    spinTicks = null
  }
}

/** Arrêt d'un cylindre : impact sec. */
export function playReelStop(index: number) {
  const audio = ensureContext()
  if (!audio || muted) return
  const pitch = 1 - index * 0.06
  noise(audio, { duration: 0.1, gain: 0.16, type: 'lowpass', freq: 900 * pitch, sweepTo: 200 })
  tone(audio, { freq: 150 * pitch, duration: 0.13, type: 'sine', gain: 0.16 })
}

/** Gain : arpège ascendant. */
export function playWin(amount = 1) {
  const audio = ensureContext()
  if (!audio || muted) return
  const scale = [523.25, 659.25, 783.99, 1046.5, 1318.5]
  const count = amount > 20 ? 5 : amount > 5 ? 4 : 3
  for (let i = 0; i < count; i += 1) {
    tone(audio, {
      freq: scale[i],
      duration: 0.3,
      type: 'triangle',
      gain: 0.14,
      delay: i * 0.075,
    })
    tone(audio, {
      freq: scale[i] * 2,
      duration: 0.22,
      type: 'sine',
      gain: 0.05,
      delay: i * 0.075,
    })
  }
  noise(audio, { duration: 0.5, gain: 0.04, type: 'highpass', freq: 3200, delay: 0.02 })
}

/** Gros gain : arpège long + scintillement. */
export function playBigWin() {
  const audio = ensureContext()
  if (!audio || muted) return
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98]
  notes.forEach((freq, i) => {
    tone(audio, { freq, duration: 0.42, type: 'triangle', gain: 0.13, delay: i * 0.09 })
    tone(audio, { freq: freq / 2, duration: 0.5, type: 'sawtooth', gain: 0.04, delay: i * 0.09 })
  })
  noise(audio, { duration: 0.9, gain: 0.05, type: 'highpass', freq: 2600 })
}

/** Tour sans gain : deux notes basses. */
export function playNoWin() {
  const audio = ensureContext()
  if (!audio || muted) return
  tone(audio, { freq: 196, duration: 0.22, type: 'sine', gain: 0.1 })
  tone(audio, { freq: 146.83, duration: 0.3, type: 'sine', gain: 0.09, delay: 0.11 })
}

/**
 * Suspense du super combo : montée de tension.
 * Retourne une fonction d'arrêt (appelée à la révélation).
 */
let comboStop: (() => void) | null = null

export function startComboSuspense(durationMs = 2600) {
  const audio = ensureContext()
  if (!audio || muted) return () => {}

  const now = audio.currentTime
  const duration = durationMs / 1000

  const osc = audio.createOscillator()
  const osc2 = audio.createOscillator()
  const filter = audio.createBiquadFilter()
  const gain = audio.createGain()
  const tremolo = audio.createOscillator()
  const tremoloGain = audio.createGain()

  osc.type = 'sawtooth'
  osc2.type = 'square'
  osc.frequency.setValueAtTime(160, now)
  osc.frequency.exponentialRampToValueAtTime(900, now + duration)
  osc2.frequency.setValueAtTime(80, now)
  osc2.frequency.exponentialRampToValueAtTime(450, now + duration)

  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(400, now)
  filter.frequency.exponentialRampToValueAtTime(2600, now + duration)
  filter.Q.value = 4

  tremolo.type = 'square'
  tremolo.frequency.setValueAtTime(6, now)
  tremolo.frequency.linearRampToValueAtTime(22, now + duration)
  tremoloGain.gain.value = 0.5

  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.09, now + duration * 0.85)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration + 0.2)

  tremolo.connect(tremoloGain)
  tremoloGain.connect(gain.gain)
  osc.connect(filter)
  osc2.connect(filter)
  filter.connect(gain)
  gain.connect(master as GainNode)

  osc.start(now)
  osc2.start(now)
  tremolo.start(now)
  osc.stop(now + duration + 0.3)
  osc2.stop(now + duration + 0.3)
  tremolo.stop(now + duration + 0.3)

  // souffle ascendant
  noise(audio, {
    duration: duration * 0.95,
    gain: 0.035,
    type: 'bandpass',
    freq: 600,
    q: 1.4,
    sweepTo: 5200,
  })

  // battements de cœur
  for (let i = 0; i < 5; i += 1) {
    const at = now + duration - 1.2 + i * 0.24
    tone(audio, { freq: 58, duration: 0.16, type: 'sine', gain: 0.2, delay: at - audio.currentTime })
    tone(audio, { freq: 44, duration: 0.18, type: 'sine', gain: 0.13, delay: at - audio.currentTime + 0.08 })
  }

  const stop = () => {
    try {
      gain.gain.cancelScheduledValues(audio.currentTime)
      gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), audio.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.1)
      osc.stop(audio.currentTime + 0.14)
      osc2.stop(audio.currentTime + 0.14)
      tremolo.stop(audio.currentTime + 0.14)
    } catch {
      // nœud déjà arrêté
    }
  }
  comboStop = stop
  return stop
}

/** Révélation du super combo : accord, impact, étincelles. */
export function playComboReveal() {
  const audio = ensureContext()
  if (!audio || muted) return
  if (comboStop) {
    comboStop()
    comboStop = null
  }
  const root = 261.63
  ;[1, 1.5, 2, 3].forEach((ratio, i) => {
    tone(audio, {
      freq: root * ratio,
      duration: 1.1,
      type: 'triangle',
      gain: 0.13,
      delay: i * 0.03,
    })
  })
  noise(audio, { duration: 0.7, gain: 0.1, type: 'highpass', freq: 1800 })
  ;[1046.5, 1318.5, 1567.98, 2093].forEach((freq, i) => {
    tone(audio, { freq, duration: 0.35, type: 'sine', gain: 0.09, delay: 0.12 + i * 0.08 })
  })
}

/** Super combo bloqué (solde négatif). */
export function playComboPending() {
  const audio = ensureContext()
  if (!audio || muted) return
  tone(audio, { freq: 330, duration: 0.22, type: 'square', gain: 0.08 })
  tone(audio, { freq: 247, duration: 0.3, type: 'square', gain: 0.08, delay: 0.16 })
  tone(audio, { freq: 165, duration: 0.45, type: 'square', gain: 0.07, delay: 0.32 })
}

const prizeRoots: Record<string, number> = {
  crypto_win1: 392, crypto_win2: 440, crypto_win3: 494, crypto_win4: 587, crypto_win5: 659,
  mini: 523, minor: 392, major: 330, grand: 262, jackpot: 196,
}

/** Signature de suspense propre à chaque famille de prix. */
export function startPrizeSuspense(categoryId: string, durationMs = 1800): () => void {
  const audio = ensureContext()
  if (!audio || muted) return () => {}
  const root = prizeRoots[categoryId] ?? 440
  const started = audio.currentTime
  const osc = audio.createOscillator()
  const filter = audio.createBiquadFilter()
  const gain = audio.createGain()
  osc.type = categoryId === 'jackpot' || categoryId === 'grand' ? 'sawtooth' : 'triangle'
  osc.frequency.setValueAtTime(root / 2, started)
  osc.frequency.exponentialRampToValueAtTime(root, started + durationMs / 1000)
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(500, started)
  filter.frequency.exponentialRampToValueAtTime(categoryId === 'jackpot' ? 3600 : 2200, started + durationMs / 1000)
  gain.gain.setValueAtTime(0.0001, started)
  gain.gain.exponentialRampToValueAtTime(categoryId === 'jackpot' ? 0.13 : 0.065, started + durationMs / 1000 * 0.8)
  gain.gain.exponentialRampToValueAtTime(0.0001, started + durationMs / 1000 + 0.2)
  osc.connect(filter); filter.connect(gain); gain.connect(master as GainNode)
  osc.start(started); osc.stop(started + durationMs / 1000 + 0.25)
  const pulse = window.setInterval(() => tone(audio, { freq: root / 2, duration: 0.12, type: 'sine', gain: categoryId === 'jackpot' ? 0.12 : 0.045 }), categoryId === 'jackpot' ? 380 : 650)
  let stopped = false
  return () => {
    if (stopped) return
    stopped = true
    window.clearInterval(pulse)
    try { gain.gain.cancelScheduledValues(audio.currentTime); gain.gain.setTargetAtTime(0.0001, audio.currentTime, 0.04) } catch { /* already stopped */ }
  }
}

/** Accord de révélation distinct pour Crypto Wins, tiers et jackpot. */
export function playPrizeReveal(categoryId: string) {
  const audio = ensureContext()
  if (!audio || muted) return
  const root = prizeRoots[categoryId] ?? 440
  const count = categoryId === 'jackpot' ? 6 : categoryId === 'grand' ? 5 : categoryId.startsWith('crypto_win') ? Number(categoryId.slice(-1)) + 1 : 3
  for (let index = 0; index < count; index += 1) tone(audio, { freq: root * (1 + index * 0.25), duration: categoryId === 'jackpot' ? 0.55 : 0.28, type: categoryId === 'jackpot' ? 'sine' : 'triangle', gain: categoryId === 'jackpot' ? 0.16 : 0.1, delay: index * (categoryId === 'jackpot' ? 0.13 : 0.07) })
  if (categoryId === 'jackpot' || categoryId === 'grand') noise(audio, { duration: 0.65, gain: 0.08, type: 'highpass', freq: 2500 })
}
