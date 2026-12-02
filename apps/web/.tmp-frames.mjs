import { readFile, writeFile, mkdir } from 'node:fs/promises'
import sharp from 'sharp'

const TAIL = (await readFile('/tmp/m22gen/tailpath.txt', 'utf8')).trim()
const OUT = '/tmp/m22gen/frames2'
await mkdir(OUT, { recursive: true })
for (let i = 0; i < 60; i += 1) {
  const angle = (6 * Math.sin(2 * Math.PI * i / 60)).toFixed(3)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="1.5 2 7.4 17.7"><g transform="rotate(${angle} 8.8 18.8)"><path d="${TAIL}" fill="#fff"/></g></svg>`
  const png = await sharp(Buffer.from(svg), { density: 72 * 8 }).resize(28, 28, { kernel: 'lanczos3' }).png().toBuffer()
  await writeFile(`${OUT}/f${String(i).padStart(2, '0')}.png`, png)
}
console.log('frames ok')
