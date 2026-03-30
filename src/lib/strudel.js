/**
 * Strudel audio engine wrapper.
 *
 * Strudel initialisation must happen after a user gesture (browser autoplay policy).
 * Call initStrudel() on first click, then evalPattern(code) to play.
 */

let strudelRepl = null
let audioCtx = null
let analyserNode = null
let isInitialised = false

// ── Svelte-compatible reactive state ──────────────────────────────────────
export let isPlaying = false
export let error = null

// Simple event bus so components can subscribe
const listeners = { play: [], stop: [], error: [] }

export function on(event, fn) {
  listeners[event]?.push(fn)
  return () => {
    listeners[event] = listeners[event]?.filter(f => f !== fn)
  }
}

function emit(event, data) {
  listeners[event]?.forEach(fn => fn(data))
}

// ── Init ──────────────────────────────────────────────────────────────────
export async function initStrudel() {
  if (isInitialised) return

  try {
    const { repl } = await import('@strudel/core')
    const {
      initAudioOnFirstClick,
      getAudioContext,
      webaudioOutput,
    } = await import('@strudel/webaudio')

    await initAudioOnFirstClick()
    audioCtx = getAudioContext()

    // Create analyser for visualizer
    analyserNode = audioCtx.createAnalyser()
    analyserNode.fftSize = 64
    analyserNode.connect(audioCtx.destination)

    strudelRepl = repl({
      defaultOutput: webaudioOutput,
      getTime: () => audioCtx.currentTime,
      onSchedulerError: (e) => {
        error = String(e)
        emit('error', error)
      },
    })

    isInitialised = true
  } catch (e) {
    console.error('Strudel init failed:', e)
    throw e
  }
}

// ── Evaluate & play a Strudel code string ────────────────────────────────
export async function evalPattern(code) {
  if (!isInitialised) await initStrudel()

  // Resume suspended AudioContext (required after user gesture gap)
  if (audioCtx?.state === 'suspended') {
    await audioCtx.resume()
  }

  try {
    await strudelRepl.evaluate(code)
    await strudelRepl.scheduler.start()
    isPlaying = true
    error = null
    emit('play')
  } catch (e) {
    error = String(e)
    emit('error', error)
    throw e
  }
}

// ── Stop all audio ────────────────────────────────────────────────────────
export function stopAll() {
  if (!strudelRepl) return
  strudelRepl.scheduler.stop()
  isPlaying = false
  emit('stop')
}

// ── BPM control ───────────────────────────────────────────────────────────
export function setCpm(bpm) {
  if (!strudelRepl) return
  // Strudel uses cpm (cycles per minute) = bpm / beats-per-cycle (default 4)
  strudelRepl.scheduler.setCpm(bpm)
}

// ── Get analyser node for visualizer ─────────────────────────────────────
export function getAnalyser() {
  return analyserNode
}

export function getAudioContext() {
  return audioCtx
}
