/**
 * Portadas ilustradas (1080x520) para rubros sin foto propia.
 * El centro queda despejado: ahí va el nombre de la tienda.
 * Uso: node scripts/generate-illustrated-banners.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '../public/store-templates/ilustradas')
const scene = (wall, table, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 520"><rect width="1080" height="520" fill="${wall}"/><rect y="400" width="1080" height="120" fill="${table}"/>${body}</svg>`
const at = (x, y, body, scale = 1) => `<g transform="translate(${x} ${y}) scale(${scale})">${body}</g>`

const loaf = `<path d="M0 0c-24-14-26-92 34-104 46-18 150-18 196 0 60 12 58 90 34 104Z" fill="#b8702f"/><path d="M12-14c-10-24 0-66 34-76 46-14 126-14 172 0 26 8 36 36 34 54-60-18-180-12-240 22Z" fill="#d08f4a"/><g stroke="#f3d7a8" stroke-width="9" stroke-linecap="round"><path d="M66-84l24 34M122-92l24 34M178-88l24 34"/></g>`
const bun = `<path d="M0 0c-14-10-14-70 60-70s74 60 60 70Z" fill="#c9853f"/><path d="M14-32c6-20 24-28 46-28" stroke="#ecc48a" stroke-width="7" stroke-linecap="round" fill="none"/>`
const box = (w, h, main, side, ribbon) =>
  `<rect y="${-h}" width="${w}" height="${h}" rx="5" fill="${main}"/><rect x="-8" y="${-h - 30}" width="${w + 16}" height="38" rx="5" fill="${side}"/><rect x="${w / 2 - 13}" y="${-h - 30}" width="26" height="${h + 30}" fill="${ribbon}"/><path d="M${w / 2} ${-h - 32}c-70 4-66-56-34-50 20 4 32 28 34 50 2-22 14-46 34-50 32-6 36 54-34 50Z" fill="none" stroke="${ribbon}" stroke-width="13" stroke-linejoin="round"/>`

const banners = {
  comida: scene('#e6b55c', '#8f2f22',
    at(70, 408, `<ellipse cx="130" cy="0" rx="150" ry="17" fill="#fbf3e4"/><path d="M8-10c0-26 244-26 244 0Z" fill="#6b3a1e"/><path d="M4-28h252c0 12-10 20-22 20H26C14-8 4-16 4-28Z" fill="#d9a04e"/><path d="M-2-30l30 14 34-14 34 14 34-14 34 14 34-14 34 14 30-14Z" fill="#4f7a3a"/><rect x="8" y="-60" width="244" height="30" rx="14" fill="#6b3a1e"/><path d="M6-66h248l-26 22-28-18-46 14-50-14-42 14Z" fill="#f4c43f"/><path d="M8-68c0-96 244-96 244 0Z" fill="#c67a30"/><g fill="#f7e3b8"><ellipse cx="80" cy="-104" rx="8" ry="4"/><ellipse cx="124" cy="-120" rx="8" ry="4"/><ellipse cx="172" cy="-108" rx="8" ry="4"/><ellipse cx="128" cy="-94" rx="8" ry="4"/></g>`, 1.1) +
    at(770, 412, `<path d="M0-120h210l-26 108a14 14 0 0 1-14 12H40a14 14 0 0 1-14-12Z" fill="#fbf3e4"/><path d="M5-98h200l-6 24H11Z" fill="#c8432f"/><ellipse cx="105" cy="-120" rx="105" ry="22" fill="#e9dcc3"/><ellipse cx="105" cy="-120" rx="90" ry="16" fill="#3f6b33"/><circle cx="60" cy="-128" r="20" fill="#d8472f"/><circle cx="112" cy="-134" r="22" fill="#6fa04a"/><circle cx="156" cy="-126" r="18" fill="#d8472f"/><path d="M80-130c10-26 40-30 58-12-18 16-40 18-58 12Z" fill="#8cbf5c"/>`, 1.15)),
  panaderia: scene('#ead9bf', '#7a4f2b',
    at(50, 412, loaf, 1.15) + at(120, 296, bun, 1.05) + at(800, 412, bun, 1.15) + at(912, 412, bun, 1.15) + at(860, 336, bun, 1.1) +
    `<g stroke="#b98a43" stroke-width="6" stroke-linecap="round" fill="#c99a50">${[0, 1, 2].map((i) => at(985 + i * 26, 170 + i * 8, '<path d="M0 0v168"/>' + [0, 1, 2, 3].map((j) => `<ellipse cx="-9" cy="${j * 22}" rx="5" ry="11" transform="rotate(-25 -9 ${j * 22})" stroke="none"/><ellipse cx="9" cy="${j * 22}" rx="5" ry="11" transform="rotate(25 9 ${j * 22})" stroke="none"/>`).join(''))).join('')}</g>`),
  cosmetica: scene('#e7d8ea', '#a987b3',
    at(90, 412, `<rect y="-210" width="92" height="210" rx="14" fill="#fff"/><rect x="24" y="-256" width="44" height="48" rx="6" fill="#4b2b58"/><path d="M34-282h64v14H34Z" fill="#4b2b58"/><rect x="16" y="-140" width="60" height="70" rx="4" fill="#d9bfe0"/>`) +
    at(210, 412, `<rect y="-92" width="130" height="92" rx="16" fill="#7a4b8c"/><rect x="-5" y="-126" width="140" height="40" rx="9" fill="#d6b06a"/>`) +
    at(770, 412, `<rect y="-100" width="58" height="100" rx="5" fill="#4b2b58"/><rect x="6" y="-140" width="46" height="42" fill="#d6b06a"/><path d="M11-140v-62c16-2 30-18 36-32v94Z" fill="#b5375b"/>`) +
    at(860, 412, `<path d="M28-150h54l28 60v78a12 12 0 0 1-12 12H12A12 12 0 0 1 0-12v-78Z" fill="#f7eff9"/><path d="M4-76h102v62a10 10 0 0 1-10 10H14A10 10 0 0 1 4-14Z" fill="#c99bd3"/><rect x="30" y="-196" width="50" height="46" rx="6" fill="#d6b06a"/>`)),
  'hogar-y-deco': scene('#dcd8cb', '#8b6b4c',
    at(120, 412, `<path d="M58 0C0-4-14-70 20-112c14-18 14-34 12-46h66c-2 12-2 28 12 46C144-70 130-4 72 0Z" fill="#c26a45"/><g stroke="#4f6b57" stroke-width="7" stroke-linecap="round" fill="#6f8f78"><path d="M60-158C54-210 30-240 6-262M68-158c4-60 20-90 50-120M64-158v-130" fill="none"/><ellipse cx="6" cy="-262" rx="13" ry="28" transform="rotate(-42 6 -262)" stroke="none"/><ellipse cx="24" cy="-222" rx="11" ry="24" transform="rotate(48 24 -222)" stroke="none"/><ellipse cx="118" cy="-278" rx="13" ry="28" transform="rotate(38 118 -278)" stroke="none"/><ellipse cx="92" cy="-222" rx="11" ry="24" transform="rotate(-50 92 -222)" stroke="none"/><ellipse cx="64" cy="-292" rx="12" ry="28" stroke="none"/></g>`) +
    at(290, 412, `<rect y="-74" width="66" height="74" rx="6" fill="#f6f2e8"/><path d="M33-74v-12" stroke="#3b3b3b" stroke-width="4"/><path d="M33-116c14 16 10 30 0 32-10-2-14-16 0-32Z" fill="#f0a53a"/>`) +
    at(830, 412, `<ellipse cx="75" cy="-5" rx="58" ry="11" fill="#2e3b39"/><path d="M75-6v-150" stroke="#2e3b39" stroke-width="9"/><path d="M34-270h82l44 116H-10Z" fill="#f4e3b2"/>`)),
  regalos: scene('#f0ccd2', '#b9677b',
    at(80, 412, box(190, 140, '#b02a4c', '#8f1f3c', '#f6dfe3')) + at(290, 412, box(100, 78, '#f7eee6', '#e6d3c3', '#c8973f'), 1) +
    at(790, 412, box(130, 190, '#5a1730', '#451024', '#e3b45c')) + at(940, 412, box(92, 92, '#e3b45c', '#cc9a40', '#8f1f3c'))),
  servicios: scene('#cddbe7', '#1d4e79',
    at(70, 412, `<path d="M86-150v-34a16 16 0 0 1 16-16h76a16 16 0 0 1 16 16v34" fill="none" stroke="#16324d" stroke-width="17"/><rect y="-150" width="280" height="150" rx="14" fill="#c9502e"/><rect y="-98" width="280" height="20" fill="#a33d20"/><rect x="58" y="-112" width="32" height="46" rx="5" fill="#f0c560"/><rect x="190" y="-112" width="32" height="46" rx="5" fill="#f0c560"/>`) +
    at(800, 412, `<path d="M14 0V-150a26 26 0 0 1 52 0V0Z" fill="#f0c560"/><path d="M31-176h18v-84l-4-16H35l-4 16Z" fill="#7d8b98"/>`) +
    at(905, 412, `<rect x="30" y="-190" width="26" height="190" rx="9" fill="#8b5a34"/><path d="M-6-236h84c26 0 38 16 40 32-20-10-34-8-46 4v8H-6Z" fill="#5b6976"/>`)),
}

fs.mkdirSync(out, { recursive: true })
await Promise.all(
  Object.entries(banners).map(([id, svg]) =>
    sharp(Buffer.from(svg), { density: 144 }).resize(1080, 520).webp({ quality: 86 }).toFile(path.join(out, `${id}.webp`)),
  ),
)
