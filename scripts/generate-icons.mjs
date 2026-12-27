import { readFile } from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

/** Genera los íconos y el PNG de la marca a partir de public/mendoshop-logo.svg. */
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const svg = await readFile(path.join(root, 'public/mendoshop-logo.svg'), 'utf8')

async function writePng(source, file, size) {
  await sharp(Buffer.from(source)).resize(size, size).png().toFile(path.join(root, file))
  console.log(`Wrote ${file} (${size}x${size})`)
}

await writePng(svg, 'src/app/icon.png', 32)
await writePng(svg, 'src/app/apple-icon.png', 180)

// Versión cuadrada a sangre, con aire alrededor, para portadas y redes.
const square = svg
  .replace('rx="11"', '')
  .replace('translate(0.7 -0.7)', 'translate(24 24) scale(0.66) translate(-23.3 -24.7)')
await writePng(square, 'public/mendoshop-logo.png', 1024)
