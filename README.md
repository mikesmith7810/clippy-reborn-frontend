> **Note:** This project was built as a test of vibe coding using Claude Code — the whole thing was written with AI assistance, with minimal manual code changes.

# Clippy Reborn — Frontend

A desktop popup AI assistant built with Electron, React, and TypeScript. Inspired by the classic Clippy, reimagined as a modern always-on-top chat widget.

## Features

- Frameless, transparent popup window pinned to the bottom-right of your screen
- Toggle show/hide with **Ctrl+/**
- Connects to the [clippy-reborn-backend](https://github.com/mikesmith7810/clippy-reborn-backend) Spring Boot API
- No dock icon — runs quietly in the background

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- The companion backend running at `http://localhost:8080` (optional — falls back to hardcoded responses)

## Getting Started

```bash
npm install
npm run dev
```

## Commands

| Command | Description |
|---|---|
| `npm run dev` | Start in dev mode with hot-reload |
| `npm run build` | Compile TypeScript and bundle with Vite |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint on `src/` |

## Architecture

| Layer | Location | Role |
|---|---|---|
| Main process | `src/main/index.ts` | Window lifecycle, global shortcut, IPC host |
| Preload | `src/preload/index.ts` | Exposes typed `window.api` to the renderer via `contextBridge` |
| Renderer | `src/renderer/src/` | React UI running in Chromium |

## Backend API

The app expects a companion backend at `http://localhost:8080`.

**POST** `/api/chat`

Request:
```json
{ "message": "your message here" }
```

Response:
```json
{ "reply": "assistant response" }
```
