// The agents' pets, drawn in Clawd's style: flat pixel blocks, the same 31×30 grid, ground line
// and animation set, and at most three colours each (body, black, one accent).
//   node pets/make-pets.mjs && npm run build:pets
// Writes pets/<agent>/svg/<state>.svg — plain SVG + CSS keyframes, no scripts or links.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const K = '#000000';
const r = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${fill ? ` fill="${fill}"` : ''}${extra}/>`;
const rects = (list, fill) => list.map(([x, y, w, h]) => r(x, y, w, h, fill)).join('');
// A small pixel sprite in the accent colour: rows of "#" and ".".
const sprite = (rows, x, y, fill) => rows.flatMap((row, j) => [...row].map((c, i) => (c === '#' ? r(x + i, y + j, 1, 1, fill) : ''))).join('');

// ── The four characters ─────────────────────────────────────────────────────
// shape: body-colour blocks · dark: black blocks (legs, nose) · accent: accent blocks always shown
// eyes: two 1×2 eyes · mouth: block for the open mouth · top: highest pixel row (effects go above)
const PETS = {
  deepseek: { // a whale
    body: '#4D6BFE', accent: '#FFFFFF',
    shape: [[3, 6, 9, 1], [2, 7, 11, 6], [3, 13, 9, 1], [1, 10, 1, 2], [13, 9, 2, 2], [15, 7, 1, 3], [16, 6, 1, 2]],
    dark: [], accent_: [[4, 12, 7, 1]],
    eyes: [[5, 9], [9, 9]], mouth: [6, 12, 3, 1], top: 6, cx: 7.5,
    spout: true,
  },
  kimi: { // a moon rabbit
    body: '#A9C2FF', accent: '#FFD54F',
    shape: [[4, 6, 7, 1], [3, 7, 9, 6], [2, 10, 1, 2], [12, 10, 1, 2], [4, 13, 2, 1], [9, 13, 2, 1]],
    ears: [[4, 1, 2, 5], [9, 1, 2, 5]],
    dark: [[7, 10, 1, 1]], accent_: [],
    eyes: [[5, 8], [9, 8]], mouth: [6, 11, 3, 1], top: 1, cx: 7.5,
  },
  qwen: { // a capybara with a scarf
    body: '#B5835A', accent: '#615CED',
    shape: [[2, 6, 11, 1], [1, 7, 13, 6], [3, 5, 1, 1], [11, 5, 1, 1]],
    dark: [[3, 13, 1, 2], [5, 13, 1, 2], [9, 13, 1, 2], [11, 13, 1, 2], [6, 10, 3, 1]],
    accent_: [[1, 11, 13, 1], [10, 12, 2, 1]],
    eyes: [[4, 8], [10, 8]], mouth: [6, 10, 3, 2], top: 5, cx: 7.5,
  },
  chatgpt: { // a chat bubble
    body: '#10A37F', accent: '#FFFFFF',
    shape: [[2, 5, 11, 1], [1, 6, 13, 6], [2, 12, 11, 1], [3, 13, 2, 1], [3, 14, 1, 1]],
    dark: [], accent_: [],
    eyes: [[5, 8], [9, 8]], mouth: [6, 10, 3, 1], top: 5, cx: 7.5,
  },
};

// ── Faces ───────────────────────────────────────────────────────────────────
const eyesOpen = (p) => `<g class="eyes">${p.eyes.map(([x, y]) => r(x, y, 1, 2, K)).join('')}</g>`;
const eyesLook = (p) => `<g class="look">${p.eyes.map(([x, y]) => r(x, y, 1, 2, K)).join('')}</g>`;
const eyesShut = (p) => p.eyes.map(([x, y], i) => r(i ? x - 1 : x, y + 1, 2, 1, K)).join('');
const eyesHappy = (p) => p.eyes.map(([x, y]) => r(x, y, 1, 1, K) + r(x - 1, y + 1, 1, 1, K) + r(x + 1, y + 1, 1, 1, K)).join('');
const eyesDizzy = (p) => p.eyes.map(([x, y]) => r(x - 1, y, 1, 1, K) + r(x + 1, y, 1, 1, K) + r(x, y + 1, 1, 1, K)).join('');
const mouthOpen = (p) => r(...p.mouth, K);

function figure(p, face, { mouth = false, earsClass = 'ears' } = {}) {
  const ears = p.ears ? `<g class="${earsClass}">${rects(p.ears, p.body)}</g>` : '';
  return `<g class="body">${ears}${rects(p.shape, p.body)}${rects(p.accent_, p.accent)}${rects(p.dark, K)}${face}${mouth ? mouthOpen(p) : ''}</g>`;
}
const SHADOW = `<rect class="shadow" x="3" y="15" width="9" height="1" fill="${K}" opacity="0.5"/>`;
const svg = (css, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -11 31 30" shape-rendering="crispEdges">` +
  `<style>${css.replace(/\s+/g, ' ').trim()}</style>${inner}</svg>\n`;

const BLINK = `.eyes{transform-origin:7.5px 9px;animation:pt-blink 3.6s infinite}
  @keyframes pt-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}`;
const EARS = `.ears{transform-origin:7.5px 6px;animation:pt-ears 2.4s ease-in-out infinite}
  @keyframes pt-ears{0%,70%,100%{transform:rotate(0)}80%{transform:rotate(-6deg)}90%{transform:rotate(6deg)}}`;
const SH = (dur, k) => `.shadow{transform-origin:7.5px 15.5px;animation:pt-sh ${dur} ease-in-out infinite}
  @keyframes pt-sh{0%,100%{transform:scaleX(1)}50%{transform:scaleX(${k})}}`;

function states(p) {
  const above = p.top - 4;          // a free row band above the head
  const A = p.accent;
  return {
    // Breathes, blinks (rabbit: ears twitch).
    'idle-1': svg(`.body{transform-origin:7.5px 15px;animation:pt-breathe 3.2s ease-in-out infinite}
      @keyframes pt-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.03,.96)}} ${BLINK} ${EARS}`,
      SHADOW + figure(p, eyesOpen(p))),
    // Sleeps: eyes shut, slow breath, Z's drift up.
    'idle-2': svg(`.body{transform-origin:7.5px 15px;animation:pt-breathe 4s ease-in-out infinite}
      .z{opacity:0;animation:pt-z 3s linear infinite}.z2{animation-delay:1.5s}
      @keyframes pt-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.04,.94)}}
      @keyframes pt-z{0%{opacity:0;transform:translate(0,0)}20%{opacity:1}100%{opacity:0;transform:translate(3px,-5px)}}`,
      SHADOW + figure(p, eyesShut(p)) +
      `<g class="z">${sprite(['###', '.#.', '###'], 13, above, A)}</g><g class="z z2">${sprite(['##', '##'], 15, above - 1, A)}</g>`),
    // Working: quick bounce; three dots light up in turn (whale: spouts).
    'react-1': p.spout
      ? svg(`.body{animation:pt-nod .7s ease-in-out infinite}
        .drop{opacity:0;animation:pt-spout .9s steps(3) infinite}.d2{animation-delay:.3s}.d3{animation-delay:.6s}
        @keyframes pt-nod{0%,100%{transform:translateY(0)}50%{transform:translateY(-1px)}}
        @keyframes pt-spout{0%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(-4px)}}`,
        SHADOW + figure(p, eyesOpen(p)) +
        `<g class="drop">${r(7, 4, 1, 1, A)}</g><g class="drop d2">${r(6, 4, 1, 1, A)}${r(8, 4, 1, 1, A)}</g><g class="drop d3">${r(5, 3, 1, 1, A)}${r(9, 3, 1, 1, A)}</g>`)
      : svg(`.body{animation:pt-nod .7s ease-in-out infinite}
        .dot{opacity:.15;animation:pt-dot 1.05s steps(1) infinite}.d2{animation-delay:.35s}.d3{animation-delay:.7s}
        @keyframes pt-nod{0%,100%{transform:translateY(0)}50%{transform:translateY(-1px)}}
        @keyframes pt-dot{0%{opacity:1}33%,100%{opacity:.15}}`,
        SHADOW + figure(p, eyesOpen(p), { mouth: true }) +
        `<g class="dot">${r(5, above + 1, 1, 1, A)}</g><g class="dot d2">${r(7, above + 1, 1, 1, A)}</g><g class="dot d3">${r(9, above + 1, 1, 1, A)}</g>`),
    // Thinking: eyes look around, a spark orbits.
    'react-2': svg(`.look{animation:pt-look 2s steps(1) infinite}
      .spark{transform-origin:7.5px ${p.top + 4}px;animation:pt-orbit 1.6s linear infinite}
      @keyframes pt-look{0%{transform:translateX(0)}25%{transform:translateX(-1px)}50%{transform:translateX(1px)}75%{transform:translateX(0)}}
      @keyframes pt-orbit{to{transform:rotate(360deg)}}`,
      SHADOW + figure(p, eyesLook(p)) + `<g class="spark">${sprite(['.#.', '###', '.#.'], 6, above, A)}</g>`),
    // Tapped: happy hop, ^ ^ eyes, a heart.
    'pet-1': svg(`.body{animation:pt-hop .7s cubic-bezier(.3,0,.4,1) infinite}
      .heart{opacity:0;animation:pt-heart 1.4s ease-out infinite}
      @keyframes pt-hop{0%,100%{transform:translateY(0)}45%{transform:translateY(-3px)}}
      @keyframes pt-heart{0%{opacity:0;transform:translateY(2px)}25%{opacity:1}100%{opacity:0;transform:translateY(-4px)}} ${SH('.7s', '.6')}`,
      SHADOW + figure(p, eyesHappy(p), { mouth: true }) + `<g class="heart">${sprite(['#.#', '###', '.#.'], 12, above, A)}</g>`),
    // Poked too much: wobbles with dizzy eyes, stars circle.
    'pet-2': svg(`.body{transform-origin:7.5px 15px;animation:pt-wob .5s ease-in-out infinite}
      .stars{transform-origin:7.5px ${above + 1}px;animation:pt-orbit 1s linear infinite}
      @keyframes pt-wob{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}
      @keyframes pt-orbit{to{transform:rotate(360deg)}}`,
      SHADOW + figure(p, eyesDizzy(p)) + `<g class="stars">${r(4, above + 1, 1, 1, A)}${r(11, above, 1, 1, A)}${r(7, above - 1, 1, 1, A)}</g>`),
    // Toolbar opens: runs in from the left and lands with a squash.
    expand: svg(`.body{transform-origin:7.5px 15px;animation:pt-in 1s cubic-bezier(.2,.8,.3,1) infinite}
      @keyframes pt-in{0%{transform:translateX(-18px)}55%{transform:translateX(1px) scale(1.08,.92)}75%{transform:translateX(0) scale(.96,1.04)}100%{transform:none}}`,
      SHADOW + figure(p, eyesOpen(p))),
    // Toolbar closes: hops, then sinks into the ground (like Clawd burrowing).
    collapse: svg(`.body{transform-origin:7.5px 15px;animation:pt-out 3s ease-in infinite}
      .shadow{transform-origin:7.5px 15.5px;animation:pt-outsh 3s ease-in infinite}
      .puff{opacity:0;animation:pt-puff 3s infinite}
      @keyframes pt-out{0%,35%{transform:none}45%{transform:translateY(-2px)}55%{transform:translateY(0) scale(1.06,.94)}85%,100%{transform:translateY(0) scale(1,0)}}
      @keyframes pt-outsh{0%,55%{transform:scaleX(1)}85%,100%{transform:scaleX(.3)}}
      @keyframes pt-puff{0%,82%{opacity:0}86%{opacity:1}100%{opacity:0;transform:translateY(-3px)}}`,
      SHADOW + figure(p, eyesHappy(p)) + `<g class="puff">${sprite(['#.#', '.#.', '#.#'], 6, 12, A)}</g>`),
    // Back from Settings: overheated — shakes, eyes shut, steam.
    settings: svg(`.body{animation:pt-shake .18s steps(2) infinite}
      .steam{opacity:0;animation:pt-steam 1.2s linear infinite}.s2{animation-delay:.6s}
      @keyframes pt-shake{0%{transform:translateX(0)}50%{transform:translateX(.5px)}}
      @keyframes pt-steam{0%{opacity:0;transform:translateY(0)}30%{opacity:.9}100%{opacity:0;transform:translateY(-5px)}}`,
      SHADOW + figure(p, eyesShut(p), { mouth: true }) +
      `<g class="steam">${sprite(['#.', '.#', '#.'], 3, above, A)}</g><g class="steam s2">${sprite(['.#', '#.', '.#'], 11, above, A)}</g>`),
  };
}

for (const [agent, p] of Object.entries(PETS)) {
  const dir = join(ROOT, agent, 'svg');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  for (const [state, markup] of Object.entries(states(p))) writeFileSync(join(dir, `${state}.svg`), markup);
  const colours = new Set([p.body, K, p.accent]);
  console.log(`${agent}: ${Object.keys(states(p)).length} animations, ${colours.size} colours (${[...colours].join(' ')})`);
}
