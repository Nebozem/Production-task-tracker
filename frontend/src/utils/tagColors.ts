export function generateTagColor(name: string): string {
  const colors = [
    '#1f2937',
    '#991b1b',
    '#7c2d12',
    '#78350f',
    '#15803d',
    '#0f766e',
    '#0c4a6e',
    '#1e3a8a',
    '#4c1d95',
    '#831843',
    '#4b5563',
  ]
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

export function getTextColorForBackground(bgColorHex: string): string {
  const hex = bgColorHex.replace('#', '')
  const r = parseInt(hex.substring(0, 2), 16)
  const g = parseInt(hex.substring(2, 4), 16)
  const b = parseInt(hex.substring(4, 6), 16)
  const brightness = (r * 299 + g * 587 + b * 114) / 1000
  return brightness < 128 ? '#ffffff' : '#000000'
}

export function getTaskTagPillStyle(tags: { name: string; color: string }[], fallbackLabel: string) {
  const tag = tags[0]
  const backgroundColor = tag?.color || generateTagColor(tag?.name ?? fallbackLabel)
  const color = getTextColorForBackground(backgroundColor)
  return {
    backgroundColor,
    color,
    borderColor: backgroundColor,
  } as const
}
