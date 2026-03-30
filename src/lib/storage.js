/**
 * localStorage helpers for history, settings, and state persistence.
 */

const HISTORY_KEY = 'lofi_history'
const SETTINGS_KEY = 'lofi_settings'
const MAX_HISTORY = 50

// ── History ───────────────────────────────────────────────────────────────

export function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]')
  } catch {
    return []
  }
}

export function saveToHistory({ name, code, theme, bpm }) {
  const history = getHistory()
  const entry = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name: name || `Pattern ${new Date().toLocaleTimeString()}`,
    code,
    theme: theme || 'night-study',
    bpm: bpm || 80,
    savedAt: Date.now(),
  }
  // Prepend and cap at MAX_HISTORY
  const updated = [entry, ...history].slice(0, MAX_HISTORY)
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated))
  return entry
}

export function deleteFromHistory(id) {
  const history = getHistory().filter(e => e.id !== id)
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
}

export function clearHistory() {
  localStorage.removeItem(HISTORY_KEY)
}

// ── App settings ──────────────────────────────────────────────────────────

const defaultSettings = {
  theme: 'night-study',
  bpm: 80,
  lastCode: '',
  bgScene: 'particles',
  bgOpacity: 0.85,
}

export function getSettings() {
  try {
    return { ...defaultSettings, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') }
  } catch {
    return { ...defaultSettings }
  }
}

export function saveSettings(settings) {
  const current = getSettings()
  localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...current, ...settings }))
}
