<script>
  import { createEventDispatcher } from 'svelte'
  import { presets } from '../lib/presets.js'

  export let activeCategory = presets[0]?.category

  const dispatch = createEventDispatcher()

  let searchQuery = ''

  $: filteredPresets = presets.map(group => ({
    ...group,
    items: group.items.filter(item =>
      !searchQuery ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags?.some(t => t.includes(searchQuery.toLowerCase()))
    ),
  })).filter(group => group.items.length > 0)

  function selectPreset(item) {
    dispatch('select', item)
  }

  function setCategory(cat) {
    activeCategory = cat
  }
</script>

<div class="preset-panel">
  <!-- Search -->
  <div class="search-wrap">
    <svg class="search-icon" width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" stroke-width="1.6">
      <circle cx="5.5" cy="5.5" r="4"/>
      <path d="M9 9l2.5 2.5"/>
    </svg>
    <input
      type="text"
      placeholder="Search presets…"
      bind:value={searchQuery}
      class="search-input"
    />
    {#if searchQuery}
      <button class="clear-btn" on:click={() => searchQuery = ''}>×</button>
    {/if}
  </div>

  <!-- Category tabs -->
  {#if !searchQuery}
    <div class="category-tabs">
      {#each presets as group}
        <button
          class="cat-tab"
          class:active={activeCategory === group.category}
          on:click={() => setCategory(group.category)}
        >
          <span class="cat-icon">{group.icon}</span>
          <span class="cat-label">{group.category}</span>
        </button>
      {/each}
    </div>
  {/if}

  <!-- Preset list -->
  <div class="preset-list">
    {#if searchQuery}
      <!-- Search results (all categories) -->
      {#each filteredPresets as group}
        <div class="group-label">{group.icon} {group.category}</div>
        {#each group.items as item}
          <button class="preset-item" on:click={() => selectPreset(item)}>
            <div class="preset-name">{item.name}</div>
            <div class="preset-meta">
              {#if item.bpm}<span class="tag">{item.bpm} bpm</span>{/if}
              {#if item.tags}{#each item.tags.slice(0,2) as tag}<span class="tag tag-secondary">{tag}</span>{/each}{/if}
            </div>
          </button>
        {/each}
      {/each}
      {#if filteredPresets.length === 0}
        <div class="empty-state">No presets found for "{searchQuery}"</div>
      {/if}
    {:else}
      <!-- Active category -->
      {#each presets.filter(g => g.category === activeCategory) as group}
        {#each group.items as item}
          <button class="preset-item" on:click={() => selectPreset(item)}>
            <div class="preset-name">{item.name}</div>
            <div class="preset-meta">
              {#if item.bpm}<span class="tag">{item.bpm} bpm</span>{/if}
              {#if item.tags}{#each item.tags.slice(0,2) as tag}<span class="tag tag-secondary">{tag}</span>{/each}{/if}
            </div>
          </button>
        {/each}
      {/each}
    {/if}
  </div>
</div>


<style>
  .preset-panel {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
    gap: 10px;
  }

  .search-wrap {
    position: relative;
    display: flex;
    align-items: center;
  }

  .search-icon {
    position: absolute;
    left: 9px;
    color: var(--text-muted);
    pointer-events: none;
  }

  .search-input {
    padding-left: 30px;
    padding-right: 28px;
    font-size: 12px;
  }

  .clear-btn {
    position: absolute;
    right: 8px;
    background: none;
    border: none;
    color: var(--text-muted);
    cursor: pointer;
    font-size: 16px;
    line-height: 1;
    padding: 0;
  }

  .clear-btn:hover { color: var(--text-primary); }

  .category-tabs {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .cat-tab {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 10px;
    border-radius: var(--radius-sm);
    border: 1px solid transparent;
    background: none;
    color: var(--text-muted);
    cursor: pointer;
    font-family: inherit;
    font-size: 12px;
    font-weight: 500;
    text-align: left;
    transition: all var(--transition);
  }

  .cat-tab:hover {
    background: var(--panel-bg-light);
    color: var(--text-primary);
  }

  .cat-tab.active {
    background: var(--accent-dim);
    border-color: var(--accent);
    color: var(--accent);
  }

  .cat-icon { font-size: 14px; }
  .cat-label { flex: 1; }

  .preset-list {
    flex: 1;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding-right: 2px;
  }

  .group-label {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-muted);
    padding: 8px 2px 4px;
  }

  .preset-item {
    width: 100%;
    text-align: left;
    padding: 9px 11px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--panel-border);
    background: var(--panel-bg-light);
    cursor: pointer;
    transition: all var(--transition);
    font-family: inherit;
    color: var(--text-primary);
  }

  .preset-item:hover {
    border-color: var(--accent);
    background: var(--accent-dim);
    box-shadow: 0 0 12px var(--accent-glow);
    transform: translateX(2px);
  }

  .preset-name {
    font-size: 13px;
    font-weight: 500;
    margin-bottom: 4px;
  }

  .preset-meta {
    display: flex;
    gap: 4px;
    flex-wrap: wrap;
  }

  .tag {
    font-size: 10px;
    padding: 1px 6px;
    border-radius: 99px;
    background: var(--accent-dim);
    color: var(--accent);
    border: 1px solid transparent;
  }

  .tag-secondary {
    background: rgba(255,255,255,0.05);
    color: var(--text-muted);
  }

  .empty-state {
    padding: 20px;
    text-align: center;
    color: var(--text-muted);
    font-size: 12px;
  }
</style>
