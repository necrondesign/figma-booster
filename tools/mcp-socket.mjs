#!/usr/bin/env node
// Cursor Talk to Figma-compatible local WebSocket relay (Node.js, no Bun).
// Protocol adapted from sonnylazuardi/cursor-talk-to-figma-mcp (MIT).

import { createServer } from 'node:http';
import { WebSocketServer, WebSocket } from 'ws';

const port = Number(process.env.PORT || 3055);
const host = process.env.HOST || '127.0.0.1';
const channels = new Map();
const membership = new Map();
const metadata = new Map();
const pendingCommands = new Map();
const isAlive = new Map();

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('PORT must be an integer between 1 and 65535');
  process.exit(1);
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
  isAlive.delete(ws);
  if (!channel) return;
  const clients = channels.get(channel);
  if (!clients) return;
  clients.delete(ws);
  if (!clients.size) channels.delete(channel);
  for (const client of clients) {
    send(client, { type: 'system', message: 'A user has left the channel', channel });
  }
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
  console.log(`Registered ${fileName} (${fileKey}) on ${channel}`);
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
    const files = connectedFiles(channel);
    commandError(ws, payload.id, channel, `Multiple files connected. Specify targetFileKey or use list_files: ${files.map(file => `${file.fileName} (${file.fileKey})`).join(', ')}`);
    return;
  }

  if (!recipients.length) {
    commandError(ws, payload.id, channel, 'No Figma plugin connected. Open the plugin in Figma and connect it to this channel.');
    return;
  }

  console.log(`Command ${payload.command} on ${channel}`);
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
  res.writeHead(200, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
  });
  res.end(`Figma Booster MCP WebSocket server running on ${host}:${port}\n`);
});
const wss = new WebSocketServer({ server: httpServer });

wss.on('connection', ws => {
  isAlive.set(ws, true);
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
      console.log(`Client joined ${channel} (${clients.size} connected)`);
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

  ws.on('close', () => leave(ws));
  ws.on('error', error => {
    console.error('WebSocket client error:', error.message);
    rejectPendingForSocket(ws, `Figma plugin connection error: ${error.message}`);
  });
});

const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    if (!isAlive.get(ws)) {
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
  for (const client of wss.clients) client.terminate();
  httpServer.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 500).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
