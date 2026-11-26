// Which AI agent drives the bridge: Claude, DeepSeek, Kimi, Qwen or ChatGPT.
// Used by the relay (for any MCP server that connects) and by the Booster MCP server.
//
// Signals, strongest first:
//   1. FIGMA_BOOSTER_AGENT=<id> in the MCP server's environment (set in the MCP config);
//   2. the model or API endpoint the client runs on (ANTHROPIC_BASE_URL pointing at DeepSeek,
//      OPENAI_MODEL=qwen-…): Claude Code with a DeepSeek backend is DeepSeek, not Claude;
//   3. the client program: MCP clientInfo.name, then the nearest parent process
//      (claude, codex, kimi, qwen…).
// Only the variables named in MODEL_KEYS are read from the environment, nothing is logged,
// and only the resulting id leaves this module.

import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';

export const AGENTS = ['claude', 'deepseek', 'kimi', 'qwen', 'chatgpt'];

const VENDORS = [
  ['deepseek', /deepseek/i],
  ['kimi', /kimi|moonshot/i],
  ['qwen', /qwen|dashscope|tongyi|bailian/i],
  ['chatgpt', /openai|chatgpt|codex|(^|[^a-z])gpt-?\d|(^|[^a-z])o[134](-|$)/i],
  ['claude', /anthropic|claude/i],
];
const MODEL_KEYS = ['ANTHROPIC_MODEL', 'ANTHROPIC_BASE_URL', 'OPENAI_MODEL', 'OPENAI_BASE_URL', 'OPENAI_API_BASE'];
const INTERPRETERS = /^(node|nodejs|python[\d.]*|bun|deno|uv|uvx|npx|npm|pnpm|sh|bash|zsh)$/i;
const RANK = { explicit: 3, model: 2, client: 1 };

export function agentFrom(text) {
  if (!text) return null;
  for (const [id, re] of VENDORS) if (re.test(String(text))) return id;
  return null;
}

export function rankOf(source) { return RANK[source] || 0; }

// hints: { explicit, models: [string], clients: [string] } → { agent, source } | null
export function classify(hints) {
  const explicit = String(hints.explicit || '').trim().toLowerCase();
  if (AGENTS.includes(explicit)) return { agent: explicit, source: 'explicit' };
  for (const value of hints.models || []) {
    const agent = agentFrom(value);
    if (agent) return { agent, source: 'model' };
  }
  for (const value of hints.clients || []) {
    const agent = agentFrom(value);
    if (agent) return { agent, source: 'client' };
  }
  return null;
}

export function hintsFromEnv(env) {
  return {
    explicit: env.FIGMA_BOOSTER_AGENT || '',
    models: MODEL_KEYS.map(key => env[key]).filter(Boolean),
  };
}

function run(cmd, args) {
  return new Promise(resolve => {
    execFile(cmd, args, { timeout: 2000, maxBuffer: 1 << 20 }, (error, stdout) => resolve(error ? '' : String(stdout)));
  });
}

// The program's own name, not its full command line: paths such as ~/.claude/… must not count.
// `comm` is the executable path (it may contain spaces); for an interpreter (node, python…)
// the script it runs names the program instead.
function programName(comm, args) {
  let name = basename(String(comm).trim());
  if (INTERPRETERS.test(name)) {
    const script = String(args).trim().split(/\s+/).slice(1).find(part => !part.startsWith('-'));
    if (script) name = basename(script);
  }
  return name;
}

async function envOf(pid) {
  if (process.platform === 'linux') {
    try {
      const raw = await readFile(`/proc/${pid}/environ`, 'utf8');
      return Object.fromEntries(raw.split('\0').filter(Boolean).map(kv => {
        const i = kv.indexOf('=');
        return [kv.slice(0, i), kv.slice(i + 1)];
      }));
    } catch (_error) { return {}; }
  }
  // macOS: `ps -E` appends the environment to the command line; pick out only MODEL_KEYS.
  const out = await run('ps', ['-E', '-ww', '-o', 'command=', '-p', String(pid)]);
  const env = {};
  for (const key of ['FIGMA_BOOSTER_AGENT', ...MODEL_KEYS]) {
    const m = out.match(new RegExp(`(?:^|\\s)${key}=(\\S+)`));
    if (m) env[key] = m[1];
  }
  return env;
}

// Names of the process and its parents, nearest first (at most 8 levels).
async function ancestry(pid) {
  const names = [];
  let current = Number(pid);
  for (let depth = 0; depth < 8 && current > 1; depth++) {
    const head = (await run('ps', ['-o', 'ppid=', '-o', 'comm=', '-p', String(current)])).trim();
    const m = head.match(/^(\d+)\s+(.*)$/);
    if (!m) break;
    const args = INTERPRETERS.test(basename(m[2])) ? await run('ps', ['-o', 'args=', '-p', String(current)]) : '';
    names.push(programName(m[2], args));
    current = Number(m[1]);
  }
  return names;
}

// Hints for a running process: its own environment plus the programs above it.
export async function hintsForPid(pid) {
  if (process.platform === 'win32' || !pid) return { explicit: '', models: [], clients: [] };
  const [env, clients] = await Promise.all([envOf(pid), ancestry(pid)]);
  return { ...hintsFromEnv(env), clients };
}

// PID of the local process on the other end of a loopback TCP connection.
export async function pidForPeerPort(peerPort) {
  if (process.platform === 'win32' || !peerPort) return null;
  const out = await run('lsof', ['-nP', `-iTCP:${peerPort}`, '-sTCP:ESTABLISHED', '-Fp']);
  for (const line of out.split('\n')) {
    if (line.startsWith('p')) {
      const pid = Number(line.slice(1));
      if (pid && pid !== process.pid) return pid;
    }
  }
  return null;
}
