<script>
  import { onMount, onDestroy } from 'svelte'
  import { createEventDispatcher } from 'svelte'
  import { generateBackground, getApiKey, getModel, PROMPT_SUGGESTIONS } from '../lib/openrouter.js'

  export let scene = 'particles'   // 'particles' | 'rain' | 'stars' | string (data URL)
  export let opacity = 0.85

  const dispatch = createEventDispatcher()

  const scenes = [
    { id: 'particles', label: 'Particles', icon: '✨' },
    { id: 'rain', label: 'Rain', icon: '🌧️' },
    { id: 'stars', label: 'Stars', icon: '⭐' },
    { id: 'waves', label: 'Waves', icon: '〰️' },
    { id: 'none', label: 'None', icon: '◻️' },
  ]

  let canvas
  let animFrame
  let aiImageUrl = null
  let isGenerating = false
  let genError = ''
  let prompt = PROMPT_SUGGESTIONS[0]
  let showPromptInput = false

  // ── Canvas scene renderers ─────────────────────────────────────────────
  let particles = []
  let raindrops = []
  let stars = []

  function initParticles(w, h) {
    particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2.5 + 0.5,
      dx: (Math.random() - 0.5) * 0.3,
      dy: -(Math.random() * 0.4 + 0.1),
      opacity: Math.random() * 0.5 + 0.1,
      life: Math.random(),
    }))
  }

  function initRain(w, h) {
    raindrops = Array.from({ length: 120 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      speed: Math.random() * 6 + 4,
      length: Math.random() * 18 + 8,
      opacity: Math.random() * 0.35 + 0.08,
    }))
  }

  function initStars(w, h) {
    stars = Array.from({ length: 180 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.5 + 0.2,
      twinkle: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.02 + 0.005,
    }))
  }

  function drawParticles(ctx, w, h) {
    const accentRaw = getComputedStyle(document.documentElement)
      .getPropertyValue('--accent').trim() || '#9B8EC4'

    particles.forEach(p => {
      p.x += p.dx
      p.y += p.dy
      p.life += 0.003
      if (p.life > 1 || p.y < -10) {
        p.x = Math.random() * w
        p.y = h + 10
        p.life = 0
        p.opacity = Math.random() * 0.5 + 0.1
      }
      const alpha = p.opacity * Math.sin(p.life * Math.PI)
      ctx.save()
      ctx.globalAlpha = alpha * opacity
      ctx.fillStyle = accentRaw
      ctx.shadowColor = accentRaw
      ctx.shadowBlur = 6
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    })
  }

  function drawRain(ctx, w, h) {
    ctx.strokeStyle = 'rgba(180, 210, 240, 0.5)'
    ctx.lineWidth = 0.7
    raindrops.forEach(d => {
      d.y += d.speed
      if (d.y > h + d.length) {
        d.y = -d.length
        d.x = Math.random() * w
      }
      ctx.save()
      ctx.globalAlpha = d.opacity * opacity
      ctx.beginPath()
      ctx.moveTo(d.x, d.y)
      ctx.lineTo(d.x - 1, d.y + d.length)
      ctx.stroke()
      ctx.restore()
    })
  }

  function drawStars(ctx, w, h) {
    stars.forEach(s => {
      s.twinkle += s.speed
      const alpha = (0.4 + Math.sin(s.twinkle) * 0.4) * opacity
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.fillStyle = '#fff'
      ctx.shadowColor = '#fff'
      ctx.shadowBlur = s.r > 1 ? 4 : 0
      ctx.beginPath()
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    })
  }

  function drawWaves(ctx, w, h, t) {
    const accentRaw = getComputedStyle(document.documentElement)
      .getPropertyValue('--accent').trim() || '#9B8EC4'

    for (let i = 0; i < 4; i++) {
      ctx.save()
      ctx.globalAlpha = (0.06 + i * 0.025) * opacity
      ctx.strokeStyle = accentRaw
      ctx.lineWidth = 1.5
      ctx.beginPath()
      for (let x = 0; x < w; x += 2) {
        const y = h * (0.3 + i * 0.15) +
          Math.sin((x / w) * Math.PI * 4 + t * 0.5 + i * 1.2) * (20 + i * 8) +
          Math.sin((x / w) * Math.PI * 7 + t * 0.3 + i) * (8 + i * 3)
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      }
      ctx.stroke()
      ctx.restore()
    }
  }

  let t = 0
  function renderFrame() {
    animFrame = requestAnimationFrame(renderFrame)
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const { width: w, height: h } = canvas
    ctx.clearRect(0, 0, w, h)
    t += 0.016

    if (scene === 'particles') drawParticles(ctx, w, h)
    else if (scene === 'rain') drawRain(ctx, w, h)
    else if (scene === 'stars') drawStars(ctx, w, h)
    else if (scene === 'waves') drawWaves(ctx, w, h, t)
  }

  function resize() {
    if (!canvas) return
    canvas.width = canvas.offsetWidth * devicePixelRatio
    canvas.height = canvas.offsetHeight * devicePixelRatio
    const ctx = canvas.getContext('2d')
    ctx.scale(devicePixelRatio, devicePixelRatio)
    const w = canvas.offsetWidth
    const h = canvas.offsetHeight
    initParticles(w, h)
    initRain(w, h)
    initStars(w, h)
  }

  onMount(() => {
    resize()
    window.addEventListener('resize', resize)
    animFrame = requestAnimationFrame(renderFrame)
  })

  onDestroy(() => {
    cancelAnimationFrame(animFrame)
    window.removeEventListener('resize', resize)
  })

  // ── AI generation ─────────────────────────────────────────────────────
  async function generateAI() {
    const apiKey = getApiKey()
    if (!apiKey) {
      dispatch('needsApiKey')
      return
    }
    isGenerating = true
    genError = ''
    try {
      const url = await generateBackground(prompt, getModel(), apiKey)
      aiImageUrl = url
      scene = 'ai'
      dispatch('change', 'ai')
    } catch (e) {
      genError = e.message
    } finally {
      isGenerating = false
    }
  }

  function randomPrompt() {
    const idx = Math.floor(Math.random() * PROMPT_SUGGESTIONS.length)
    prompt = PROMPT_SUGGESTIONS[idx]
  }

  export function setScene(s) {
    scene = s
    if (s !== 'ai') aiImageUrl = null
  }
</script>

<div class="bg-system">
  <!-- Canvas scene layer -->
  <canvas
    bind:this={canvas}
    class="bg-canvas"
    class:hidden={scene === 'ai' || scene === 'none'}
  ></canvas>

  <!-- AI image layer -->
  {#if aiImageUrl && scene === 'ai'}
    <div
      class="ai-image fade-in"
      style="background-image: url({aiImageUrl}); opacity: {opacity}"
    ></div>
  {/if}

  <!-- Controls overlay -->
  <div class="bg-controls">
    <!-- Scene selector -->
    <div class="scene-tabs">
      {#each scenes as s}
        <button
          class="scene-btn"
          class:active={scene === s.id}
          on:click={() => { scene = s.id; dispatch('change', s.id) }}
          title={s.label}
        >
          {s.icon}
        </button>
      {/each}
      {#if aiImageUrl}
        <button
          class="scene-btn"
          class:active={scene === 'ai'}
          on:click={() => scene = 'ai'}
          title="AI Generated"
        >🎨</button>
      {/if}
    </div>

    <!-- Opacity -->
    <div class="opacity-ctrl">
      <span class="ctrl-label">Opacity</span>
      <input type="range" min="0.1" max="1" step="0.05" bind:value={opacity} />
    </div>

    <!-- AI generation -->
    <div class="ai-section">
      <div class="ai-header">
        <span class="ctrl-label">🤖 AI Background</span>
        <button class="btn btn-icon" on:click={randomPrompt} title="Random prompt">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6">
            <path d="M1 4s1-3 5-3 5 3 5 3"/>
            <path d="M11 8s-1 3-5 3-5-3-5-3"/>
            <path d="M9 2l2 2-2 2M3 10L1 8l2-2"/>
          </svg>
        </button>
      </div>
      <textarea
        class="prompt-input"
        rows="2"
        placeholder="Describe your lofi background…"
        bind:value={prompt}
      ></textarea>
      <button
        class="btn btn-accent generate-btn"
        on:click={generateAI}
        disabled={isGenerating}
      >
        {#if isGenerating}
          <span class="spinner"></span> Generating…
        {:else}
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6">
            <path d="M6 1v10M1 6h10"/>
          </svg>
          Generate
        {/if}
      </button>
      {#if genError}
        <p class="gen-error fade-in">{genError}</p>
      {/if}
    </div>
  </div>
</div>

<style>
  .bg-system {
    position: relative;
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  .bg-canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    border-radius: var(--radius-md);
  }

  .bg-canvas.hidden {
    display: none;
  }

  .ai-image {
    position: absolute;
    inset: 0;
    background-size: cover;
    background-position: center;
    border-radius: var(--radius-md);
    transition: opacity 0.6s ease;
  }

  .bg-controls {
    position: relative;
    z-index: 2;
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 4px;
    height: 100%;
    overflow-y: auto;
  }

  .scene-tabs {
    display: flex;
    gap: 4px;
    flex-wrap: wrap;
  }

  .scene-btn {
    width: 34px;
    height: 34px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--radius-sm);
    border: 1px solid var(--panel-border);
    background: var(--panel-bg-light);
    cursor: pointer;
    font-size: 16px;
    transition: all var(--transition);
  }

  .scene-btn:hover {
    border-color: var(--accent);
    background: var(--accent-dim);
    transform: scale(1.08);
  }

  .scene-btn.active {
    border-color: var(--accent);
    background: var(--accent-dim);
    box-shadow: 0 0 10px var(--accent-glow);
  }

  .opacity-ctrl {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .ctrl-label {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    color: var(--text-muted);
    white-space: nowrap;
  }

  .ai-section {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px;
    background: rgba(0,0,0,0.15);
    border-radius: var(--radius-md);
    border: 1px solid var(--panel-border);
  }

  .ai-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .prompt-input {
    resize: none;
    font-size: 12px;
    line-height: 1.45;
    border-radius: var(--radius-sm);
  }

  .generate-btn {
    width: 100%;
    justify-content: center;
    gap: 6px;
  }

  .generate-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .spinner {
    display: inline-block;
    width: 10px;
    height: 10px;
    border: 2px solid currentColor;
    border-top-color: transparent;
    border-radius: 50%;
    animation: spin 0.6s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .gen-error {
    font-size: 11px;
    color: var(--red);
    line-height: 1.4;
    word-break: break-word;
  }
</style>
