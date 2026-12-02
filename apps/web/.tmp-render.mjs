import { readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const [source, out, sizes, mode] = process.argv.slice(2)
const svg = await readFile(source)
const meta = await sharp(svg).metadata()
const native = meta.width ?? 1024
const list = sizes.split(',').map(Number)
const buffers = []
for (const size of list) {
  const renderPx = Math.min(Math.max(size * 4, 512), 2048)
  const png = await sharp(svg, { density: 72 * renderPx / native })
    .resize(size, size, { kernel: 'lanczos3' }).png().toBuffer()
  await writeFile(`${out}-${size}.png`, png)
  buffers.push({ size, png })
}
if (mode === '--sheet') {
  const gap = 12, pad = 12
  const w = buffers.reduce((n, b) => n + b.size + gap, pad * 2 - gap)
  const h = Math.max(...buffers.map(b => b.size)) + pad * 2
  const strip = await sharp({ create: { width: w, height: h, channels: 4, background: '#e9f2ec' } })
    .composite(buffers.map((b, i) => ({
      input: b.png, left: pad + buffers.slice(0, i).reduce((n, x) => n + x.size + gap, 0),
      top: Math.round((h - b.size) / 2),
    }))).png().toBuffer()
  await writeFile(`${out}-strip.png`, strip)
}
console.log('rendered', list.join(','))
