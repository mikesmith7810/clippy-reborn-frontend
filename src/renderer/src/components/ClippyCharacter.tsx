import { useState, useEffect } from 'react'
import clippyUrl from '../assets/clippy.jpg'

interface Props {
  state: 'idle' | 'talking' | 'thinking'
}

/**
 * Remove the grey background using a flood-fill from the image edges.
 *
 * The background is neutral grey (R ≈ G ≈ B, medium-high brightness).
 * The paperclip is blue-purple and the notepad is yellow — both have clear
 * colour saturation, so they won't be mistaken for background.
 *
 * Starting from every edge pixel, we flood outward through any pixel that
 * looks like neutral grey, making it transparent. Enclosed regions (like the
 * white eye areas) are never reached and are preserved.
 */
function removeBackground(imageData: ImageData, width: number, height: number) {
  const data = imageData.data

  const isBackground = (idx: number): boolean => {
    const p = idx * 4
    const r = data[p], g = data[p + 1], b = data[p + 2]
    const avg = (r + g + b) / 3
    // Neutral (low saturation) and light enough to be background
    const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b))
    return maxDiff < 28 && avg > 135
  }

  const visited = new Uint8Array(width * height)
  const queue: number[] = []
  let head = 0

  const tryEnqueue = (x: number, y: number) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return
    const idx = y * width + x
    if (visited[idx]) return
    visited[idx] = 1
    if (isBackground(idx)) queue.push(x, y)
  }

  // Seed from all four edges
  for (let x = 0; x < width; x++) { tryEnqueue(x, 0); tryEnqueue(x, height - 1) }
  for (let y = 0; y < height; y++) { tryEnqueue(0, y); tryEnqueue(width - 1, y) }

  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]

  while (head < queue.length) {
    const x = queue[head++]
    const y = queue[head++]
    // Feather the edges: pixels closer to the Clippy border get partial transparency
    const p = (y * width + x) * 4
    const r = data[p], g = data[p + 1], b = data[p + 2]
    const avg = (r + g + b) / 3
    // Brighter/more-neutral = fully transparent; darker edge pixels = fade out
    data[p + 3] = avg > 160 ? 0 : Math.round((1 - (avg - 135) / 25) * 80)
    for (const [dx, dy] of dirs) tryEnqueue(x + dx, y + dy)
  }
}

export default function ClippyCharacter({ state }: Props) {
  const [src, setSrc] = useState<string>('')

  useEffect(() => {
    const img = new Image()
    img.src = clippyUrl
    img.onload = () => {
      const w = img.naturalWidth
      const h = img.naturalHeight
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0)
      const imageData = ctx.getImageData(0, 0, w, h)
      removeBackground(imageData, w, h)
      ctx.putImageData(imageData, 0, 0)
      setSrc(canvas.toDataURL('image/png'))
    }
  }, [])

  return (
    <div className={`clippy-character ${state}`}>
      {src && <img src={src} alt="Clippy" width={200} draggable={false} />}
    </div>
  )
}
