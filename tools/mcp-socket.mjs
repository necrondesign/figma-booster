#!/usr/bin/env node
// Cursor Talk to Figma-compatible local WebSocket relay (Node.js, no Bun).
// Protocol adapted from sonnylazuardi/cursor-talk-to-figma-mcp (MIT).

import { createServer } from 'node:http';
import { WebSocketServer, WebSocket } from 'ws';
import { classify, hintsForPid, pidForPeerPort, rankOf, AGENTS } from './agent-detect.mjs';
import { terminalEnabled, openTerminal, terminalInput, terminalContext, terminalResize, terminalKill, detachSocket, terminalFile, stopAllTerminals, FIGMA_MCP_SERVER } from './claude-terminal.mjs';

// Every log line gets a timestamp, so drops can be matched with what happened in Figma.
for (const level of ['log', 'warn', 'error']) {
  const write = console[level].bind(console);
  console[level] = (...args) => write(new Date().toISOString().replace('T', ' ').slice(0, 19), ...args);
}

const port = Number(process.env.PORT || 3055);
const host = process.env.HOST || '127.0.0.1';
const channels = new Map();
const membership = new Map();
const metadata = new Map();
const pendingCommands = new Map();
const isAlive = new Map();
const peerPorts = new Map();    // socket → remote port, for local (no-Origin) clients only
const channelAgents = new Map(); // channel → { agent, source }: which AI agent drives it
const opened = new Map();        // socket → {at, plugin, timedOut}: for the "left" log line

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('PORT must be an integer between 1 and 65535');
  process.exit(1);
}

// Who may open a socket. A browser always sends Origin, and a web page cannot fake it:
// without this check any open tab could join a channel and drive the plugin.
// - no Origin: a local non-browser client (the MCP stdio server);
// - "null": the Figma plugin iframe (sandboxed, opaque origin);
// - figma.com and its subdomains: Figma itself.
// Extra origins for debugging: MCP_ALLOWED_ORIGINS="https://a.example,https://b.example".
const extraOrigins = new Set(
  (process.env.MCP_ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean),
);
function originAllowed(origin) {
  if (origin === undefined || origin === 'null') return true;
  if (extraOrigins.has(origin)) return true;
  try {
    const url = new URL(origin);
    return url.protocol === 'https:' && (url.hostname === 'figma.com' || url.hostname.endsWith('.figma.com'));
  } catch (_error) {
    return false;
  }
}

// The channel is the shared secret between the plugin and the agent: never print it whole.
function maskChannel(channel) {
  return typeof channel === 'string' && channel.length > 4 ? channel.slice(0, 3) + '…' : '…';
}

function send(ws, payload) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(payload));
}

function connectedFiles(channel) {
  const clients = channels.get(channel) || new Set();
  const files = new Map();
  for (const client of clients) {
    const meta = metadata.get(client);
    if (meta?.fileKey) files.set(meta.fileKey, { fileKey: meta.fileKey, fileName: meta.fileName || 'Unknown' });
  }
  return [...files.values()];
}

function commandError(requester, id, channel, error) {
  send(requester, { type: 'broadcast', message: { id, error, result: {} }, sender: 'relay', channel });
}

function rejectPendingForSocket(ws, reason) {
  for (const [id, pending] of pendingCommands) {
    if (pending.target === ws || pending.requester === ws) {
      pendingCommands.delete(id);
      if (pending.requester !== ws) commandError(pending.requester, id, pending.channel, reason);
    }
  }
}

function leave(ws) {
  const channel = membership.get(ws);
  rejectPendingForSocket(ws, 'Figma plugin disconnected');
  membership.delete(ws);
  metadata.delete(ws);
  // Not isAlive: join calls leave() too, and a socket without it was cut at the next heartbeat,
  // so every client dropped within 30 s of joining. The close handler clears it.
  if (!channel) return;
  const clients = channels.get(channel);
  if (!clients) return;
  clients.delete(ws);
  if (channelAgents.get(channel)?.owner === ws) channelAgents.delete(channel);
  if (!clients.size) { channels.delete(channel); channelAgents.delete(channel); }
  for (const client of clients) {
    send(client, { type: 'system', message: 'A user has left the channel', channel });
  }
}

// Tell the plugin which agent joined, so it can switch the pet. Stronger signals win.
// `owner` is the agent's socket: a weaker signal from the same session never overrides a
// stronger one, but a new agent session (after the old one left) always takes over.
function announceAgent(channel, found, owner) {
  if (!found || !AGENTS.includes(found.agent)) return;
  const known = channelAgents.get(channel);
  if (known && known.owner === owner && rankOf(known.source) > rankOf(found.source)) return;
  channelAgents.set(channel, { agent: found.agent, source: found.source, owner });
  const except = owner;
  for (const client of channels.get(channel) || []) {
    if (client !== except) send(client, { type: 'system', message: { agent: found.agent, source: found.source }, channel });
  }
  console.log(`Agent on ${maskChannel(channel)}: ${found.agent} (${found.source})`);
}

async function detectPeerAgent(ws, channel) {
  try {
    const pid = await pidForPeerPort(peerPorts.get(ws));
    if (!pid || membership.get(ws) !== channel) return;
    announceAgent(channel, classify(await hintsForPid(pid)), ws);
  } catch (_error) { /* detection is best effort */ }
}

function validChannel(channel) {
  return typeof channel === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(channel);
}

function register(ws, data) {
  const channel = membership.get(ws);
  if (!channel) return;
  const fileKey = typeof data.fileKey === 'string' && data.fileKey ? data.fileKey : null;
  const fileName = typeof data.fileName === 'string' && data.fileName ? data.fileName : 'Unknown';
  if (!fileKey) return;

  const clients = channels.get(channel);
  for (const client of clients || []) {
    if (client !== ws && metadata.get(client)?.fileKey === fileKey) {
      client.close(4000, 'Replaced by a newer plugin connection for this file');
    }
  }
  metadata.set(ws, { fileKey, fileName });
  console.log(`Registered ${fileName} (${fileKey}) on ${maskChannel(channel)}`);
}

function forwardCommand(ws, data, channel) {
  const payload = data.message || {};
  if (payload.command === 'list_files') {
    send(ws, {
      type: 'broadcast',
      message: { id: payload.id, result: { files: connectedFiles(channel) } },
      sender: 'relay',
      channel,
    });
    return;
  }

  const clients = channels.get(channel);
  let recipients = [...(clients || [])].filter(client => client !== ws);
  const knownFiles = new Set(recipients.map(client => metadata.get(client)?.fileKey).filter(Boolean));
  const hasLegacyRecipients = recipients.some(client => !metadata.get(client)?.fileKey);

  if (payload.targetFileKey) {
    recipients = recipients.filter(client => metadata.get(client)?.fileKey === payload.targetFileKey);
    if (!recipients.length) {
      const files = connectedFiles(channel);
      const hint = files.length ? ` Connected files: ${files.map(file => `${file.fileName} (${file.fileKey})`).join(', ')}` : '';
      commandError(ws, payload.id, channel, `No plugin connected for fileKey "${payload.targetFileKey}".${hint}`);
      return;
    }
  } else if (knownFiles.size > 1 && !hasLegacyRecipients) {
    // The plugin's Claude terminal cannot pass targetFileKey: its commands go to the file it was opened from.
    const runFile = terminalFile(channel);
    if (runFile && knownFiles.has(runFile)) {
      recipients = recipients.filter(client => metadata.get(client)?.fileKey === runFile);
    } else {
      const files = connectedFiles(channel);
      commandError(ws, payload.id, channel, `Multiple files connected. Specify targetFileKey or use list_files: ${files.map(file => `${file.fileName} (${file.fileKey})`).join(', ')}`);
      return;
    }
  }

  if (!recipients.length) {
    commandError(ws, payload.id, channel, 'No Figma plugin connected. Open the plugin in Figma and connect it to this channel.');
    return;
  }

  console.log(`Command ${payload.command} on ${maskChannel(channel)}`);
  pendingCommands.set(payload.id, {
    requester: ws,
    target: payload.targetFileKey || recipients.length === 1 ? recipients[0] : null,
    channel,
  });
  for (const client of recipients) {
    send(client, { type: 'broadcast', message: payload, sender: 'peer', channel });
  }
}

const httpServer = createServer((req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');
  if (url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ status: 'ok' }));
    return;
  }
  if (url.pathname === '/files') {
    const channel = url.searchParams.get('channel') || '';
    if (!validChannel(channel)) {
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'A valid channel is required' }));
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ files: connectedFiles(channel) }));
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(`Figma Booster MCP WebSocket server running on ${host}:${port}\n`);
});
const wss = new WebSocketServer({
  server: httpServer,
  verifyClient: ({ origin }, done) => {
    if (originAllowed(origin)) { done(true); return; }
    console.warn(`Rejected a connection from origin ${origin} (not the Figma plugin). Allow it with MCP_ALLOWED_ORIGINS if this is yours.`);
    done(false, 403, 'Origin not allowed');
  },
});

wss.on('connection', (ws, req) => {
  isAlive.set(ws, true);
  opened.set(ws, { at: Date.now(), plugin: req.headers.origin !== undefined, timedOut: false });
  if (req.headers.origin === undefined) peerPorts.set(ws, req.socket.remotePort);
  ws.on('pong', () => isAlive.set(ws, true));
  send(ws, { type: 'system', message: 'Please join a channel to start chatting' });

  ws.on('message', raw => {
    let data;
    try { data = JSON.parse(raw.toString()); }
    catch (_error) { send(ws, { type: 'error', message: 'Invalid JSON' }); return; }

    const channel = data.channel || membership.get(ws);
    if (!validChannel(channel)) {
      send(ws, { type: 'error', message: 'A valid channel name is required' });
      return;
    }

    if (data.type === 'join') {
      leave(ws);
      if (!channels.has(channel)) channels.set(channel, new Set());
      const clients = channels.get(channel);
      clients.add(ws);
      membership.set(ws, channel);
      register(ws, data);
      send(ws, { type: 'system', message: `Joined channel: ${channel}`, channel });
      send(ws, {
        type: 'system',
        message: { id: data.id, result: 'Connected to channel: ' + channel },
        channel,
      });
      for (const client of clients) {
        if (client !== ws) send(client, { type: 'system', message: 'A new user has joined the channel', channel });
      }
      console.log(`Client joined ${maskChannel(channel)} (${clients.size} connected)`);
      const known = channelAgents.get(channel);
      if (known) send(ws, { type: 'system', message: { agent: known.agent, source: known.source }, channel });
      // Only the plugin (a browser client) is told what this relay can do; the MCP server
      // does not expect this message.
      if (req.headers.origin !== undefined) {
        send(ws, { type: 'system', message: { features: { terminal: terminalEnabled() }, figmaMcpServer: FIGMA_MCP_SERVER, node: process.execPath }, channel });
      }
      if (peerPorts.has(ws)) detectPeerAgent(ws, channel);
      return;
    }

    if (data.type === 'agent') {
      // The Booster MCP server reports what it knows from MCP clientInfo and its environment.
      if (membership.get(ws) === channel && typeof data.agent === 'string') {
        announceAgent(channel, { agent: data.agent, source: ['explicit', 'model', 'client'].includes(data.source) ? data.source : 'client' }, ws);
      }
      return;
    }

    if (data.type === 'register') {
      register(ws, data);
      return;
    }

    if (membership.get(ws) !== channel) {
      send(ws, { type: 'error', message: 'You must join the channel first' });
      return;
    }

    // The Claude terminal: only the plugin (a browser client) may use it, and only from its channel.
    if (data.type === 'term_open' || data.type === 'term_input' || data.type === 'term_resize' || data.type === 'term_kill' || data.type === 'term_context') {
      if (req.headers.origin === undefined) { send(ws, { type: 'term_error', text: 'Only the Figma plugin can open the terminal.' }); return; }
      if (data.type === 'term_open') {
        const meta = metadata.get(ws) || {};
        openTerminal(ws, data, { channel, fileKey: meta.fileKey || null, fileName: meta.fileName || '' }, send)
          .catch(error => send(ws, { type: 'term_error', text: 'Terminal error: ' + error.message }));
      } else if (data.type === 'term_input') terminalInput(ws, data.data);
      else if (data.type === 'term_resize') terminalResize(ws, data.cols, data.rows);
      else if (data.type === 'term_context') terminalContext(ws, data.context);
      else terminalKill(ws);
      return;
    }

    if (data.type === 'message') {
      const payload = data.message || {};
      if (payload.command) forwardCommand(ws, data, channel);
      else {
        pendingCommands.delete(payload.id);
        const clients = channels.get(channel);
        for (const client of clients || []) {
          if (client !== ws) send(client, { type: 'broadcast', message: payload, sender: 'peer', channel });
        }
      }
      return;
    }

    if (data.type === 'progress_update') {
      const clients = channels.get(channel);
      for (const client of clients || []) {
        if (client !== ws) send(client, data);
      }
    }
  });

  ws.on('close', (code, reason) => {
    const channel = membership.get(ws);
    const info = opened.get(ws);
    if (channel && info) {
      const why = info.timedOut ? 'no answer to ping' : `code ${code}${reason && reason.length ? ', ' + reason.toString().slice(0, 80) : ''}`;
      console.log(`Client left ${maskChannel(channel)} (${info.plugin ? 'plugin' : 'local'}, ${why}, after ${Math.round((Date.now() - info.at) / 1000)} s)`);
    }
    opened.delete(ws);
    isAlive.delete(ws);
    detachSocket(ws);
    leave(ws);
    peerPorts.delete(ws);
  });
  ws.on('error', error => {
    console.error('WebSocket client error:', error.message);
    rejectPendingForSocket(ws, `Figma plugin connection error: ${error.message}`);
  });
});

const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    if (!isAlive.get(ws)) {
      const info = opened.get(ws);
      if (info) info.timedOut = true;
      ws.terminate();
      continue;
    }
    isAlive.set(ws, false);
    ws.ping();
  }
}, 30000);
heartbeat.unref();

httpServer.on('error', error => {
  console.error(`Cannot start MCP socket on ${host}:${port}: ${error.message}`);
  process.exit(1);
});
httpServer.listen(port, host, () => {
  console.log(`WebSocket server running on port ${port} (${host})`);
});

function shutdown() {
  clearInterval(heartbeat);
  stopAllTerminals();
  for (const client of wss.clients) client.terminate();
  httpServer.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 500).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
