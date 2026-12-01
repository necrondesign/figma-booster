#!/usr/bin/env node
// Keeps the MCP relay (tools/mcp-socket.mjs) running in the background on macOS, so the plugin's
// Connect button and Claude chat work without a terminal: a LaunchAgent starts it at login and
// restarts it if it stops.
//   npm run relay:install    — install and start
//   npm run relay:uninstall  — stop and remove
//   npm run relay:status     — is it running
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const LABEL = 'com.figma-booster.relay';
const PLIST = join(homedir(), 'Library', 'LaunchAgents', LABEL + '.plist');
const LOG = join(homedir(), 'Library', 'Logs', 'figma-booster-relay.log');
const DOMAIN = `gui/${process.getuid()}`;

if (process.platform !== 'darwin') {
  console.error('This installer is for macOS. Elsewhere run `npm run mcp:socket` (or add it to your autostart).');
  process.exit(1);
}

const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function plist() {
  const path = [dirname(process.execPath), join(homedir(), '.local', 'bin'), '/opt/homebrew/bin', '/usr/local/bin', '/usr/bin', '/bin', '/usr/sbin', '/sbin'].join(':');
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>${LABEL}</string>
  <key>ProgramArguments</key>
  <array><string>${xml(process.execPath)}</string><string>${xml(join(ROOT, 'tools', 'mcp-socket.mjs'))}</string></array>
  <key>WorkingDirectory</key><string>${xml(ROOT)}</string>
  <key>EnvironmentVariables</key><dict><key>PATH</key><string>${xml(path)}</string></dict>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>ThrottleInterval</key><integer>10</integer>
  <key>StandardOutPath</key><string>${xml(LOG)}</string>
  <key>StandardErrorPath</key><string>${xml(LOG)}</string>
</dict>
</plist>
`;
}

function launchctl(...args) {
  try { return execFileSync('launchctl', args, { stdio: ['ignore', 'pipe', 'pipe'] }).toString(); }
  catch (_e) { return null; }
}
function portBusy() {
  try { return execFileSync('lsof', ['-tnP', '-iTCP:3055', '-sTCP:LISTEN'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); }
  catch (_e) { return ''; }
}

const cmd = process.argv[2] || 'status';
if (cmd === 'install') {
  launchctl('bootout', `${DOMAIN}/${LABEL}`);
  const busy = portBusy();
  if (busy) {
    console.error(`Port 3055 is taken by process ${busy.split('\n').join(', ')} — probably a relay started by hand (npm run mcp:socket). Stop it first, then run this again.`);
    process.exit(1);
  }
  mkdirSync(dirname(PLIST), { recursive: true });
  mkdirSync(dirname(LOG), { recursive: true });
  writeFileSync(PLIST, plist());
  if (launchctl('bootstrap', DOMAIN, PLIST) === null) {
    console.error(`launchctl could not load ${PLIST}. Try: launchctl bootstrap ${DOMAIN} "${PLIST}"`);
    process.exit(1);
  }
  console.log(`Installed. The relay now runs in the background and starts at login.\nLog: ${LOG}\nRemove: npm run relay:uninstall`);
} else if (cmd === 'uninstall') {
  launchctl('bootout', `${DOMAIN}/${LABEL}`);
  if (existsSync(PLIST)) rmSync(PLIST);
  console.log('Removed. Start the relay by hand with npm run mcp:socket when you need it.');
} else if (cmd === 'status') {
  const info = launchctl('print', `${DOMAIN}/${LABEL}`);
  const pid = info && (info.match(/\bpid = (\d+)/) || [])[1];
  console.log(existsSync(PLIST) ? `Installed (${PLIST}). ${pid ? 'Running, pid ' + pid : 'Not running — see ' + LOG}.` : 'Not installed.');
  const busy = portBusy();
  console.log(busy ? `Port 3055: listening (pid ${busy.split('\n').join(', ')}).` : 'Port 3055: nothing is listening.');
} else {
  console.error('Usage: node tools/relay-service.mjs install | uninstall | status');
  process.exit(1);
}
