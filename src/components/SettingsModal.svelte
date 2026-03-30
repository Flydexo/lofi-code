<script>
  import { createEventDispatcher } from 'svelte'
  import {
    getApiKey, setApiKey,
    getModel, setModel,
    IMAGE_MODELS, DEFAULT_MODEL
  } from '../lib/openrouter.js'

  export let open = false

  const dispatch = createEventDispatcher()

  let apiKey = getApiKey()
  let selectedModel = getModel()
  let customModel = ''
  let showKey = false
  let saved = false

  $: isCustom = selectedModel === '__custom__'

  function save() {
    setApiKey(apiKey)
    const finalModel = isCustom ? (customModel.trim() || DEFAULT_MODEL) : selectedModel
    setModel(finalModel)
    saved = true
    setTimeout(() => { saved = false }, 2000)
    dispatch('saved')
  }

  function close() {
    open = false
    dispatch('close')
  }

  function onKeydown(e) {
    if (e.key === 'Escape') close()
  }

  // Refresh values when modal opens
  $: if (open) {
    apiKey = getApiKey()
    selectedModel = getModel()
  }
</script>

<svelte:window on:keydown={onKeydown} />

{#if open}
  <!-- Backdrop -->
  <div class="backdrop" on:click|self={close} role="presentation">
    <div class="modal fade-in" role="dialog" aria-label="Settings">
      <!-- Header -->
      <div class="modal-header">
        <h2 class="modal-title">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6">
            <circle cx="8" cy="8" r="3"/>
            <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.05 3.05l1.42 1.42M11.53 11.53l1.42 1.42M3.05 12.95l1.42-1.42M11.53 4.47l1.42-1.42"/>
          </svg>
          Settings
        </h2>
        <button class="close-btn" on:click={close}>×</button>
      </div>

      <!-- Body -->
      <div class="modal-body">
        <!-- API Key -->
        <section class="settings-section">
          <h3 class="section-title">OpenRouter API Key</h3>
          <p class="section-desc">
            Required for AI background generation. Get a free key at
            <a href="https://openrouter.ai/keys" target="_blank" rel="noopener">openrouter.ai/keys</a>
          </p>
          <div class="key-input-wrap">
            {#if showKey}
              <input
                type="text"
                placeholder="sk-or-…"
                bind:value={apiKey}
                autocomplete="off"
                spellcheck="false"
              />
            {:else}
              <input
                type="password"
                placeholder="sk-or-…"
                bind:value={apiKey}
                autocomplete="off"
                spellcheck="false"
              />
            {/if}
            <button
              class="toggle-visibility"
              on:click={() => showKey = !showKey}
              title={showKey ? 'Hide key' : 'Show key'}
            >
              {showKey ? '🙈' : '👁️'}
            </button>
          </div>
          {#if apiKey}
            <p class="key-status success">✓ API key configured</p>
          {:else}
            <p class="key-status warn">⚠ No API key — AI backgrounds disabled</p>
          {/if}
        </section>

        <!-- Model selector -->
        <section class="settings-section">
          <h3 class="section-title">Image Generation Model</h3>
          <p class="section-desc">Model used for AI background generation via OpenRouter.</p>
          <select bind:value={selectedModel}>
            {#each IMAGE_MODELS as model}
              <option value={model.value}>{model.label}</option>
            {/each}
          </select>
          {#if isCustom}
            <input
              type="text"
              placeholder="e.g. stability/stable-diffusion-xl-base-1.0"
              bind:value={customModel}
              style="margin-top: 8px"
            />
          {/if}
          <p class="model-hint">
            Browse available models at
            <a href="https://openrouter.ai/models?task=image-generation" target="_blank" rel="noopener">
              openrouter.ai/models
            </a>
          </p>
        </section>

        <!-- About Strudel -->
        <section class="settings-section">
          <h3 class="section-title">About Strudel</h3>
          <p class="section-desc">
            This app uses <a href="https://strudel.cc" target="_blank" rel="noopener">Strudel</a>,
            an open-source live coding music framework (AGPL-3.0).
            Write patterns using TidalCycles mini-notation. Press
            <kbd>Ctrl+Enter</kbd> to evaluate.
          </p>
        </section>
      </div>

      <!-- Footer -->
      <div class="modal-footer">
        <button class="btn" on:click={close}>Cancel</button>
        <button class="btn btn-accent" on:click={save}>
          {#if saved}
            ✓ Saved!
          {:else}
            Save Settings
          {/if}
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.65);
    backdrop-filter: blur(4px);
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
  }

  .modal {
    background: var(--panel-bg);
    border: 1px solid var(--panel-border-hover);
    border-radius: var(--radius-xl);
    width: 100%;
    max-width: 480px;
    max-height: 90vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: var(--shadow-float);
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
    border-bottom: 1px solid var(--panel-border);
  }

  .modal-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 15px;
    font-weight: 600;
  }

  .close-btn {
    background: none;
    border: none;
    color: var(--text-muted);
    font-size: 22px;
    cursor: pointer;
    line-height: 1;
    padding: 2px 6px;
    border-radius: 4px;
    transition: color var(--transition);
  }

  .close-btn:hover { color: var(--text-primary); }

  .modal-body {
    flex: 1;
    overflow-y: auto;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  .settings-section {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .section-title {
    font-size: 13px;
    font-weight: 600;
    color: var(--text-primary);
  }

  .section-desc {
    font-size: 12px;
    color: var(--text-muted);
    line-height: 1.5;
  }

  .section-desc a, .model-hint a {
    color: var(--accent);
    text-decoration: none;
  }

  .section-desc a:hover, .model-hint a:hover {
    text-decoration: underline;
  }

  .key-input-wrap {
    position: relative;
    display: flex;
    align-items: center;
  }

  .key-input-wrap input {
    padding-right: 38px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 12px;
    letter-spacing: 0.04em;
  }

  .toggle-visibility {
    position: absolute;
    right: 8px;
    background: none;
    border: none;
    cursor: pointer;
    font-size: 14px;
    padding: 0;
    line-height: 1;
  }

  .key-status {
    font-size: 11px;
    font-weight: 500;
  }

  .key-status.success { color: var(--green); }
  .key-status.warn { color: var(--amber); }

  .model-hint {
    font-size: 11px;
    color: var(--text-muted);
    margin-top: 2px;
  }

  kbd {
    display: inline-block;
    padding: 1px 5px;
    background: var(--panel-bg-light);
    border: 1px solid var(--panel-border-hover);
    border-radius: 4px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    color: var(--accent);
  }

  .modal-footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding: 14px 20px;
    border-top: 1px solid var(--panel-border);
  }
</style>
