export const defaults = {
  version: 1, mode: 'solid', color: '#b7c5e0', size: 100, pos: 0, res: '720p',
  hair: true, head: 'camera', blink: 'camera', face: 'camera', mouth: 'both',
  open: 'camera', ratio: 60, sens: 60,
}
export type Settings = typeof defaults
export const maxBytes = 65536
export const storageKey = (path: string) =>
  'memelium:settings:v1:' + path.slice(0, path.lastIndexOf('/') + 1)

const choices = {
  mode: ['solid', 'image', 'alpha', 'camera'], res: ['540p', '720p', '1080p'],
  head: ['camera', 'off'], blink: ['camera', 'auto', 'off'], face: ['camera', 'off'],
  mouth: ['both', 'camera', 'mic', 'off'], open: ['camera', 'audio', 'mix'],
}
function integer(n: number, min: number, max: number) {
  return Number.isInteger(n) && min <= n && n <= max
}

export function parseSettings(raw: string): Settings {
  if (new TextEncoder().encode(raw).length > maxBytes) throw Error('File too large')
  const data = JSON.parse(raw)
  if (data?.version === 1 && !Object.hasOwn(data,'hair')) data.hair = defaults.hair
  if (!data || data.version !== 1 || typeof data.hair !== 'boolean' ||
      Object.keys(data).length !== Object.keys(defaults).length ||
      !Object.keys(defaults).every(k => Object.hasOwn(data, k)) ||
      !Object.entries(choices).every(([key, values]) => values.includes(data[key])) ||
      typeof data.color !== 'string' || !/^#[0-9a-f]{6}$/i.test(data.color) ||
      !integer(data.size,70,130) || !integer(data.pos,-25,25) ||
      !integer(data.ratio,0,100) || !integer(data.sens,0,100)) {
    throw Error('Invalid settings')
  }
  return data
}
