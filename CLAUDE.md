# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start in dev mode (hot-reload, opens Electron window)
npm run build    # Compile TypeScript + bundle with Vite → out/
npm run preview  # Preview production build locally
npm run lint     # ESLint on src/
```

## Architecture

This is an **Electron + React + TypeScript** desktop app built with `electron-vite`.

### Process model

Electron splits code across two isolated processes:

| Layer | Location | Role |
|---|---|---|
| Main process | `src/main/index.ts` | Window lifecycle, global shortcut (Ctrl+/), IPC host |
| Preload | `src/preload/index.ts` | Bridge — exposes a typed `window.api` to the renderer safely via `contextBridge` |
| Renderer | `src/renderer/src/` | React UI running in Chromium |

The main process and renderer cannot communicate directly. All cross-process calls go through the preload bridge (`window.api`), with corresponding `ipcMain` handlers in the main process.

### Key behaviours

- **Ctrl+/** toggles the popup window show/hide (registered via `globalShortcut` in main).
- The window is frameless, transparent, always-on-top, and positioned bottom-right.
- The macOS dock icon is hidden (`app.dock?.hide()`) — Clippy is a background utility.
- Dragging is handled by `-webkit-app-region: drag` on the character area (`.drag-handle` in CSS).

### Adding new IPC calls

1. Add a handler in `src/main/index.ts`: `ipcMain.on('my-event', handler)`
2. Expose it in `src/preload/index.ts` via `contextBridge.exposeInMainWorld`
3. Add the type to `src/renderer/src/env.d.ts` (`Window.api`)
4. Call it from any React component via `window.api.myMethod()`

### Adding new hardcoded responses

Edit `src/renderer/src/utils/responses.ts` — add a new rule to the `rules` array with a `match` predicate and a `reply` string. Responses are matched top-to-bottom; the first match wins.

### Connecting to the backend

The companion backend lives in a separate repo at `../clippy-backend` (Spring Boot, Java).

Replace `getResponse()` in `src/renderer/src/utils/responses.ts` with:

```typescript
export async function getResponse(input: string): Promise<string> {
  const res = await fetch('http://localhost:8080/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: input })
  })
  if (!res.ok) throw new Error('Backend error')
  const data = await res.json()
  return data.reply
}
```

`getResponse` will also need to become `async` — update the call site in `App.tsx` accordingly (the `handleSubmit` already uses a timeout pattern; replace that with an `await` on `getResponse`).

**API contract:**
- `POST http://localhost:8080/api/chat`
- Request body: `{ "message": "<user text>" }`
- Response body: `{ "reply": "<assistant response>" }`
