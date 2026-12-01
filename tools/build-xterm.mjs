// Inlines xterm.js (MIT) and its fit addon into ui.html between the xterm markers, for the
// Claude terminal. The plugin UI cannot load scripts from elsewhere, and code from the relay is
// not trusted to run in the plugin. Run after `npm install`: npm run build:xterm
import { readFileSync, writeFileSync } from 'node:fs';

const mod = (p) => readFileSync(new URL('../node_modules/' + p, import.meta.url), 'utf8');
const clean = (s) => s.replace(/\/\/# sourceMappingURL=.*$/gm, '').replace(/<\/(script|style)/gi, '<\\/$1');
const version = JSON.parse(mod('@xterm/xterm/package.json')).version;
const fitVersion = JSON.parse(mod('@xterm/addon-fit/package.json')).version;

const payload =
  `<style>/* xterm.js ${version} (MIT, https://github.com/xtermjs/xterm.js) */\n${clean(mod('@xterm/xterm/css/xterm.css'))}</style>\n` +
  `<script>/* xterm.js ${version} (MIT, https://github.com/xtermjs/xterm.js) */\n${clean(mod('@xterm/xterm/lib/xterm.js'))}\n</script>\n` +
  `<script>/* @xterm/addon-fit ${fitVersion} (MIT) */\n${clean(mod('@xterm/addon-fit/lib/addon-fit.js'))}\n</script>\n`;

const html = readFileSync('ui.html', 'utf8');
const START = '<!-- xterm:start -->', END = '<!-- xterm:end -->';
const a = html.indexOf(START), b = html.indexOf(END);
if (a < 0 || b < 0) throw new Error('ui.html has no xterm:start / xterm:end markers');
writeFileSync('ui.html', html.slice(0, a + START.length) + '\n' + payload + html.slice(b));
console.log(`xterm.js ${version} + fit ${fitVersion} in ui.html (${Math.round(payload.length / 1024)} KB)`);
