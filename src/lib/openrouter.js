/**
 * OpenRouter client for AI image generation.
 * All calls are made client-side. API key is stored in localStorage.
 */

const STORAGE_KEY = 'lofi_openrouter_key'
const MODEL_KEY = 'lofi_openrouter_model'

export const DEFAULT_MODEL = 'google/gemini-2.0-flash-exp:free'

export const IMAGE_MODELS = [
  { label: 'Gemini 2.0 Flash (free)', value: 'google/gemini-2.0-flash-exp:free' },
  { label: 'Gemini 2.5 Flash', value: 'google/gemini-2.5-flash-preview' },
  { label: 'GPT-4o', value: 'openai/gpt-4o' },
  { label: 'GPT-4o mini', value: 'openai/gpt-4o-mini' },
  { label: 'Stable Diffusion 3.5', value: 'stability/stable-diffusion-3-5-large' },
  { label: 'Custom model…', value: '__custom__' },
]

export const PROMPT_SUGGESTIONS = [
  'anime lofi girl studying at a rainy window, warm desk lamp, cozy bedroom, Studio Ghibli style',
  'anime girl at a café window, rain outside, soft neon lights, lofi aesthetic, pastel colors',
  'cozy Japanese bedroom at night, glowing city outside, anime art style, warm color palette',
  'lofi girl reading a book under cherry blossoms, dusk sky, soft watercolor style',
  'rooftop garden at night, city lights, anime lofi aesthetic, purple and cream tones',
  'cozy library with candles, autumn leaves outside, lofi girl at desk, warm oil painting style',
  'anime girl in a coffee shop during storm, golden hour glow, impressionist lofi art',
]

export function getApiKey() {
  return localStorage.getItem(STORAGE_KEY) || ''
}

export function setApiKey(key) {
  localStorage.setItem(STORAGE_KEY, key)
}

export function getModel() {
  return localStorage.getItem(MODEL_KEY) || DEFAULT_MODEL
}

export function setModel(model) {
  localStorage.setItem(MODEL_KEY, model)
}

/**
 * Generate a background image via OpenRouter.
 * @param {string} prompt
 * @param {string} model - OpenRouter model ID
 * @param {string} apiKey
 * @returns {Promise<string>} - data URL of generated image
 */
export async function generateBackground(prompt, model, apiKey) {
  if (!apiKey) throw new Error('No OpenRouter API key configured. Open Settings to add one.')

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': location.href,
      'X-Title': 'Lofi Code — Music Creator',
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: 'user',
          content: `Generate a lofi aesthetic background image: ${prompt}.
Make it suitable as a desktop wallpaper background.
Style: anime art, Studio Ghibli inspired, warm and cozy atmosphere, soft colors.`,
        },
      ],
      modalities: ['image'],
    }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err.error?.message || `API error ${response.status}`)
  }

  const data = await response.json()

  // OpenRouter returns image as base64 in message content
  const content = data.choices?.[0]?.message?.content
  if (!content) throw new Error('No image returned by model')

  // Content can be a string (data URL) or an array of content parts
  if (typeof content === 'string') {
    if (content.startsWith('data:')) return content
    // Some models return base64 without prefix
    return `data:image/png;base64,${content}`
  }

  // Array format: find image part
  if (Array.isArray(content)) {
    const imagePart = content.find(p => p.type === 'image_url')
    if (imagePart) return imagePart.image_url?.url || imagePart.url
  }

  throw new Error('Could not extract image from response')
}
