<script>
  import { onMount, onDestroy, createEventDispatcher } from 'svelte'
  import { EditorView, keymap, lineNumbers, highlightActiveLineGutter, drawSelection } from '@codemirror/view'
  import { EditorState } from '@codemirror/state'
  import { javascript } from '@codemirror/lang-javascript'
  import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
  import { bracketMatching, indentOnInput } from '@codemirror/language'
  import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete'
  import { oneDark } from '@codemirror/theme-one-dark'
  import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
  import { tags } from '@lezer/highlight'

  export let value = ''
  export let errorLine = null

  const dispatch = createEventDispatcher()

  let container
  let view

  // Custom lofi editor theme
  const lofiTheme = EditorView.theme({
    '&': {
      height: '100%',
      fontSize: '13.5px',
      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      background: 'transparent !important',
    },
    '.cm-scroller': {
      fontFamily: 'inherit',
      lineHeight: '1.65',
      overflow: 'auto',
      padding: '8px 0',
    },
    '.cm-content': {
      padding: '0 4px',
      caretColor: 'var(--accent)',
      minHeight: '120px',
    },
    '&.cm-focused': {
      outline: 'none',
    },
    '.cm-line': {
      paddingLeft: '8px',
    },
    '.cm-activeLine': {
      background: 'rgba(155, 142, 196, 0.06) !important',
    },
    '.cm-gutters': {
      background: 'rgba(0,0,0,0.12)',
      border: 'none',
      borderRight: '1px solid var(--panel-border)',
      color: 'var(--text-muted)',
      minWidth: '40px',
    },
    '.cm-lineNumbers .cm-gutterElement': {
      padding: '0 8px 0 4px',
      fontSize: '11px',
    },
    '.cm-cursor': {
      borderLeftColor: 'var(--accent)',
      borderLeftWidth: '2px',
    },
    '.cm-selectionBackground': {
      background: 'rgba(155, 142, 196, 0.2) !important',
    },
    '&.cm-focused .cm-selectionBackground': {
      background: 'rgba(155, 142, 196, 0.25) !important',
    },
    '.cm-matchingBracket': {
      background: 'rgba(155, 142, 196, 0.25)',
      outline: '1px solid var(--accent)',
      borderRadius: '2px',
    },
    '.cm-tooltip': {
      background: 'var(--panel-bg)',
      border: '1px solid var(--panel-border)',
      borderRadius: '6px',
      color: 'var(--text-primary)',
    },
  }, { dark: true })

  const lofiHighlight = HighlightStyle.define([
    { tag: tags.keyword, color: '#c792ea' },
    { tag: tags.string, color: '#c3e88d' },
    { tag: tags.number, color: '#f78c6c' },
    { tag: tags.comment, color: 'var(--text-muted)', fontStyle: 'italic' },
    { tag: tags.function(tags.variableName), color: '#82aaff' },
    { tag: tags.variableName, color: '#eeffff' },
    { tag: tags.propertyName, color: '#ffcb6b' },
    { tag: tags.operator, color: '#89ddff' },
    { tag: tags.punctuation, color: '#89ddff' },
    { tag: tags.bool, color: '#ff5370' },
    { tag: tags.null, color: '#ff5370' },
  ])

  function evalCmd() {
    dispatch('eval', view.state.doc.toString())
    return true
  }

  onMount(() => {
    const startDoc = value || `// Welcome to Lofi Code ✨
// Write your Strudel pattern here, then press ▶ Play or Ctrl+Enter

stack(
  s("bd ~ bd ~").gain(0.85),
  s("~ sd ~ sd").gain(0.75).room(0.2),
  s("hh*8").gain(0.3).pan(sine.range(0.3,0.7)),

  note("<[c3,eb3,g3,bb3] ~ [f3,a3,c4] ~>")
    .s("piano").gain(0.55).room(0.4).lpf(2800).crush(10)
).cpm(80)`

    const state = EditorState.create({
      doc: startDoc,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        history(),
        drawSelection(),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        javascript(),
        lofiTheme,
        syntaxHighlighting(lofiHighlight),
        keymap.of([
          ...closeBracketsKeymap,
          ...defaultKeymap,
          ...historyKeymap,
          {
            key: 'Ctrl-Enter',
            mac: 'Cmd-Enter',
            run: evalCmd,
          },
        ]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            value = update.state.doc.toString()
            dispatch('change', value)
          }
        }),
        EditorView.lineWrapping,
      ],
    })

    view = new EditorView({ state, parent: container })

    // Set initial value if provided externally
    if (value && value !== startDoc) {
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: value },
      })
    }
  })

  onDestroy(() => {
    view?.destroy()
  })

  // Allow parent to set code externally
  export function setCode(code) {
    if (!view) return
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: code },
    })
    view.focus()
  }

  export function getCode() {
    return view?.state.doc.toString() || ''
  }
</script>

<div class="editor-wrap">
  <div class="cm-container" bind:this={container}></div>
  {#if errorLine}
    <div class="error-bar fade-in">
      <span class="error-icon">⚠</span>
      <span class="error-text">{errorLine}</span>
    </div>
  {/if}
</div>

<style>
  .editor-wrap {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
    position: relative;
  }

  .cm-container {
    flex: 1;
    min-height: 0;
    overflow: hidden;
    background: rgba(0, 0, 0, 0.2);
    border-radius: var(--radius-md);
  }

  .error-bar {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 8px 12px;
    background: rgba(196, 122, 122, 0.12);
    border: 1px solid rgba(196, 122, 122, 0.3);
    border-radius: var(--radius-sm);
    margin-top: 6px;
    font-size: 12px;
    font-family: 'JetBrains Mono', monospace;
    color: #e0a0a0;
    line-height: 1.4;
    word-break: break-all;
  }

  .error-icon {
    flex-shrink: 0;
    color: var(--red);
  }

  .error-text {
    opacity: 0.9;
  }
</style>
