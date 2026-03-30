/**
 * Lofi preset library — Strudel pattern code strings.
 *
 * Patterns are real Strudel/TidalCycles mini-notation.
 * Each preset has: name, code, tags (optional), bpm (optional hint).
 */

export const presets = [
  // ── BEATS ──────────────────────────────────────────────────────────────
  {
    category: 'Beats',
    icon: '🥁',
    items: [
      {
        name: 'Boom Bap',
        bpm: 85,
        tags: ['hip-hop', 'classic'],
        code: `// Classic boom bap groove
stack(
  s("bd ~ bd ~").gain(0.9),
  s("~ sd ~ sd").room(0.15).gain(0.8),
  s("hh*8").gain(0.4).pan(sine.range(0.3,0.7)),
  s("cp").every(4, fast(2)).gain(0.5).room(0.3)
).cpm(85)`,
      },
      {
        name: 'Jazzy Hop',
        bpm: 78,
        tags: ['jazz', 'swing'],
        code: `// Jazzy lo-fi with swing feel
stack(
  s("bd ~ ~ bd ~3 ~ ~").gain(0.85),
  s("~ sd ~ ~ sd ~").gain(0.75).room(0.2),
  s("hh(3,8,2)").gain(0.35).delay(0.2).delaytime(0.12),
  s("rim").every(3, fast(2)).gain(0.4).pan(0.3)
).swing(0.1).cpm(78)`,
      },
      {
        name: 'Chill Trap',
        bpm: 70,
        tags: ['trap', 'slow'],
        code: `// Slow chill trap beat
stack(
  s("bd ~ ~ ~ bd ~ ~ ~"),
  s("~ ~ sd ~ ~ ~ sd ~").room(0.25).gain(0.8),
  s("hh*16").gain(0.25).lpf(8000).pan(sine.range(0.2,0.8)),
  s("808").note("c1").gain(0.6).decay(0.4).sustain(0.2)
).cpm(70)`,
      },
      {
        name: 'Boom Shuffle',
        bpm: 90,
        tags: ['shuffle', 'groove'],
        code: `// Shuffled groove with vinyl feel
stack(
  s("bd ~ bd bd ~").gain(0.9),
  s("~ sd ~ ~ sd").gain(0.8).room(0.2),
  s("hh(5,8)").gain(0.3).pan(perlin.range(0.25,0.75)),
  s("shaker").every(2, rev).gain(0.25)
).cpm(90)`,
      },
    ],
  },

  // ── CHORDS & MELODIES ──────────────────────────────────────────────────
  {
    category: 'Chords',
    icon: '🎹',
    items: [
      {
        name: 'Jazzy Chords',
        bpm: 80,
        tags: ['piano', 'jazz'],
        code: `// Dusty jazz piano chords
note("<[c3,eb3,g3,bb3] [f3,a3,c4,eb4] [bb2,d3,f3,ab3] [eb3,g3,bb3,db4]>")
  .s("piano")
  .gain(0.6)
  .room(0.4)
  .lpf(3500)
  .delay(0.15)
  .delaytime(0.25)
  .cpm(80)`,
      },
      {
        name: 'Lo-Fi Piano',
        bpm: 75,
        tags: ['piano', 'melody'],
        code: `// Soft lo-fi piano melody
note("<c4 eb4 g4 bb4 ab4 g4 f4 eb4>")
  .s("piano")
  .gain(0.55)
  .room(0.5)
  .lpf(2800)
  .crush(10)
  .slow(2)
  .cpm(75)`,
      },
      {
        name: 'Rhodes Vibe',
        bpm: 82,
        tags: ['rhodes', 'electric'],
        code: `// Electric Rhodes with tremolo
note("<[c3,e3,g3] ~ [a2,c3,e3] ~ [f3,a3,c4] ~ [g3,b3,d4] ~>")
  .s("Rhodes")
  .gain(0.65)
  .tremolo(3, 0.3)
  .room(0.35)
  .delay(0.3)
  .delaytime(0.375)
  .cpm(82)`,
      },
      {
        name: 'Dreamy Pad',
        bpm: 72,
        tags: ['pad', 'ambient'],
        code: `// Slow dreamy pad chord wash
note("<[c2,g2,c3,e3] ~ ~ ~ [ab2,eb3,ab3,c4] ~ ~ ~ [f2,c3,f3,a3] ~ ~ ~>")
  .s("supersaw")
  .gain(0.45)
  .room(0.8)
  .lpf(1200)
  .attack(1)
  .release(2)
  .slow(2)
  .cpm(72)`,
      },
    ],
  },

  // ── BASS ───────────────────────────────────────────────────────────────
  {
    category: 'Bass',
    icon: '🎸',
    items: [
      {
        name: 'Sub Bass',
        bpm: 85,
        tags: ['bass', 'sub'],
        code: `// Deep sub bass line
note("<c1 ~ ~ c1 ~ eb1 ~ ~>")
  .s("bass")
  .gain(0.75)
  .lpf(180)
  .decay(0.5)
  .sustain(0.3)
  .cpm(85)`,
      },
      {
        name: 'Jazz Bass Walk',
        bpm: 80,
        tags: ['bass', 'jazz', 'walk'],
        code: `// Jazz-style walking bass
note("<c2 e2 g2 bb2 f2 a2 c3 eb3>")
  .s("bass")
  .gain(0.7)
  .room(0.15)
  .decay(0.35)
  .cpm(80)`,
      },
    ],
  },

  // ── EFFECTS ────────────────────────────────────────────────────────────
  {
    category: 'Effects',
    icon: '✨',
    items: [
      {
        name: 'Vinyl Crackle',
        tags: ['vinyl', 'texture'],
        code: `// Vinyl record crackle texture
s("vinyl")
  .gain(0.35)
  .loop(1)
  .speed(1)
  .room(0.1)`,
      },
      {
        name: 'Cassette Hiss',
        tags: ['cassette', 'texture'],
        code: `// Cassette tape hiss & warmth
s("hiss")
  .gain(0.2)
  .loop(1)
  .lpf(4000)
  .crush(12)`,
      },
      {
        name: 'Lo-Fi Filter',
        tags: ['filter', 'lofi'],
        code: `// Lo-fi filter sweep
note("c4 e4 g4 bb4")
  .s("piano")
  .gain(0.6)
  .lpf(perlin.range(800, 3000).slow(4))
  .crush(8)
  .room(0.3)
  .cpm(80)`,
      },
      {
        name: 'Bit Crush',
        tags: ['bitcrush', 'lo-fi'],
        code: `// Heavy bit crush texture
note("<c3 eb3 g3 bb3>*4")
  .s("sawtooth")
  .gain(0.5)
  .crush(4)
  .lpf(1600)
  .room(0.4)
  .cpm(80)`,
      },
      {
        name: 'Tape Wobble',
        tags: ['wobble', 'tape'],
        code: `// Tape speed wobble effect
note("<c4 e4 g4 a4>")
  .s("piano")
  .gain(0.6)
  .speed(perlin.range(0.95, 1.05).slow(3))
  .room(0.3)
  .lpf(3000)
  .cpm(76)`,
      },
    ],
  },

  // ── PERCUSSION ─────────────────────────────────────────────────────────
  {
    category: 'Percussion',
    icon: '🪘',
    items: [
      {
        name: 'Shaker Roll',
        tags: ['shaker', 'texture'],
        code: `// Loose shaker roll
s("shaker(5,8)")
  .gain(0.3)
  .pan(perlin.range(0.3, 0.7))
  .room(0.2)
  .cpm(85)`,
      },
      {
        name: 'Bongo Groove',
        tags: ['bongo', 'latin'],
        code: `// Lo-fi bongo pattern
s("bongo(3,8) bongo(5,8)")
  .gain(0.45)
  .room(0.25)
  .pan(sine.range(0.2, 0.8))
  .cpm(82)`,
      },
      {
        name: 'Rim & Clap',
        tags: ['rim', 'clap'],
        code: `// Rim shot & clap combo
stack(
  s("rim ~ rim ~").gain(0.5).pan(0.35),
  s("~ cp ~ cp").gain(0.45).room(0.3).pan(0.65)
).cpm(85)`,
      },
      {
        name: 'Tabla Loop',
        tags: ['tabla', 'world'],
        code: `// Indian tabla-inspired pattern
s("tabla(7,16)")
  .gain(0.5)
  .room(0.2)
  .delay(0.1)
  .delaytime(0.1)
  .cpm(80)`,
      },
    ],
  },

  // ── FULL LOOPS ─────────────────────────────────────────────────────────
  {
    category: 'Full Loops',
    icon: '🎵',
    items: [
      {
        name: 'Classic Lofi',
        bpm: 80,
        tags: ['complete', 'lofi'],
        code: `// Complete lo-fi hip hop loop
stack(
  // Drums
  s("bd ~ bd ~").gain(0.85),
  s("~ sd ~ sd").gain(0.75).room(0.2),
  s("hh*8").gain(0.3).lpf(7000).pan(sine.range(0.3,0.7)),

  // Piano chords
  note("<[c3,eb3,g3,bb3] ~ [f3,a3,c4] ~>")
    .s("piano").gain(0.55).room(0.4).lpf(2800).crush(10),

  // Bass
  note("<c2 ~ ~ ~ f2 ~ ~ ~>")
    .s("bass").gain(0.65).lpf(220).decay(0.4)
).cpm(80)`,
      },
      {
        name: 'Midnight Jazz',
        bpm: 72,
        tags: ['complete', 'jazz'],
        code: `// Late night jazz lo-fi session
stack(
  // Brushed kit
  s("bd ~ ~ bd ~ ~").gain(0.8),
  s("~ ~ sd ~ ~ sd").gain(0.7).room(0.3),
  s("hh(5,8)").gain(0.25).swing(0.08),

  // Rhodes chords
  note("<[c3,e3,g3,b3] ~ [a2,c3,e3,g3] ~>")
    .s("Rhodes").gain(0.6).tremolo(2,0.2).room(0.4),

  // Walking bass
  note("<c2 e2 g2 a2>")
    .s("bass").gain(0.6).decay(0.4).room(0.1)
).cpm(72)`,
      },
    ],
  },
]

// ── AMBIENT SOUND LAYERS ───────────────────────────────────────────────────
// These are looping background textures managed separately from the main pattern
export const ambientLayers = [
  {
    id: 'rain',
    name: 'Rain',
    icon: '🌧️',
    // Use a noise-based approximation since we don't have real rain samples
    code: (gain) => `s("bd*0").gain(0)`, // placeholder — real ambient uses Web Audio
    useWebAudio: true, // handled natively with AudioWorklet/noise
    color: '#7895B2',
  },
  {
    id: 'cafe',
    name: 'Café',
    icon: '☕',
    code: (gain) => `s("bd*0").gain(0)`,
    useWebAudio: true,
    color: '#C4A882',
  },
  {
    id: 'vinyl',
    name: 'Vinyl',
    icon: '🎵',
    code: (gain) => `s("vinyl").gain(${gain}).loop(1).lpf(3000).room(0.1)`,
    useWebAudio: false,
    color: '#9B8EC4',
  },
  {
    id: 'fire',
    name: 'Fireplace',
    icon: '🔥',
    code: (gain) => `s("bd*0").gain(0)`,
    useWebAudio: true,
    color: '#D4956A',
  },
  {
    id: 'birds',
    name: 'Birds',
    icon: '🐦',
    code: (gain) => `s("bd*0").gain(0)`,
    useWebAudio: true,
    color: '#86b892',
  },
]
