<script>
  import { onMount, onDestroy } from 'svelte'
  import { getAnalyser } from '../lib/strudel.js'

  export let isPlaying = false
  export let accentColor = '#9B8EC4'

  let canvas
  let animFrame
  let analyser
  let dataArray

  function draw() {
    if (!canvas) return
    animFrame = requestAnimationFrame(draw)

    analyser = analyser || getAnalyser()
    if (!analyser) {
      drawIdle()
      return
    }

    if (!dataArray) {
      dataArray = new Uint8Array(analyser.frequencyBinCount)
    }

    analyser.getByteFrequencyData(dataArray)
    renderBars(dataArray)
  }

  function drawIdle() {
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const { width, height } = canvas
    ctx.clearRect(0, 0, width, height)

    const barCount = 24
    const barW = (width - (barCount - 1) * 3) / barCount
    for (let i = 0; i < barCount; i++) {
      const idleH = 2 + Math.sin(Date.now() / 1000 + i * 0.5) * 1.5
      const x = i * (barW + 3)
      ctx.fillStyle = 'rgba(255,255,255,0.06)'
      ctx.beginPath()
      ctx.roundRect(x, height - idleH, barW, idleH, 2)
      ctx.fill()
    }
  }

  function renderBars(data) {
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const { width, height } = canvas
    ctx.clearRect(0, 0, width, height)

    const barCount = Math.min(data.length, 32)
    const barW = Math.floor((width - (barCount - 1) * 3) / barCount)

    for (let i = 0; i < barCount; i++) {
      const val = data[i] / 255
      const barH = Math.max(2, val * height * 0.92)
      const x = i * (barW + 3)
      const y = height - barH

      // Gradient per bar
      const grad = ctx.createLinearGradient(0, y, 0, height)
      grad.addColorStop(0, accentColor + 'dd')
      grad.addColorStop(0.5, accentColor + '88')
      grad.addColorStop(1, accentColor + '33')

      ctx.fillStyle = grad

      // Glow on tall bars
      if (val > 0.6) {
        ctx.shadowColor = accentColor
        ctx.shadowBlur = 8
      } else {
        ctx.shadowBlur = 0
      }

      ctx.beginPath()
      ctx.roundRect(x, y, barW, barH, [3, 3, 1, 1])
      ctx.fill()
    }

    ctx.shadowBlur = 0
  }

  onMount(() => {
    // Resize canvas to match its CSS size
    function resize() {
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      canvas.width = rect.width * devicePixelRatio
      canvas.height = rect.height * devicePixelRatio
      const ctx = canvas.getContext('2d')
      ctx.scale(devicePixelRatio, devicePixelRatio)
    }
    resize()
    window.addEventListener('resize', resize)
    animFrame = requestAnimationFrame(draw)
    return () => window.removeEventListener('resize', resize)
  })

  onDestroy(() => {
    cancelAnimationFrame(animFrame)
  })
</script>

<div class="visualizer">
  <canvas bind:this={canvas}></canvas>
  {#if !isPlaying}
    <div class="idle-label">no signal</div>
  {/if}
</div>

<style>
  .visualizer {
    position: relative;
    width: 100%;
    height: 48px;
    border-radius: var(--radius-sm);
    overflow: hidden;
    background: rgba(0,0,0,0.15);
    border: 1px solid var(--panel-border);
  }

  canvas {
    width: 100%;
    height: 100%;
    display: block;
  }

  .idle-label {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: var(--text-muted);
    opacity: 0.5;
    pointer-events: none;
  }
</style>
