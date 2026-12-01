# AI agents over MCP

Figma Booster supports the **Cursor Talk to Figma MCP** protocol. Claude Code, Codex, Kimi Code, Qwen Code, Cursor or another MCP client can read and edit the currently open Figma file through the plugin. A second, optional server — the **Booster MCP server** — lets the agent build toolbar functions for a project (see [Agent functions](#agent-functions)) and tells the plugin which agent is working. The plugin handles 43 commands (`executeMcpCommand` in `src/mcp-commands.ts`) and the relay answers `list_files` itself: document and selection reading, node creation and editing, text, styles, components, auto-layout, annotations, connections, and image export.

## Architecture

```text
Agent (Claude Code, Codex, Kimi Code, Qwen Code, Cursor…)
    │ stdio / MCP
cursor-talk-to-figma-mcp   +   tools/booster-mcp.mjs (optional)
    │ WebSocket, port 3055
Figma Booster relay (Node.js)
    │
Figma Booster UI → plugin sandbox → Figma
```

Figma does not let a plugin open a server port. The plugin UI therefore makes an outgoing WebSocket connection to the local relay. Keep both the relay and the Figma plugin running while using MCP.

The relay listens only on `127.0.0.1`; the bridge itself sends no design data to a third-party server. What the agent reads (node data, text, exported images) goes to the agent, and so to whichever model it runs on, often a cloud one.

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

Keep this terminal open — or, on macOS, install the relay as a background service once, so it starts at login and the plugin's **Connect** and **Claude** buttons work without a terminal:

```bash
npm run relay:install     # LaunchAgent com.figma-booster.relay, log in ~/Library/Logs/figma-booster-relay.log
npm run relay:status
npm run relay:uninstall
```

**Connect does nothing / the status says No bridge** almost always means the relay is not running: the plugin only connects *out* to `ws://localhost:3055` (Figma does not let a plugin open a port), so something on this computer has to listen there.

### 2. Add the MCP servers to the agent

Open **Figma Booster → Settings → MCP** and click **Config**, or copy this configuration. Replace `/path/to/figma-booster` with the folder of this repository:

```json
{
  "mcpServers": {
    "figma-booster": {
      "command": "npx",
      "args": ["-y", "cursor-talk-to-figma-mcp@0.3.5"]
    },
    "figma-booster-functions": {
      "command": "node",
      "args": ["/path/to/figma-booster/tools/booster-mcp.mjs"],
      "env": { "FIGMA_BOOSTER_AGENT": "auto" }
    }
  }
}
```

With the relay running, **Config** copies this with the real paths already filled in (and the locally installed server instead of `npx`). For Claude Code the same is one command:

```bash
claude mcp add --scope user figma-booster -- node /path/to/figma-booster/node_modules/cursor-talk-to-figma-mcp/dist/server.js
```

The first server reads and edits the file; the second is optional and adds the `booster_*` tools. `FIGMA_BOOSTER_AGENT` can name the agent outright (`claude`, `deepseek`, `kimi`, `qwen`, `chatgpt`); `auto` leaves it to detection. Restart the MCP client after changing its configuration.

For local development, the same server is installed in this repository and can be started with `npm run mcp:server`. An MCP client configuration can use `npm --prefix /absolute/path/to/figma-booster run mcp:server` instead of `npx`.

### 3. Connect the plugin

1. Import `manifest.json` again if Figma was already using an older version; the manifest now allows `ws://localhost:3055`.
2. Run Figma Booster and open **Settings → MCP**. The panel is one row in place of the toolbar: status, channel, New channel, Access, Log, Config, Help.
3. Click the status tile (**Connect**).
4. A green dot means the plugin is connected to the local relay on port **3055** (the port and the full status are in the tile's tooltip).
5. Click **Copy channel** and ask the agent:

```text
Join Figma channel <your-channel>
```

The channel is 26 random characters from `crypto.getRandomValues` (about 134 bits), persisted in `clientStorage`. It stays the same between plugin launches until you click **New channel**. A short channel saved by an older version is renewed automatically on launch; the panel then says so, and the agent needs the new one. If enabled, the plugin reconnects automatically, including after a temporary relay restart.

6. Choose **Access** (click the tile to switch): **Read only** (default) lets the agent only read; **Edit** lets it change the file. Without Edit, every changing command is refused with an error that tells the agent to ask you.

With the Booster MCP server the agent joins with `booster_join` and the same channel.

### 4. Test

Select an object in Figma and ask the agent:

```text
Use figma-booster to read my current selection.
```

The MCP panel shows the running command and then its completion. A typical first mutation (switch Access to **Edit** first) is:

```text
Create a 400 × 300 frame named MCP Test at x=0, y=0.
```

## Claude terminal in the plugin

A click on the pet (top left of the toolbar) or the **Claude** button opens a terminal with the real Claude Code, the same `claude` you run in Terminal: your MCP servers, skills, plugins, settings and sign-in. It reaches this Figma file through the figma-booster MCP server and already knows the channel, so there is nothing to copy. The button turns MCP on and connects by itself.

How it works: the relay (`tools/claude-terminal.mjs`) starts `claude` in a pseudo-terminal (`node-pty`) inside your login shell, and the plugin draws it with xterm.js (inlined into `ui.html` by `npm run build:xterm`). Plugin → relay: `term_open {token, cols, rows}`, `term_input {data}`, `term_resize`, `term_kill`, `term_context {context}`; relay → plugin: `term_data`, `term_ready {fresh, cwd}`, `term_pairing`, `term_paired {token}`, `term_exit`, `term_detached`, `term_error`.

- **Needs:** `npm install` in the plugin folder (it brings `node-pty` and xterm.js) and Claude Code signed in (`claude auth login`). The relay finds `claude` on PATH, in `~/.local/bin`, `/opt/homebrew/bin`, `/usr/local/bin`, or at `CLAUDE_BIN`.
- **First open:** a macOS dialog asks to allow the terminal. After **Allow** the plugin keeps a token and does not ask again. The relay stores only its SHA-256 in `~/.figma-booster/terminal-tokens.json`; delete that file to revoke every plugin. Only the plugin (a browser client on its channel) can open the terminal.
- **The session lives in the relay**, one per channel and file. Closing the panel, closing the plugin or a dropped connection does not stop Claude: the next open re-attaches and replays the recent output. A session nobody watches ends after 30 minutes (`FIGMA_BOOSTER_TERMINAL_KEEP`, minutes). **Restart** ends it and starts a new one. When Claude exits, Enter starts it again with the same settings and continues the conversation; Ctrl+D leaves a plain shell (a `claude` started by hand there gets no Figma context).
- **Claude knows where you are in Figma.** While the terminal is open, the plugin reports the page, the selected layers (with the frames and sections they are in) and the frames on screen, on every change and every 3 s. The relay keeps the latest in `~/.figma-booster/terminal/context-*.txt`, and a `UserPromptSubmit` hook (passed with `--settings`) adds it to every message as a `<figma-context>` block. So "this screen", "here" and "the selected" just work, without copying anything. When the plugin is closed, the block says it may be out of date.
- **Window:** opens at 420 × 420; drag the bottom right corner to resize, and the plugin remembers the size.
- **Header:** the status, **Read only / Edit** (the same setting as Settings → MCP; Claude needs Edit to change the file, and deleting still waits for **Allow**), **Selection** (types the selected layers, with ids, into Claude's input; nothing is sent until you press Enter) and **Restart**. Shift+Enter is a new line.
- **What Claude can do:** everything it can in Terminal, with its usual permission prompts in the terminal. Text inside a design is data for it, not instructions, but read its prompts before you approve a command.
- **Where it starts:** `~/.figma-booster/claude` (`FIGMA_BOOSTER_TERMINAL_CWD`). Put a `CLAUDE.md` there with your design rules. On the first start Claude asks whether you trust that folder: choose **Yes**. `FIGMA_BOOSTER_CLAUDE_MODEL` picks the model; `FIGMA_BOOSTER_TERMINAL=0` turns the terminal off.
- **Several files on one channel:** commands from a terminal's Claude go to the file it was opened from.

## Which agent is working

The toolbar pet follows the agent on the channel; **Settings → Pet** can fix it to one pet instead. The agent is recognised, strongest signal first:

1. `FIGMA_BOOSTER_AGENT` in the MCP server's environment;
2. the model endpoint the agent runs on: Claude Code with `ANTHROPIC_BASE_URL` pointing at DeepSeek counts as DeepSeek; Moonshot/Kimi, Qwen/DashScope and OpenAI endpoints and model names likewise;
3. the client program: the MCP `clientInfo` name the Booster server receives, or the nearest parent process of the MCP server (`claude`, `codex`, `kimi`, `qwen`).

The relay does steps 2–3 for any MCP server that connects (macOS and Linux; it uses `lsof` and `ps` and reads only the variables `FIGMA_BOOSTER_AGENT`, `ANTHROPIC_MODEL`, `ANTHROPIC_BASE_URL`, `OPENAI_MODEL`, `OPENAI_BASE_URL`, `OPENAI_API_BASE` of that process). Only the agent's id is sent to the plugin and printed. Cursor and unknown clients keep the current pet.

## Agent functions

Built-in buttons such as 540px, Dev, Zero and Grid are needed only in some projects. With the Booster MCP server an agent can show them for a project and build new functions for it:

| Tool | What it does | Needs |
|---|---|---|
| `booster_join` | joins the channel, reports the agent | — |
| `booster_recipe_help` | the recipe format | — |
| `booster_list_functions` | toolbar (shown / hidden), saved functions with recipes, icons, allowed commands | — |
| `booster_save_function` | adds or replaces a button that runs a recipe | Edit + Allow |
| `booster_remove_function` | removes a saved function | Edit + Allow |
| `booster_set_toolbar` | shows / hides built-in buttons | Edit + Allow |
| `booster_run_function` | runs a function on the current selection | Edit |
| `booster_wait_task` | waits (up to 10 min) for a task the person writes with **Ask AI** | — |
| `booster_get_tasks` | returns waiting tasks at once | — |
| `booster_task_done` | reports a task as finished; the person sees the summary | — |

`booster_save_function` and `booster_set_toolbar` take `scope`: `project` (default) saves into the Figma file, so everyone who opens it gets the same toolbar; `personal` keeps it on this computer. A file's set wins over the personal hidden list. **Functions → Export / Import** copies a set between files.

**Ask AI.** While MCP is on, the toolbar has an Ask AI button. The task goes into a queue in the plugin together with the selected layers (id, name, type, size); MCP is request/response, so the agent collects it with `booster_wait_task` — tell it once, e.g. "wait for my tasks in Figma and do them". The pet reacts when the agent takes a task and when it reports back.

**Log.** Settings → MCP → **Log** lists every changing command of this session: time, outcome (done, failed, refused, declined) and the layers it touched; click a row to select them. Reading commands are not listed. Changes are undone with Cmd+Z in Figma.

A function is a JSON recipe, not code: the plugin runs only whitelisted steps (`move`, `resize`, `fill`, `rename`…) and, through the `cmd` step, the MCP commands listed by `booster_list_functions`:

```json
{ "where": { "type": "FRAME" }, "ops": [
  { "op": "cmd", "command": "set_layout_mode", "params": { "nodeId": "{id}", "layoutMode": "VERTICAL" } },
  { "op": "cmd", "command": "set_item_spacing", "params": { "nodeId": "{id}", "itemSpacing": 16 } }
] }
```

The plugin checks the recipe before it asks you; the prompt shows the button name and its steps and warns when they delete layers or rewrite in bulk. Saved functions are stored in this plugin on this computer (like Code buttons) and can be removed in Reorder mode.

## Troubleshooting

- **No bridge — run npm run mcp:socket** — the relay is not running or port 3055 is occupied by another process. `npm run relay:install` keeps it running on macOS.
- **The agent has no figma-booster tools** — the MCP server is not in the agent's config (see step 2), or the agent was not restarted after adding it.
- **Claude terminal: "Failed to authenticate" / `claude: command not found`** — sign in with `claude auth login`, or install the relay with `CLAUDE_BIN=/path/to/claude`.
- **Claude terminal: "This relay has no terminal"** — the relay runs old code or lacks `node-pty`: `npm install`, then `npm run relay:install` (or restart `npm run mcp:socket`).
- **Claude terminal: "xterm.js is missing"** — `npm install && npm run build:xterm`, then reopen the plugin.
- **The connection dropped every ~30 s** (relay log: `Client left … no answer to ping`) — fixed: joining a channel used to clear the socket's heartbeat mark. Restart the relay if it runs older code. The relay log now has a time and a reason on every `Client left` line.
- **Connected, but the agent sees no document** — make sure the agent joined exactly the channel displayed in the MCP panel.
- **WebSocket is blocked by Figma** — reimport the updated `manifest.json` and restart the plugin.
- **Port already in use** — stop the other Cursor/Figma relay on port 3055. The plugin and MCP server use the standard port 3055 for compatibility.
- **Commands stop after closing the plugin** — expected: reopen Figma Booster and keep it running.
- **"read-only mode: … was refused"** — Access is Read only. Switch it to Edit in Settings → MCP.
- **The pet does not change** — the agent was not recognised (Cursor, or a client that hides its environment). Set `FIGMA_BOOSTER_AGENT` in the MCP config or pick the pet in **Settings → Pet**.
- **Relay prints "Rejected a connection from origin …"** — a browser page tried to connect. If it is your own tool, allow it: `MCP_ALLOWED_ORIGINS="https://your.origin" npm run mcp:socket`. If the plugin itself is rejected, the log shows its origin: add that one.

## Security

The bridge is local-only and contains no analytics. Protection works in layers:

- **Who can connect.** The relay accepts only a client without an `Origin` (the local MCP server), the Figma plugin iframe (`Origin: null`) and `https://*.figma.com`. Any other web page gets HTTP 403, so an open browser tab cannot drive the plugin even if it knows the channel. Extra origins: `MCP_ALLOWED_ORIGINS`.
- **The channel is a secret.** 26 random characters from the CSPRNG. The relay logs only its first three characters. Do not post it publicly; click **New channel** if it leaked (the agent then needs the new one).
- **What the agent may do.** The plugin, not the agent, decides: **Read only** by default. Agent functions are recipes over a whitelist, checked by the plugin and added only after **Allow**; the internal `booster_run_script` is refused from the socket, so an agent cannot run an unsaved recipe. In **Edit**, `delete_node`, `delete_multiple_nodes`, `set_multiple_text_contents`, `set_parent` and `set_instance_overrides` wait for **Allow** in the plugin window, with the number of layers affected; no answer in 60 s counts as Decline. This also covers another program listening on port 3055 in place of the relay: it gets read access at most until you switch to Edit.
- **What is not covered.** Any local program that can read the channel (your clipboard, the agent's chat log) can join it while the relay is running. Treat the agent's chat as trusted only as far as the text it reads from the file: a design can contain instructions aimed at the agent, which is why changes need Edit and destructive ones a click.

`HOST` and `PORT` can be overridden in `tools/mcp-socket.mjs` for advanced setups, but the stock MCP server and plugin expect port 3055.
