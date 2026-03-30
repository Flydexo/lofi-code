<script>
  import { onDestroy } from 'svelte'
  import { ambientLayers } from '../lib/presets.js'

  // Web Audio nodes for noise-based ambient sounds
  let audioCtx = null
  let layers = ambientLayers.map(l => ({ ...l, volume: 0, node: null, gainNode: null }))

  function getCtx() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)()
    }
    if (audioCtx.state === 'suspended') audioCtx.resume()
    return audioCtx
  }

  // ── White/brown/pink noise generators ────────────────────────────────────
  function createNoiseBuffer(ctx, type = 'brown') {
    const bufferSize = ctx.sampleRate * 2
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)

    if (type === 'white') {
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1
      }
    } else if (type === 'brown') {
      let lastOut = 0
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1
        data[i] = (lastOut + 0.02 * white) / 1.02
        lastOut = data[i]
        data[i] *= 3.5
      }
    } else if (type === 'pink') {
      let b0=0, b1=0, b2=0, b3=0, b4=0, b5=0, b6=0
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1
        b0 = 0.99886*b0 + white*0.0555179; b1 = 0.99332*b1 + white*0.0750759
        b2 = 0.96900*b2 + white*0.1538520; b3 = 0.86650*b3 + white*0.3104856
        b4 = 0.55000*b4 + white*0.5329522; b5 = -0.7616*b5 - white*0.0168980
        data[i] = (b0+b1+b2+b3+b4+b5+b6 + white*0.5362) * 0.11
        b6 = white * 0.115926
      }
    }

    return buffer
  }

  function createNoiseSource(ctx, buffer) {
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true
    return source
  }

  function createFilteredNoise(ctx, noiseType, lpfFreq, hpfFreq) {
    const buffer = createNoiseBuffer(ctx, noiseType)
    const source = createNoiseSource(ctx, buffer)

    const lpf = ctx.createBiquadFilter()
    lpf.type = 'lowpass'
    lpf.frequency.value = lpfFreq

    const hpf = ctx.createBiquadFilter()
    hpf.type = 'highpass'
    hpf.frequency.value = hpfFreq

    source.connect(hpf)
    hpf.connect(lpf)

    return { source, output: lpf }
  }

  // ── Specific ambient sound creators ──────────────────────────────────────
  function createAmbientNode(ctx, layerId) {
    switch (layerId) {
      case 'rain': {
        // Rain = pink noise, filtered through band
        const { source, output } = createFilteredNoise(ctx, 'pink', 4000, 200)
        // Add subtle reverb-like effect with a delay
        const delay = ctx.createDelay()
        delay.delayTime.value = 0.04
        const delayGain = ctx.createGain()
        delayGain.gain.value = 0.3
        output.connect(delay)
        delay.connect(delayGain)
        delayGain.connect(output)
        source.start()
        return { source, output }
      }
      case 'cafe': {
        // Café = brown noise + some mid frequencies (crowd murmur)
        const { source, output } = createFilteredNoise(ctx, 'brown', 800, 80)
        source.start()
        return { source, output }
      }
      case 'fire': {
        // Fire = low brown noise with slight crackle (white noise transients)
        const { source: s1, output: o1 } = createFilteredNoise(ctx, 'brown', 300, 20)
        const { source: s2, output: o2 } = createFilteredNoise(ctx, 'white', 8000, 3000)
        const merger = ctx.createGain()
        merger.gain.value = 0.5
        o2.connect(merger)
        s1.start(); s2.start()
        o1.connect(merger)
        return { source: s1, output: merger, extra: s2 }
      }
      case 'birds': {
        // Birds = pink noise filtered to high freq
        const { source, output } = createFilteredNoise(ctx, 'pink', 12000, 2000)
        source.start()
        return { source, output }
      }
      case 'vinyl': {
        // Vinyl crackle = white noise + heavy lowpass
        const { source, output } = createFilteredNoise(ctx, 'white', 6000, 50)
        source.start()
        return { source, output }
      }
      default:
        return null
    }
  }

  function setLayerVolume(layerId, volume) {
    const layer = layers.find(l => l.id === layerId)
    if (!layer) return

    const ctx = getCtx()

    if (volume > 0 && !layer.node) {
      // Start the ambient node
      const node = createAmbientNode(ctx, layerId)
      if (!node) return

      const gainNode = ctx.createGain()
      gainNode.gain.value = volume * 0.5 // scale down to sensible level
      node.output.connect(gainNode)
      gainNode.connect(ctx.destination)

      layer.node = node
      layer.gainNode = gainNode
      layers = [...layers]
    } else if (volume === 0 && layer.node) {
      // Stop the ambient node
      try {
        layer.node.source.stop()
        if (layer.node.extra) layer.node.extra.stop()
      } catch (_) {}
      layer.gainNode?.disconnect()
      layer.node = null
      layer.gainNode = null
      layers = [...layers]
    } else if (layer.gainNode) {
      // Just update volume
      layer.gainNode.gain.setTargetAtTime(volume * 0.5, ctx.currentTime, 0.1)
    }

    layer.volume = volume
    layers = [...layers]
  }

  onDestroy(() => {
    layers.forEach(l => {
      try { l.node?.source?.stop() } catch (_) {}
      try { l.node?.extra?.stop() } catch (_) {}
      l.gainNode?.disconnect()
    })
    audioCtx?.close()
  })
</script>

<div class="ambient-mixer">
  <div class="mixer-title">
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6">
      <path d="M1 4h2m0 0V2m0 2v2M3 4h8M7 8H5m0 0V6m0 2v2M5 8H1M9 8h2"/>
    </svg>
    Ambient
  </div>
  {#each layers as layer}
    <div class="layer-row">
      <span class="layer-icon" title={layer.name}>{layer.icon}</span>
      <span class="layer-name">{layer.name}</span>
      <div class="layer-slider-wrap">
        <input
          type="range"
          min="0"
          max="1"
          step="0.02"
          value={layer.volume}
          on:input={e => setLayerVolume(layer.id, parseFloat(e.target.value))}
          style="--accent: {layer.color}"
        />
      </div>
      <span class="layer-vol" style="color: {layer.volume > 0 ? layer.color : 'var(--text-muted)'}">
        {layer.volume > 0 ? Math.round(layer.volume * 100) : '—'}
      </span>
    </div>
  {/each}
</div>

<style>
  .ambient-mixer {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .mixer-title {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-muted);
    margin-bottom: 2px;
  }

  .layer-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .layer-icon {
    font-size: 15px;
    flex-shrink: 0;
    width: 20px;
    text-align: center;
  }

  .layer-name {
    font-size: 12px;
    color: var(--text-secondary);
    width: 58px;
    flex-shrink: 0;
  }

  .layer-slider-wrap {
    flex: 1;
  }

  .layer-vol {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    min-width: 24px;
    text-align: right;
    flex-shrink: 0;
    transition: color 0.2s;
  }
</style>
