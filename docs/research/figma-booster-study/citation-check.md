CITATION_CHECK of docs/research/figma-booster-study/claims.md. No INJECTION lines. All other claim rows are SUPPORTED. Every file:line is relative to the repository root.

| row (short quote) | verdict | evidence path:line | fix |
|---|---|---|---|
| [QUAL] "около 77 case/onmessage-совпадений (верхняя граница) и 77 module-level let/var" | WRONG | src/code.ts has 14 module-level `let` (681, 1487-1489, 1549-1550, 2592, 2605-2606, 3906, 3912-3914) and no module-level `var`. The onmessage switch (4128-4477) has 59 `case` entries. The 75 `^case` lines in code.ts also include 12 applyScriptOp ops (1444-1455) and 4 reposition cases (1499-1502). | Replace with "14 module-level let; 59 case in onmessage switch". Drop "77" in both places. |
| [RISK] R7: Figma-токен "на каждом запуске передаётся в UI через postMessage" | OVERSTATED | At plugin launch the UI only gets `{type:"figma-token", has:boolean}` (src/code.ts:4267). The token itself goes into `start-comments` (2584, on Find) and `start-clean` (2599, on Clean). | Reword to "передаётся в UI при каждом запуске Find/Clean (code.ts:2584, 2599)". |
| [ARCH] mcp-commands.ts MIT-апстрим, cite "src/mcp-commands.ts:1" | WRONG_LINE | Line 1 is `// @ts-nocheck`. The upstream/MIT attribution and the "analytics ... excluded" note are at src/mcp-commands.ts:2-5. | Cite :2-5. |
| [ARCH] switch "src/mcp-commands.ts:53-198" (also in the QUAL row on executeMcpCommand, "~145 строк") | WRONG_LINE (minor) | The function ends at line 194 (case entries 55-189, default 191-192). Line 198 is the start of getDocumentInfo. The span is 142 lines. The count of 43 cases is correct (recounted one by one). | Use 53-194 and "~142 строки". |
| [QUAL] "одноимённые хелперы: findTextNodes, rgbToHex и rgbaToHex, hexToRgb" | OVERSTATED | Only findTextNodes is same-named (code.ts:300 and mcp-commands.ts:2231). code.ts has rgbToHex (1750) and hexToRgb (1422). mcp-commands.ts has only rgbaToHex (237) and no rgbToHex or hexToRgb. | Say "findTextNodes одноимённый; rgbToHex (code.ts) и rgbaToHex (mcp-commands) — аналогичные по назначению". Drop hexToRgb. |
| [RISK] R6b: "присвоение characters убирает диапазоны стилей" | OVERSTATED | The code only flattens fontName: the first character's font is set over the whole range (src/code.ts:4458-4461), then `characters` is assigned (4465). The loss of other style ranges is Figma behaviour, not shown in the code. | Limit to "шрифт первого символа ставится на весь текст"; mark the rest as Figma-behaviour assumption. |
| [RISK] R8: "документация занижает, куда уходят данные" | OVERSTATED | docs/MCP.md:19 says "no design data is sent to a third-party server **by the bridge**". That is literally true: the relay at tools/mcp-socket.mjs only forwards locally. The claim is an interpretation of what the doc leaves out (the agent's cloud model). Code facts at src/mcp-commands.ts:1486-1495 are correct. | Reword to "документация не упоминает, что агент/LLM получает данные дизайна". |
| [RISK] R5: "версия сохраняется" | OVERSTATED (minor) | `saveVersionHistoryAsync` sits in try/catch with an empty body and a comment "not available in every file … not a reason to stop" (src/code.ts:3610-3616). Saving is best-effort. | "версия сохраняется, если файл это поддерживает". The rest of R5 (no confirmation step, a whole-page run with no selection, the comment at 3071-3074 promising confirmation) is correct. |

Notes on rows I left as SUPPORTED:
- **`any` count:** the QUAL row says 126 matches in code.ts. My regex (`: any`, `as any`, `<any>`, `any[]`, `ts-ignore`) gives 127. The row's own label "grep count" covers this; the figure is ±1, not an error. mcp-commands.ts has `any` only on line 53 (6 raw hits, 4 of them in comments), consistent with "2".
- **Empty catch:** the figures 33 in code.ts and 2 in ui.html are correct for truly empty `{}` bodies (single-line and multiline grep agree, 0 in mcp-commands.ts and tools). The count excludes comment-only catches, for example code.ts:3614-3616, 3648, 3665 and ui.html:3763. Swallowed errors are therefore more numerous than the row implies; consider adding "не считая catch с одним комментарием".
- **Other recounts, all match:**
  - 13 `<template` (ui.html:303-2421), with ids matching 3+4+3+1+1+1;
  - 36 innerHTML;
  - 43 cases in executeMcpCommand;
  - file sizes 4477 / 4252 / 4012 / 259 / 25 lines;
  - getNodeByIdAsync 10 + 47, no sync `getNodeById(`;
  - loadFontAsync 9 + 14;
  - no eval, `new Function`, importScripts or string timers in src, ui.html, tools or nspell.bundle.js;
  - no `fetch(` in src;
  - function spans: auditNode 1972-2270, wrapToNewSelection 143-300, stylesFix 3801-3916, runAudit 2641-2752, requestAuditComments 2503-2594, setMultipleTextContents 2309-2586, scanTextNodes 1898-2134, createConnections 3983-4183, deleteMultipleNodes 2970-3171.
- **UI/DOCS rows:**
  - DEFAULT_HIDDEN has 8 ids vs 5 in docs/CLAUDE.md:113-114 and README.md:21. The README does say Radius is hidden at README.md:95, which the DOCS row doesn't mention.
  - docs/MCP.md:3 says 40 tools vs 43 cases.
  - docs/CLAUDE.md:164 says 14 templates vs 13 in ui.html.
  - The "first six" wording (docs/CLAUDE.md:159) matches code.
  - README has no Styles section.
  - The `[booster:` OR `[DA-` regex is at ui.html:3678, against the single marker promised at README.md:90-92, docs/AUDIT.md:214 and ui.html:2613.
  - The MCP relay claims, R1/R2/R10 and the figmaToken-in-MCP refutation all match the code.

Counts:
- Rows in table: 103. Checked against the code: 93.
- Not opened: 6 rows tagged "assumption" (the `[RISK]` ones on npx supply chain, clientStorage id collision, allowedDomains for publishing, Private Network Access, comment-delete authorship, documentAccess policy) and 4 inference or coverage-only rows (the "id is a placeholder" inference, "bodies not read line by line", floating promises, cause of 40 vs 43).
- SUPPORTED: 85.
- Not supported: 8 (WRONG 1, OVERSTATED 4, WRONG_LINE 2, UNSUPPORTED 0; the 8th is the 53-198 span, which I counted once although two rows cite it).
- Every RISK row not tagged "assumption" and every DOCS row was checked (the second DOCS row, on the cause of 40 vs 43, is a low inference and was not).

Severity remarks:
- **No P1 found.** Everything is local-only, opt-in (MCP, token) or user-initiated, and no arbitrary code execution was found.
- **R2 (port capture) looks understated at P3.** The plugin hands the channel, fileKey and fileName to whatever process listens on :3055 (ui.html:3253-3257) and runs any command it sends (3277-3280). The relay is started by hand, and the plugin retries every 5 s (3289). A local process that binds 3055 first needs no channel secret, a lower barrier than R1 (P2), which requires knowing the channel. Suggest P2, or at least say that R2 has the same impact as R1 without the secret.
- **R1a (weak, long-lived channel) looks inflated at P2.** Its own predictability argument is refuted in the "Math.random" refuted row (practical attack not shown), and the remaining points are hygiene (stored, shown, printed to stdout, no rotation). It is labelled "medium (inference)". Suggest P3, or merge it into R1.
- **R3 (prompt injection via MCP)** at P2 is defensible, but it is a design property of MCP (opt-in, no read-only mode), not a defect in this code. Keep it P2 only if the intent is "no guardrails"; otherwise P3.
- **R4 (Clean also deletes `[DA-…]` comments, irreversible, contradicts the docs)** at P3 is on the low side, since it is irreversible data loss on third-party comments. It is mitigated by the count-first two-press flow (src/code.ts:4217-4228) and by the per-thread skip when replies exist. P2/P3 borderline, leave P3 but state "irreversible" in the title.
- **R5, R6, R6b, R7, R8, R9 and R10** at P3 are fine. R10 is an inherited upstream fall-through, and its impact is limited to a missing-params call.

DISPUTE: none