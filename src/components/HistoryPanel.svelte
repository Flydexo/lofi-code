<script>
  import { createEventDispatcher } from 'svelte'
  import { getHistory, deleteFromHistory } from '../lib/storage.js'

  export let open = false

  const dispatch = createEventDispatcher()

  let history = []

  $: if (open) {
    history = getHistory()
  }

  function load(entry) {
    dispatch('load', entry)
    open = false
  }

  function remove(e, id) {
    e.stopPropagation()
    deleteFromHistory(id)
    history = getHistory()
  }

  function formatTime(ts) {
    const d = new Date(ts)
    const now = new Date()
    const diff = now - d
    if (diff < 60000) return 'just now'
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
    return d.toLocaleDateString()
  }

  function close() {
    open = false
    dispatch('close')
  }

  function onKeydown(e) {
    if (e.key === 'Escape') close()
  }
</script>

<svelte:window on:keydown={onKeydown} />

{#if open}
  <div class="backdrop" on:click|self={close} role="presentation">
    <div class="modal fade-in" role="dialog" aria-label="Pattern History">
      <div class="modal-header">
        <h2 class="modal-title">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6">
            <circle cx="7" cy="7" r="6"/>
            <path d="M7 3.5V7l2.5 2.5"/>
          </svg>
          Saved Patterns
        </h2>
        <span class="count">{history.length} saved</span>
        <button class="close-btn" on:click={close}>×</button>
      </div>

      <div class="modal-body">
        {#if history.length === 0}
          <div class="empty-state">
            <div class="empty-icon">📂</div>
            <p>No saved patterns yet.</p>
            <p class="empty-hint">Click the 💾 button in the transport bar to save your current pattern.</p>
          </div>
        {:else}
          <div class="history-list">
            {#each history as entry}
              <button class="history-item" on:click={() => load(entry)}>
                <div class="item-main">
                  <span class="item-name">{entry.name}</span>
                  <span class="item-time">{formatTime(entry.savedAt)}</span>
                </div>
                <pre class="item-preview">{entry.code.slice(0, 80)}{entry.code.length > 80 ? '…' : ''}</pre>
                <div class="item-meta">
                  {#if entry.bpm}
                    <span class="tag">{entry.bpm} bpm</span>
                  {/if}
                  <span class="tag tag-secondary">{entry.theme || 'night-study'}</span>
                </div>
                <button
                  class="delete-btn"
                  on:click={(e) => remove(e, entry.id)}
                  title="Delete"
                >×</button>
              </button>
            {/each}
          </div>
        {/if}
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
    max-width: 520px;
    max-height: 80vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: var(--shadow-float);
  }

  .modal-header {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 14px 18px;
    border-bottom: 1px solid var(--panel-border);
  }

  .modal-title {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 14px;
    font-weight: 600;
    flex: 1;
  }

  .count {
    font-size: 11px;
    color: var(--text-muted);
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
    padding: 12px;
  }

  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 40px 20px;
    text-align: center;
  }

  .empty-icon { font-size: 36px; }

  .empty-state p {
    color: var(--text-muted);
    font-size: 13px;
  }

  .empty-hint {
    font-size: 11px !important;
    opacity: 0.7;
  }

  .history-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .history-item {
    position: relative;
    width: 100%;
    text-align: left;
    padding: 11px 14px;
    border-radius: var(--radius-md);
    border: 1px solid var(--panel-border);
    background: var(--panel-bg-light);
    cursor: pointer;
    font-family: inherit;
    color: var(--text-primary);
    transition: all var(--transition);
  }

  .history-item:hover {
    border-color: var(--accent);
    background: var(--accent-dim);
  }

  .item-main {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 5px;
  }

  .item-name {
    font-size: 13px;
    font-weight: 600;
  }

  .item-time {
    font-size: 11px;
    color: var(--text-muted);
  }

  .item-preview {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    color: var(--text-muted);
    white-space: pre-wrap;
    word-break: break-all;
    margin-bottom: 6px;
    line-height: 1.45;
    background: none;
    border: none;
    padding: 0;
  }

  .item-meta {
    display: flex;
    gap: 4px;
  }

  .tag { /* inherited from global */ }
  .tag-secondary {
    background: rgba(255,255,255,0.05);
    color: var(--text-muted);
  }

  .delete-btn {
    position: absolute;
    top: 8px;
    right: 10px;
    background: none;
    border: none;
    color: var(--text-muted);
    font-size: 18px;
    cursor: pointer;
    padding: 0 4px;
    line-height: 1;
    border-radius: 4px;
    opacity: 0;
    transition: opacity var(--transition), color var(--transition);
  }

  .history-item:hover .delete-btn {
    opacity: 1;
  }

  .delete-btn:hover {
    color: var(--red);
  }
</style>
