// Puts the agents' pets into ui.html: node tools/build-pets.mjs (npm run build:pets).
//
// Each pet is either a Codex-format sprite sheet or a set of animated SVGs in pets/<agent>/ —
// see pets/README.md:
//   svg/<state>[-N].svg                  — SVG + CSS animations, one or more per state
//                                          (idle, react, pet, expand, collapse, settings); stored gzipped;
//   spritesheet.webp or spritesheet.png  — 8 columns of 192×208 frames, one row per state;
//   pet.json (optional)                  — { frameW, frameH, cols, frames: [count per row], frameMs, pixel };
//   LICENSE or SOURCE.md (required)      — where the art comes from and under which licence.
// A pet without a licence file is skipped: nothing goes into the plugin without one.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const AGENTS = ['deepseek', 'kimi', 'qwen', 'chatgpt'];
// Codex pet rows: idle 6, run right 8, run left 8, wave 4, jump 5, failed 8, wait 6, run 6, review 6.
const CODEX_FRAMES = [6, 8, 8, 4, 5, 8, 6, 6, 6];
const MAX_BYTES = 600 * 1024;
const STATES = ['idle', 'react', 'pet', 'expand', 'collapse', 'settings'];
// SVG goes into the plugin's DOM as markup, so it must be pure drawing + CSS.
const UNSAFE_SVG = /<script|<foreignObject|\son[a-z]+\s*=|javascript:|(?:href|src)\s*=\s*["']?(?:https?:|\/\/)|@import|url\(\s*["']?(?:https?:|\/\/)/i;

function svgSet(dir) {
  const set = {};
  for (const f of readdirSync(dir).filter(f => f.endsWith('.svg')).sort()) {
    const state = f.replace(/(-\d+)?\.svg$/, '');
    if (!STATES.includes(state)) { console.warn(`  ignore ${f}: unknown state`); continue; }
    const svg = readFileSync(`${dir}/${f}`, 'utf8').trim();
    if (!svg.startsWith('<svg') || UNSAFE_SVG.test(svg)) throw new Error(`${dir}/${f}: not a plain SVG (script, handler or external link)`);
    (set[state] ||= []).push(svg);
  }
  return set;
}

const pets = {};
for (const agent of AGENTS) {
  const dir = `pets/${agent}`;
  const file = ['spritesheet.webp', 'spritesheet.png'].map(f => `${dir}/${f}`).find(existsSync);
  const hasSvg = existsSync(`${dir}/svg`);
  if (!file && !hasSvg) continue;
  if (!['LICENSE', 'LICENSE.md', 'SOURCE.md'].some(f => existsSync(`${dir}/${f}`))) {
    console.warn(`skip ${agent}: no LICENSE or SOURCE.md next to the pet`);
    continue;
  }
  if (hasSvg) {
    const set = svgSet(`${dir}/svg`);
    if (!set.idle) { console.warn(`skip ${agent}: svg/ has no idle state`); continue; }
    const gz = gzipSync(Buffer.from(JSON.stringify(set)), { level: 9 });
    if (gz.length > MAX_BYTES) { console.warn(`skip ${agent}: ${Math.round(gz.length / 1024)} KB gzipped, limit ${MAX_BYTES / 1024} KB`); continue; }
    pets[agent] = { kind: 'svg', gz: gz.toString('base64') };
    console.log(`${agent}: svg ${Object.entries(set).map(([k, v]) => k + '×' + v.length).join(' ')}, ${Math.round(gz.length / 1024)} KB gzipped`);
    continue;
  }
  const buf = readFileSync(file);
  if (buf.length > MAX_BYTES) { console.warn(`skip ${agent}: ${Math.round(buf.length / 1024)} KB, limit ${MAX_BYTES / 1024} KB`); continue; }
  const meta = existsSync(`${dir}/pet.json`) ? JSON.parse(readFileSync(`${dir}/pet.json`, 'utf8')) : {};
  const num = (v, d) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : d);
  pets[agent] = {
    src: `data:image/${file.endsWith('.png') ? 'png' : 'webp'};base64,${buf.toString('base64')}`,
    frameW: num(meta.frameW, 192),
    frameH: num(meta.frameH, 208),
    cols: num(meta.cols, 8),
    frames: Array.isArray(meta.frames) ? meta.frames.map(n => num(n, 1)) : CODEX_FRAMES,
    frameMs: num(meta.frameMs, 140),
    pixel: !!meta.pixel,
  };
  console.log(`${agent}: ${Math.round(buf.length / 1024)} KB`);
}

const html = readFileSync('ui.html', 'utf8');
const START = '<!-- pets:start -->', END = '<!-- pets:end -->';
const a = html.indexOf(START), b = html.indexOf(END);
if (a < 0 || b < 0) throw new Error('ui.html has no pets:start / pets:end markers');
const payload = Object.keys(pets).length ? `<script>window.__BOOSTER_PETS=${JSON.stringify(pets)};</script>\n` : '';
writeFileSync('ui.html', html.slice(0, a + START.length) + '\n' + payload + html.slice(b));
console.log(`pets in ui.html: ${Object.keys(pets).join(', ') || 'none'}`);
