#!/usr/bin/env node
// Figma Booster MCP server: lets an AI agent build toolbar functions for a project.
//
// It runs next to cursor-talk-to-figma-mcp and talks to the same local relay (port 3055).
// The agent writes a function as a JSON recipe — the plugin runs no agent code, only the
// whitelisted ops and MCP commands of the recipe — and the person in Figma confirms
// every change to the toolbar. It also tells the plugin which agent is working, so the
// pet in the toolbar can switch to that agent.

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import WebSocket from 'ws';
import { randomUUID } from 'node:crypto';
import { classify, hintsFromEnv, hintsForPid } from './agent-detect.mjs';

const PORT = Number(process.env.PORT || 3055);
const RELAY_URL = `ws://127.0.0.1:${PORT}`;
const log = (msg) => process.stderr.write(`[booster] ${msg}\n`);

let ws = null;
let channel = null;
let agentInfo = null;
const pending = new Map();

function connect() {
  return new Promise((resolve, reject) => {
    if (ws && ws.readyState === WebSocket.OPEN) { resolve(); return; }
    const socket = new WebSocket(RELAY_URL);
    socket.once('open', () => { ws = socket; resolve(); });
    socket.once('error', (error) => reject(new Error(`No relay on port ${PORT} — run npm run mcp:socket (${error.message})`)));
    socket.on('message', (raw) => {
      let data;
      try { data = JSON.parse(raw.toString()); } catch (_e) { return; }
      const msg = data.message;
      if (!msg || typeof msg !== 'object' || !msg.id || !pending.has(msg.id)) return;
      if (msg.command) return; // a command from someone else, not an answer
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      clearTimeout(p.timer);
      if (msg.error) p.reject(new Error(msg.error));
      else p.resolve(msg.result);
    });
    socket.on('close', () => {
      if (ws === socket) ws = null;
      for (const [id, p] of pending) { clearTimeout(p.timer); p.reject(new Error('Relay connection closed')); pending.delete(id); }
    });
  });
}

function request(payload, timeoutMs = 90000) {
  return new Promise((resolve, reject) => {
    const id = payload.message ? payload.message.id : payload.id;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error('Figma did not answer in time')); }, timeoutMs);
    pending.set(id, { resolve, reject, timer });
    ws.send(JSON.stringify(payload));
  });
}

async function command(name, params = {}) {
  if (!channel) throw new Error('Join the channel first: booster_join with the channel shown in Figma Booster → Settings → MCP.');
  await connect();
  const id = randomUUID();
  // 90 s: changes to the toolbar wait for a click in Figma (the plugin gives up after 60 s).
  return request({ id, type: 'message', channel, message: { id, command: name, params } });
}

async function detectAgent() {
  const client = server.server.getClientVersion?.() || {};
  const fromEnv = hintsFromEnv(process.env);
  const fromTree = await hintsForPid(process.pid).catch(() => ({ clients: [] }));
  agentInfo = classify({ ...fromEnv, clients: [client.name || '', ...(fromTree.clients || [])] });
  return agentInfo;
}

const text = (value) => ({ content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value, null, 2) }] });
const fail = (error) => ({ isError: true, content: [{ type: 'text', text: error instanceof Error ? error.message : String(error) }] });
const wrap = (fn) => async (args) => { try { return text(await fn(args)); } catch (e) { return fail(e); } };

const RECIPE_HELP = `A function is a JSON recipe the plugin runs on the current selection when the person clicks its button.

{
  "target": "selection" | "children" | "descendants",   // default "selection"
  "where": { "type": "TEXT" | ["FRAME","INSTANCE"], "name": "substring" },  // optional filter
  "ops": [ ... up to 50 steps, run on every target node in order ... ]
}

Ops (node properties):
  move {dx,dy} · pos {x,y} · resize {w,h} · opacity {value 0..1} · rotate {deg} · corner {value}
  fill {color "#RRGGBB", opacity} · stroke {color, weight} · visible {value} · lock {value}
  rename {name} · text {value}
Op "cmd" runs any Figma Booster MCP command on the node:
  {"op":"cmd","command":"set_layout_mode","params":{"nodeId":"{id}","layoutMode":"VERTICAL"}}
Placeholders in names, texts and cmd params: {id} {name} {i} (1-based index) {w} {h} {x} {y}.
A param that is exactly "{w}", "{h}", "{x}", "{y}" or "{i}" becomes a number.

Example — turn every selected frame into a vertical auto-layout with 16 px padding and gap:
{"where":{"type":"FRAME"},"ops":[
  {"op":"cmd","command":"set_layout_mode","params":{"nodeId":"{id}","layoutMode":"VERTICAL"}},
  {"op":"cmd","command":"set_padding","params":{"nodeId":"{id}","paddingTop":16,"paddingRight":16,"paddingBottom":16,"paddingLeft":16}},
  {"op":"cmd","command":"set_item_spacing","params":{"nodeId":"{id}","itemSpacing":16}}]}

Call booster_list_functions for the toolbar, the icon names and the command list.`;

const server = new McpServer({ name: 'FigmaBooster', version: '1.0.0' });

server.tool('booster_join',
  'Join the Figma Booster channel (the 26-character channel in Figma Booster → Settings → MCP). Required once before the other booster_* tools.',
  { channel: z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/) },
  wrap(async ({ channel: name }) => {
    await connect();
    const id = randomUUID();
    await request({ id, type: 'join', channel: name }, 10000).catch(() => {});
    channel = name;
    const found = await detectAgent();
    if (found) ws.send(JSON.stringify({ type: 'agent', channel, agent: found.agent, source: found.source }));
    const hello = await command('booster_hello', { agent: found ? found.agent : null, source: found ? found.source : null });
    return { joined: true, agent: found ? found.agent : 'unknown', plugin: hello };
  }));

server.tool('booster_recipe_help', 'How to write a function recipe: targets, filters, ops, the cmd op and placeholders.', {},
  wrap(async () => RECIPE_HELP));

server.tool('booster_list_functions',
  'List the toolbar: built-in tools (and whether each is shown), functions added by agents or people (with their recipes), allowed icons and the commands a recipe may call.',
  {}, wrap(async () => command('booster_functions')));

server.tool('booster_save_function',
  'Add a toolbar button that runs a recipe, or replace one (pass its id). The person in Figma must click Allow, and Access must be Edit. See booster_recipe_help.',
  {
    id: z.string().optional().describe('Existing function id to replace; omit to add a new button'),
    name: z.string().min(1).max(16).describe('Button label, up to 16 characters'),
    icon: z.string().optional().describe('Icon name from booster_list_functions; default "code"'),
    description: z.string().max(200).optional().describe('What the button does, shown as its tooltip'),
    scope: z.enum(['project', 'personal']).optional().describe('"project" (default): saved in this Figma file for everyone; "personal": only for this person'),
    recipe: z.object({
      target: z.enum(['selection', 'children', 'descendants']).optional(),
      where: z.object({ type: z.union([z.string(), z.array(z.string())]).optional(), name: z.string().optional() }).optional(),
      ops: z.array(z.record(z.string(), z.any())).min(1).max(50),
    }),
  },
  wrap(async (args) => command('booster_save_function', args)));

server.tool('booster_remove_function', 'Remove a function added by an agent or a person. The person in Figma confirms.',
  { id: z.string() }, wrap(async ({ id }) => command('booster_remove_function', { id })));

server.tool('booster_set_toolbar',
  'Show or hide toolbar buttons for this project, e.g. show the hidden built-ins "540", "dev", "zero", "greed" (Grid). The person in Figma confirms.',
  {
    show: z.array(z.string()).optional(),
    hide: z.array(z.string()).optional(),
    scope: z.enum(['project', 'personal']).optional().describe('"project" (default): for this Figma file; "personal": only for this person'),
  },
  wrap(async (args) => command('booster_set_toolbar', args)));

server.tool('booster_run_function', 'Run a toolbar function on the current selection in Figma (Access must be Edit).',
  { id: z.string() }, wrap(async ({ id }) => command('booster_run_function', { id })));

// Tasks the person writes in Figma (toolbar → Ask AI). MCP is request/response, so the agent
// asks for them: booster_wait_task blocks until one arrives.
server.tool('booster_get_tasks',
  'Tasks the person in Figma gave you with the Ask AI button (text, file, selected layers). Returns at once; taken tasks are marked as taken.',
  {}, wrap(async () => command('booster_get_tasks', { take: true })));

server.tool('booster_wait_task',
  'Wait until the person in Figma sends a task with the Ask AI button, then return it. Use it to stay on call while the person designs. When done, report with booster_task_done.',
  { timeoutSec: z.number().int().min(5).max(600).optional().describe('How long to wait, default 300 s') },
  wrap(async ({ timeoutSec = 300 }) => {
    const until = Date.now() + timeoutSec * 1000;
    while (Date.now() < until) {
      const r = await command('booster_get_tasks', { take: true });
      if (r && Array.isArray(r.tasks) && r.tasks.length) return r;
      await new Promise((ok) => setTimeout(ok, 2000));
    }
    return { tasks: [], note: `No task in ${timeoutSec} s.` };
  }));

server.tool('booster_task_done', 'Tell the person in Figma that a task is finished, with a one-line summary (shown as a notification).',
  { id: z.string(), summary: z.string().max(500) }, wrap(async (args) => command('booster_task_done', args)));

await server.connect(new StdioServerTransport());
log('ready');
