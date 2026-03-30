<script>
  import { onMount } from 'svelte'
  import Editor from './components/Editor.svelte'
  import Transport from './components/Transport.svelte'
  import PresetPanel from './components/PresetPanel.svelte'
  import Background from './components/Background.svelte'
  import AmbientMixer from './components/AmbientMixer.svelte'
  import Visualizer from './components/Visualizer.svelte'
  import ThemeSwitcher from './components/ThemeSwitcher.svelte'
  import HistoryPanel from './components/HistoryPanel.svelte'
  import SettingsModal from './components/SettingsModal.svelte'

  import { evalPattern, stopAll, on as onAudio, setCpm } from './lib/strudel.js'
  import { themes } from './lib/themes.js'
  import { getSettings, saveSettings, saveToHistory } from './lib/storage.js'

  // ── State ───────────────────────────────────────────────────────────────
  let settings = getSettings()
  let activeTheme = settings.theme
  let bpm = settings.bpm
  let isPlaying = false
  let editorError = null
  let showSettings = false
  let showHistory = false
  let editorRef

  // ── Theme ────────────────────────────────────────────────────────────────
  $: {
    document.documentElement.setAttribute('data-theme', activeTheme === 'night-study' ? '' : activeTheme)
    saveSettings({ theme: activeTheme })
  }

  // Accent color for visualizer
  $: accentColor = themes.find(t => t.id === activeTheme)?.accent || '#9B8EC4'

  // ── Audio events ─────────────────────────────────────────────────────────
  onMount(() => {
    const unsubPlay  = onAudio('play',  () => { isPlaying = true;  editorError = null })
    const unsubStop  = onAudio('stop',  () => { isPlaying = false })
    const unsubError = onAudio('error', (msg) => { editorError = msg; isPlaying = false })
    return () => { unsubPlay(); unsubStop(); unsubError() }
  })

  // ── Play / Stop ───────────────────────────────────────────────────────────
  async function handlePlay() {
    const code = editorRef?.getCode()
    if (!code?.trim()) return
    editorError = null
    try {
      await evalPattern(code)
    } catch (e) {
      editorError = String(e)
    }
  }

  function handleStop() {
    stopAll()
  }

  // ── Eval from editor Ctrl+Enter ───────────────────────────────────────────
  async function handleEval(e) {
    const code = e.detail
    editorError = null
    try {
      await evalPattern(code)
    } catch (err) {
      editorError = String(err)
    }
  }

  // ── BPM ──────────────────────────────────────────────────────────────────
  function handleBpm(e) {
    bpm = e.detail
    setCpm(bpm)
    saveSettings({ bpm })
  }

  // ── Preset select ─────────────────────────────────────────────────────────
  function handlePreset(e) {
    const preset = e.detail
    editorRef?.setCode(preset.code)
    if (preset.bpm) {
      bpm = preset.bpm
      setCpm(bpm)
    }
  }

  // ── Save ─────────────────────────────────────────────────────────────────
  function handleSave() {
    const code = editorRef?.getCode()
    if (!code?.trim()) return
    const name = window.prompt('Name this pattern:', `Pattern ${new Date().toLocaleTimeString()}`)
    if (name === null) return // cancelled
    saveToHistory({ name: name.trim() || undefined, code, theme: activeTheme, bpm })
    // Visual feedback via button handled in Transport
  }

  // ── History load ─────────────────────────────────────────────────────────
  function handleHistoryLoad(e) {
    const entry = e.detail
    editorRef?.setCode(entry.code)
    if (entry.bpm) bpm = entry.bpm
    if (entry.theme) {
      activeTheme = entry.theme
    }
  }

  // ── Sidebar panel toggle ──────────────────────────────────────────────────
  let rightPanel = 'background' // 'background' | 'ambient'
</script>

<!-- Grain overlay -->
<div class="grain-overlay" aria-hidden="true"></div>

<div class="app-layout">
  <!-- ── TOP BAR ─────────────────────────────────────────────────────── -->
  <header class="topbar">
    <div class="topbar-left">
      <div class="logo">
        <span class="logo-icon">🎵</span>
        <span class="logo-text">Lofi <span class="logo-accent">Code</span></span>
      </div>
    </div>

    <div class="topbar-center">
      <ThemeSwitcher {activeTheme} on:change={e => activeTheme = e.detail} />
    </div>

    <div class="topbar-right">
      <button
        class="btn btn-icon"
        on:click={() => showHistory = true}
        title="Saved patterns"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6">
          <circle cx="7" cy="7" r="6"/>
          <path d="M7 3.5V7l2.5 2.5"/>
        </svg>
      </button>
      <button
        class="btn btn-icon"
        on:click={() => showSettings = true}
        title="Settings"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6">
          <circle cx="7" cy="7" r="2.5"/>
          <path d="M7 1v1.5M7 11.5V13M1 7h1.5M11.5 7H13M2.64 2.64l1.06 1.06M10.3 10.3l1.06 1.06M2.64 11.36l1.06-1.06M10.3 3.7l1.06-1.06"/>
        </svg>
      </button>
    </div>
  </header>

  <!-- ── MAIN CONTENT ───────────────────────────────────────────────── -->
  <main class="main-area">
    <!-- LEFT: Preset Panel -->
    <aside class="panel preset-sidebar">
      <div class="panel-header">
        <span>Presets</span>
        <span class="tag">{37}</span>
      </div>
      <div class="panel-content-scroll">
        <PresetPanel on:select={handlePreset} />
      </div>
    </aside>

    <!-- CENTER: Editor + Transport + Visualizer -->
    <section class="editor-section">
      <!-- Transport bar -->
      <Transport
        {isPlaying}
        {bpm}
        on:play={handlePlay}
        on:stop={handleStop}
        on:bpmchange={handleBpm}
        on:save={handleSave}
      />

      <!-- Visualizer -->
      <Visualizer {isPlaying} {accentColor} />

      <!-- Code editor -->
      <div class="editor-shell panel">
        <div class="panel-header">
          <span>Pattern Editor</span>
          <span class="shortcut-badge">Ctrl+Enter to run</span>
        </div>
        <div class="editor-body">
          <Editor
            bind:this={editorRef}
            errorLine={editorError}
            on:eval={handleEval}
          />
        </div>
      </div>
    </section>

    <!-- RIGHT: Background + Ambient -->
    <aside class="panel right-sidebar">
      <!-- Tab nav -->
      <div class="panel-header tab-header">
        <button
          class="tab-btn"
          class:active={rightPanel === 'background'}
          on:click={() => rightPanel = 'background'}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="1" y="1" width="10" height="10" rx="2"/>
            <path d="M1 8l3-3 2.5 2.5L9 5l2 2"/>
          </svg>
          Background
        </button>
        <button
          class="tab-btn"
          class:active={rightPanel === 'ambient'}
          on:click={() => rightPanel = 'ambient'}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M1 4h2M9 4h2M1 8h2M9 8h2M3 4h6M3 8h6"/>
          </svg>
          Ambient
        </button>
      </div>

      <div class="panel-content-scroll">
        {#if rightPanel === 'background'}
          <Background on:needsApiKey={() => showSettings = true} />
        {:else}
          <div class="ambient-wrap">
            <AmbientMixer />
          </div>
        {/if}
      </div>
    </aside>
  </main>
</div>

<!-- Modals -->
<SettingsModal bind:open={showSettings} />
<HistoryPanel
  bind:open={showHistory}
  on:load={handleHistoryLoad}
/>

<style>
  /* ── Layout ──────────────────────────────────────────────────────────── */
  .app-layout {
    height: 100vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  /* ── Top bar ─────────────────────────────────────────────────────────── */
  .topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 16px;
    background: var(--panel-bg);
    border-bottom: 1px solid var(--panel-border);
    flex-shrink: 0;
    gap: 12px;
    z-index: 10;
  }

  .topbar-left, .topbar-right {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .topbar-center {
    flex: 1;
    display: flex;
    justify-content: center;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .topbar-center::-webkit-scrollbar { display: none; }

  .logo {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: -0.02em;
    white-space: nowrap;
  }

  .logo-icon { font-size: 18px; }

  .logo-accent {
    color: var(--accent);
    text-shadow: 0 0 12px var(--accent-glow);
  }

  /* ── Main 3-column area ──────────────────────────────────────────────── */
  .main-area {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: 220px 1fr 260px;
    gap: 10px;
    padding: 10px;
    overflow: hidden;
  }

  /* ── Sidebar shared ──────────────────────────────────────────────────── */
  .preset-sidebar,
  .right-sidebar {
    display: flex;
    flex-direction: column;
    min-height: 0;
    overflow: hidden;
  }

  .panel-content-scroll {
    flex: 1;
    overflow-y: auto;
    padding: 12px;
    min-height: 0;
  }

  /* ── Editor section ──────────────────────────────────────────────────── */
  .editor-section {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-height: 0;
  }

  .editor-shell {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }

  .editor-body {
    flex: 1;
    min-height: 0;
    padding: 8px;
    overflow: hidden;
  }

  .shortcut-badge {
    font-size: 10px;
    color: var(--text-muted);
    opacity: 0.7;
  }

  /* ── Right sidebar tabs ──────────────────────────────────────────────── */
  .tab-header {
    padding: 8px 12px;
    gap: 6px;
  }

  .tab-btn {
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 5px 10px;
    border-radius: var(--radius-sm);
    border: 1px solid transparent;
    background: none;
    color: var(--text-muted);
    font-family: inherit;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    transition: all var(--transition);
  }

  .tab-btn:hover {
    color: var(--text-primary);
    background: var(--panel-bg-light);
  }

  .tab-btn.active {
    background: var(--accent-dim);
    border-color: var(--accent);
    color: var(--accent);
  }

  .ambient-wrap {
    padding: 4px 0;
  }

  /* ── Responsive ──────────────────────────────────────────────────────── */
  @media (max-width: 900px) {
    .main-area {
      grid-template-columns: 1fr;
      grid-template-rows: auto 1fr auto;
    }

    .preset-sidebar {
      max-height: 220px;
    }

    .right-sidebar {
      max-height: 300px;
    }
  }
</style>
