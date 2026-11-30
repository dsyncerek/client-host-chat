[![CI](https://github.com/dsyncerek/client-host-chat/actions/workflows/ci.yml/badge.svg)](https://github.com/dsyncerek/client-host-chat/actions/workflows/ci.yml)

> **Created in 2019, updated in 2026 with AI.** The original project was modernized with the help of an AI coding assistant: dependencies and tooling were upgraded, the code was refactored and several bugs were fixed.

# Client-Host Chat

A real-time chat between website visitors (clients) and a support person (host). A client enters their name and starts a conversation; the host sees every conversation side by side and can reply to any of them. Messages appear instantly on both sides.

**Demo:** [client view](https://client-host-chat.dsyncerek.dev/client) · [host view](https://client-host-chat.dsyncerek.dev/host). Open them in two browser windows to see the real-time sync.

## Features

- **Client view** (`/client`): start a chat with your name, send messages, start a new chat. The conversation is remembered in the browser, so it survives page reloads.
- **Host view** (`/host`): every conversation in a responsive grid, most recently active first, with a reply box for each.
- Real-time updates via Firestore listeners, ordered by server time.
- Light and dark theme (follows the system setting, can be toggled and is remembered).
- Mobile-friendly layout, loading, empty and error states.

The host view is intentionally public. This is a demo without authentication.

## Tech stack

| Area    | Technology                                                                           |
| ------- | ------------------------------------------------------------------------------------ |
| UI      | React 19, React Router 8, Bootstrap 5.3                                              |
| Data    | Cloud Firestore (Firebase JS SDK, modular API) with security rules                   |
| Build   | Vite 8, TypeScript 6                                                                 |
| Quality | ESLint 10 (flat config, type-aware typescript-eslint), Prettier, husky + lint-staged |
| Tests   | Vitest, Testing Library, jsdom, V8 coverage                                          |
| Hosting | Cloudflare Workers (static assets with SPA fallback)                                 |
| CI      | GitHub Actions                                                                       |

## Architecture

The app is a static single-page application. There is no custom backend: the browser talks directly to Firestore, and the Firestore security rules validate every write.

```mermaid
flowchart LR
    subgraph Browser
        Client["/client page"]
        Host["/host page"]
        Hooks["chat/hooks.ts<br/>useChat · useChats · useMessages"]
        Api["chat/api.ts<br/>createChat · sendMessage · subscribe*"]
        Client --> Hooks
        Host --> Hooks
        Client --> Api
        Host --> Api
        Hooks --> Api
    end
    Api <-->|"WebChannel (real-time listeners, writes)"| Firestore[(Cloud Firestore<br/>+ security rules)]
    CF[Cloudflare Workers<br/>static assets] -->|"HTML, JS, CSS"| Browser
```

- **`src/chat/api.ts`** is the only module that touches Firestore. It exposes plain async writes and `subscribe*` factories (`(onNext, onError) => unsubscribe`), and it maps snapshots to plain `Chat` / `Message` objects.
- **`src/chat/hooks.ts`** turns a subscription into React state (`loading` → `success` / `error`) with `useSubscription`, which resubscribes when the source changes and unsubscribes on unmount.
- **Components** only receive plain data and callbacks, so they are tested without Firebase.

## Data model

```mermaid
erDiagram
    CHAT ||--o{ MESSAGE : "messages subcollection"
    CHAT {
        string id "document id"
        string name "1-50 chars"
        timestamp createdAt "server time"
        timestamp lastMessageAt "server time"
    }
    MESSAGE {
        string id "document id"
        string content "1-1000 chars"
        string owner "client | host"
        timestamp createdAt "server time"
    }
```

Collections: `chats/{chatId}` and `chats/{chatId}/messages/{messageId}`.

## Key mechanisms

- **Ordering by server time.** Messages use `serverTimestamp()` and are queried with `orderBy('createdAt')`, so a client's wrong clock can't reorder the conversation. Snapshots are read with `serverTimestamps: 'estimate'`, which places your own pending message correctly before the server confirms it.
- **Atomic send.** A message and the chat's `lastMessageAt` are written in one batch, which keeps the host list sorted by latest activity.
- **Security rules** (`firestore.rules`) allow only the expected fields, check the length limits and the `owner` value, require `createdAt == request.time`, and allow nothing beyond creating chats and messages and bumping `lastMessageAt`.
- **Client session.** The current chat id is stored in `localStorage`. If that chat was deleted, the client sees a notice and can start a new one. Storage access is wrapped so the app also works when storage is unavailable.
- **Forms.** Input is trimmed, whitespace-only values are rejected, the submit button is disabled while a request is pending (no duplicate chats), and a failed write keeps the text and shows the error.

## Error handling

- Missing environment variables raise a descriptive error (`Missing environment variables: …`), which is shown in the UI instead of a blank page.
- Listener errors (e.g. permission denied) and errors thrown while subscribing are shown as alerts instead of an endless spinner.
- Write errors are shown under the form that caused them.

## Getting started

Requirements: Node.js 26 (see `.nvmrc`) and a Firebase project with Cloud Firestore enabled.

```bash
git clone https://github.com/dsyncerek/client-host-chat.git
cd client-host-chat
nvm use
npm install
cp .env.example .env.local   # fill in your Firebase web app config
npm run dev            # http://localhost:5173
```

To deploy the security rules to your Firebase project:

```bash
npx firebase-tools login
npx firebase-tools deploy --only firestore:rules --project <your-project-id>
```

### Environment variables

All variables are read at build time by Vite. They come from the Firebase console (Project settings → Your apps → Web app). These values identify the project and are not secrets (they end up in the public bundle anyway); access is controlled by the security rules. The demo project's values are committed in `.env.production`, so production builds need no extra setup. To use your own Firebase project, put its values in `.env.local`, which takes precedence and is git-ignored.

| Variable                    | Description                       |
| --------------------------- | --------------------------------- |
| `VITE_FIREBASE_API_KEY`     | Web API key                       |
| `VITE_FIREBASE_AUTH_DOMAIN` | e.g. `my-project.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID`  | Firebase project id               |
| `VITE_FIREBASE_APP_ID`      | Web app id                        |

## Scripts

| Script               | Description                                        |
| -------------------- | -------------------------------------------------- |
| `npm run dev`        | Start the dev server on port 5173                  |
| `npm run build`      | Type-check and build to `dist/`                    |
| `npm run preview`    | Serve the production build on port 4173            |
| `npm run deploy`     | Build and deploy to Cloudflare with Wrangler       |
| `npm test`           | Run the tests once                                 |
| `npm run test:watch` | Run the tests in watch mode                        |
| `npm run test:cov`   | Run the tests with a coverage report (`coverage/`) |
| `npm run typecheck`  | TypeScript check                                   |
| `npm run lint`       | ESLint                                             |
| `npm run format`     | Format with Prettier (`format:check` to verify)    |

A pre-commit hook (husky + lint-staged) formats and lints staged files. CI runs format check, lint, typecheck, tests with coverage and build on every push and pull request.

## Project structure

```
├── firestore.rules        # Firestore security rules (+ firebase.json, .firebaserc)
├── wrangler.jsonc         # Cloudflare Workers static assets config
├── index.html
├── public/                # favicon
└── src/
    ├── main.tsx           # entry point (router, styles)
    ├── App.tsx            # routes
    ├── config.ts          # env validation
    ├── firebase.ts        # lazy Firestore initialization
    ├── format.ts          # date / error formatting
    ├── storage.ts         # safe localStorage + useStoredState
    ├── theme.ts           # light/dark theme hook
    ├── chat/
    │   ├── api.ts         # Firestore reads, writes and mapping
    │   ├── hooks.ts       # subscription hooks
    │   └── types.ts       # Chat, Message, limits
    ├── components/        # Layout, ChatPanel, MessageList, TextForm, Loader, ErrorAlert
    ├── pages/             # ClientPage, HostPage
    └── test/              # setup, fixtures, render helpers
```

## Testing

Tests live next to the code (`*.test.ts(x)`) and run on Vitest with jsdom:

- **Unit tests:** env parsing, formatting, storage, Firestore mapping and queries (with the Firebase SDK mocked), and the `useSubscription` lifecycle.
- **Component tests:** `TextForm` (trimming, no whitespace-only or duplicate submits, error display) and `MessageList`.
- **Integration tests:** the whole app rendered with the real router and the `chat/api` module mocked per test. They cover starting, resuming and leaving a chat, the host replying, loading, empty and error states, and the theme toggle.

```bash
npm run test:cov
```

## Deployment (Cloudflare Workers)

The production build is served by Cloudflare Workers as [static assets](https://developers.cloudflare.com/workers/static-assets/) (`wrangler.jsonc`). `not_found_handling: "single-page-application"` serves `index.html` for client-side routes such as `/host`. The app is served on the custom domain `client-host-chat.dsyncerek.dev`, configured in `routes`.

- **Automatic:** the GitHub repository is connected with Workers Builds. Every push to `master` runs `npm run build` and `npx wrangler deploy`; the Firebase config comes from `.env.production`.
- **Manual:** `npx wrangler login`, then `npm run deploy`.

## [License](LICENSE)
