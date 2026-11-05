# Kimi / Cursor MCP

Figma Booster supports the **Cursor Talk to Figma MCP** protocol. Kimi, Cursor, or another MCP client can read and edit the currently open Figma file through the plugin. The integration exposes 40 tools: document and selection reading, node creation and editing, text, styles, components, auto-layout, annotations, connections, and image export.

## Architecture

```text
Kimi / Cursor
    │ stdio / MCP
cursor-talk-to-figma-mcp
    │ WebSocket, port 3055
Figma Booster relay (Node.js)
    │
Figma Booster UI → plugin sandbox → Figma
```

Figma does not let a plugin open a server port. The plugin UI therefore makes an outgoing WebSocket connection to the local relay. Keep both the relay and the Figma plugin running while using MCP.

The relay listens only on `127.0.0.1`; no design data is sent to a third-party server by the bridge.

## Multiple Figma files

Run the plugin in each file and connect every instance to the same channel. The plugin registers its `fileKey` and file name automatically, so the relay can route a command only to the intended file instead of broadcasting it to every open document.

The local MCP server exposes `list_files`, which returns the connected files and their keys. In `figma-bridge/bridge.mjs`, use `listFiles()` and pass the selected key as `cmd(command, params, { targetFileKey })`. An untargeted command returns an explicit error when several registered files make its destination ambiguous. A command addressed to a missing file fails immediately and includes the connected alternatives.

The relay replaces a stale duplicate connection for the same file, checks connection health with WebSocket ping/pong, and rejects a pending command if its target plugin disconnects. Reconnecting keeps the same channel.

Diagnostics are available locally at `http://127.0.0.1:3055/health` and `http://127.0.0.1:3055/files?channel=YOUR_CHANNEL`.

Image export accepts `clip: true`. It sets Figma's `useAbsoluteBounds` and `contentsOnly` options, producing output at the node's logical bounds without overflow from effects or outlying child content.

## Setup

### 1. Install and start the relay

Node.js 18+ is sufficient; Bun is not required.

```bash
npm install
npm run mcp:socket
```

Expected output:

```text
WebSocket server running on port 3055 (127.0.0.1)
```

Keep this terminal open.

### 2. Add the MCP server to Kimi or Cursor

Open **Figma Booster → Settings → MCP** and click **Copy MCP config**, or copy this configuration:

```json
{
  "mcpServers": {
    "figma-booster": {
      "command": "npx",
      "args": ["-y", "cursor-talk-to-figma-mcp@0.3.5"]
    }
  }
}
```

Restart the MCP client after changing its configuration.

For local development, the same server is installed in this repository and can be started with `npm run mcp:server`. An MCP client configuration can use `npm --prefix /absolute/path/to/figma-booster run mcp:server` instead of `npx`.

### 3. Connect the plugin

1. Import `manifest.json` again if Figma was already using an older version; the manifest now allows `ws://localhost:3055`.
2. Run Figma Booster and open **Settings → MCP**.
3. Click **Connect**.
4. A green status means the plugin is connected to the local relay on port **3055**.
5. Copy the channel shown in the panel and ask the agent:

```text
Join Figma channel <your-channel>
```

The channel is generated randomly and persisted in `clientStorage`. It stays the same between plugin launches. If enabled, the plugin reconnects automatically, including after a temporary relay restart.

### 4. Test

Select an object in Figma and ask the agent:

```text
Use figma-booster to read my current selection.
```

The MCP panel shows the running command and then its completion. A typical first mutation is:

```text
Create a 400 × 300 frame named MCP Test at x=0, y=0.
```

## Troubleshooting

- **No bridge — run npm run mcp:socket** — the relay is not running or port 3055 is occupied by another process.
- **Connected, but the agent sees no document** — make sure the agent joined exactly the channel displayed in the MCP panel.
- **WebSocket is blocked by Figma** — reimport the updated `manifest.json` and restart the plugin.
- **Port already in use** — stop the other Cursor/Figma relay on port 3055. The plugin and MCP server use the standard port 3055 for compatibility.
- **Commands stop after closing the plugin** — expected: reopen Figma Booster and keep it running.

## Security

The bridge is local-only and contains no analytics. The random channel prevents accidental cross-connections between Figma files and MCP clients. Anyone who can connect to the local relay and knows the channel can issue Figma commands, so do not expose the relay publicly or share the channel. `HOST` and `PORT` can be overridden in `tools/mcp-socket.mjs` for advanced setups, but the stock MCP server and plugin expect port 3055.
