<script>
  import { createEventDispatcher } from 'svelte'
  import { themes } from '../lib/themes.js'

  export let activeTheme = 'night-study'
  const dispatch = createEventDispatcher()

  function select(id) {
    activeTheme = id
    dispatch('change', id)
  }
</script>

<div class="theme-switcher">
  {#each themes as theme}
    <button
      class="theme-btn"
      class:active={activeTheme === theme.id}
      on:click={() => select(theme.id)}
      title="{theme.label} — {theme.description}"
    >
      <span class="theme-swatch" style="background: {theme.accent}"></span>
      <span class="theme-emoji">{theme.emoji}</span>
      <span class="theme-label">{theme.label}</span>
    </button>
  {/each}
</div>

<style>
  .theme-switcher {
    display: flex;
    gap: 4px;
  }

  .theme-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 10px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--panel-border);
    background: var(--panel-bg-light);
    color: var(--text-muted);
    cursor: pointer;
    font-family: inherit;
    font-size: 11px;
    font-weight: 500;
    transition: all var(--transition);
    white-space: nowrap;
  }

  .theme-btn:hover {
    background: var(--accent-dim);
    border-color: var(--accent);
    color: var(--text-primary);
  }

  .theme-btn.active {
    background: var(--accent-dim);
    border-color: var(--accent);
    color: var(--text-primary);
    box-shadow: 0 0 10px var(--accent-glow);
  }

  .theme-swatch {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
    box-shadow: 0 0 4px currentColor;
  }

  .theme-emoji {
    font-size: 12px;
  }

  .theme-label {
    display: none;
  }

  @media (min-width: 800px) {
    .theme-label { display: inline; }
  }
</style>
