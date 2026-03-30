<script>
  import { createEventDispatcher } from 'svelte'

  export let isPlaying = false
  export let bpm = 80
  export let onPlay = () => {}
  export let onStop = () => {}
  export let onSave = () => {}

  const dispatch = createEventDispatcher()

  let bpmInput = bpm

  function handlePlay() {
    dispatch('play')
    onPlay()
  }

  function handleStop() {
    dispatch('stop')
    onStop()
  }

  function handleBpmChange(e) {
    bpm = parseInt(e.target.value)
    dispatch('bpmchange', bpm)
  }

  function handleSave() {
    dispatch('save')
    onSave()
  }
</script>

<div class="transport">
  <!-- Play / Stop -->
  <div class="transport-controls">
    {#if !isPlaying}
      <button class="btn btn-play" on:click={handlePlay} title="Play (Ctrl+Enter)">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
          <path d="M3 1.5l9 5.5-9 5.5V1.5z"/>
        </svg>
        Play
      </button>
    {:else}
      <button class="btn btn-stop" on:click={handleStop} title="Stop">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
          <rect x="1" y="1" width="10" height="10" rx="1"/>
        </svg>
        Stop
      </button>
    {/if}
  </div>

  <!-- Status indicator -->
  <div class="status-dot-wrap">
    <span class="status-dot" class:active={isPlaying} class:pulse={isPlaying}></span>
    <span class="status-label">{isPlaying ? 'Playing' : 'Stopped'}</span>
  </div>

  <!-- BPM -->
  <div class="bpm-control">
    <label class="bpm-label" for="bpm-range">BPM</label>
    <input
      id="bpm-range"
      type="range"
      min="50"
      max="140"
      step="1"
      bind:value={bpm}
      on:input={handleBpmChange}
      class="bpm-slider"
      title="Beats per minute: {bpm}"
    />
    <span class="bpm-value">{bpm}</span>
  </div>

  <!-- Spacer -->
  <div class="flex-1"></div>

  <!-- Save -->
  <button class="btn btn-icon save-btn" on:click={handleSave} title="Save pattern">
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5">
      <path d="M2 11V3a1 1 0 011-1h7l2 2v7a1 1 0 01-1 1H3a1 1 0 01-1-1z"/>
      <path d="M4 2v3h5V2"/>
      <path d="M4 7h6v4H4z"/>
    </svg>
  </button>

  <!-- Hint -->
  <span class="shortcut-hint">Ctrl+Enter to run</span>
</div>

<style>
  .transport {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 14px;
    background: var(--panel-bg);
    border: 1px solid var(--panel-border);
    border-radius: var(--radius-md);
    flex-wrap: wrap;
  }

  .transport-controls {
    flex-shrink: 0;
  }

  .btn-play {
    background: var(--accent-dim);
    border-color: var(--accent);
    color: var(--accent);
    font-weight: 600;
    min-width: 82px;
  }

  .btn-play:hover {
    background: var(--accent);
    color: var(--dark-bg);
    box-shadow: 0 0 20px var(--accent-glow);
  }

  .btn-stop {
    background: rgba(196, 122, 122, 0.15);
    border-color: var(--red);
    color: var(--red);
    min-width: 82px;
  }

  .btn-stop:hover {
    background: var(--red);
    color: white;
  }

  .status-dot-wrap {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .status-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--text-muted);
    transition: background 0.3s;
  }

  .status-dot.active {
    background: var(--green);
    box-shadow: 0 0 8px rgba(134, 184, 146, 0.6);
  }

  .status-label {
    font-size: 11px;
    color: var(--text-muted);
    letter-spacing: 0.04em;
    text-transform: uppercase;
    font-weight: 500;
  }

  .bpm-control {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 140px;
  }

  .bpm-label {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--text-muted);
    flex-shrink: 0;
  }

  .bpm-slider {
    flex: 1;
  }

  .bpm-value {
    font-family: 'JetBrains Mono', monospace;
    font-size: 13px;
    font-weight: 500;
    color: var(--accent);
    min-width: 28px;
    text-align: right;
    flex-shrink: 0;
  }

  .flex-1 {
    flex: 1;
  }

  .save-btn {
    color: var(--text-secondary);
    flex-shrink: 0;
  }

  .save-btn:hover {
    color: var(--accent);
  }

  .shortcut-hint {
    font-size: 11px;
    color: var(--text-muted);
    opacity: 0.7;
    white-space: nowrap;
  }

  @media (max-width: 600px) {
    .shortcut-hint { display: none; }
    .bpm-control { min-width: 100px; }
  }
</style>
