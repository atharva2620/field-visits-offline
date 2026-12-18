# Field Visits — works without signal

Take-home for **ID8NXT · Mobile Application Developer**.

A field agent logs shop visits all day. Half the time there is no signal. This app saves every visit on the phone first, shows whether it has synced, and retries when the network returns.

**Stack:** Expo (React Native) + TypeScript  
**Repo:** https://github.com/atharva2620/field-visits-offline  
**Live demo (no install):** https://field-visits-offline-atharva2620s-projects.vercel.app/  
**Mirror:** https://atharva2620.github.io/field-visits-offline/

On wide web viewports the UI stays a **portrait mobile column** (max ~430px, full height, bottom bar pinned) — not a fake device mockup.

Visual language follows **[ID8DEVHUB](https://www.id8devhub.com/)**: deep black canvas, crimson accent (`#D91D3F`), white type, muted gray copy, Manrope, soft red atmosphere.

Thinking / wait states use **[oxyn](https://oxyn.space/)** canvas loaders on web (`ArcRings`, `BarRing`, `WaveBars`) for load, sync, save, and idle — with a lightweight native fallback on device.

---

## Run (one command after install)

```bash
npm install
npm start
```

Then press `a` for Android emulator, `i` for iOS simulator, `w` for web, or scan the QR code with Expo Go.

Useful scripts:

```bash
npm test          # sync/retry + selector tests
npm run web       # browser preview
npm run build:web # static web export → dist/
npm run typecheck
```

No store account needed. Emulator / simulator / Expo Go / web all work.

Recruiters can skip install and open the **live demo** link above. Every push to `main` rebuilds that site via GitHub Actions.

---

## Screen recording

Short walkthrough of logging a visit, forcing offline, and watching sync/retry:

**[Download / play demo.webm](docs/demo.webm)**

Still frames from the same flow:

| Empty | Offline backlog | After retry |
| --- | --- | --- |
| ![Empty today](docs/frames/01-today-empty.png) | ![Forced offline](docs/frames/05-offline-pending.png) | ![Synced](docs/frames/06-after-retry.png) |

Full frame set: [`docs/frames/`](docs/frames/). Regenerate with Expo web running, then `node scripts/record-demo.mjs`.

---

## What it does

| Screen | Behaviour |
| --- | --- |
| **Today’s visits** | Lists today’s visits with sync badge, loading / empty / error states, network banner |
| **Log a visit** | Shop name, outcome, note, optional shop-front photo (camera or library) |

Core guarantees:

1. **Local-first** — visits are written to `AsyncStorage` before any network call, and survive app restarts.
2. **Visible sync state** — each visit is `pending` → `syncing` → `synced` or `failed`.
3. **Retry** — failed/pending visits sync when connectivity returns, on a timer, or via **Retry sync now**.
4. **Demo controls** — **Simulate no signal** forces the fake endpoint offline so reviewers can watch retry without airplane mode.

---

## Architecture

```
src/
  screens/          TodayVisitsScreen, LogVisitScreen
  components/       VisitCard, SyncBadge, EmptyState, MotionLoader
  oxyn/             ArcRings, BarRing, WaveBars from oxyn.space (web)
  context/          VisitsProvider (load, save, NetInfo, sync loop)
  storage/          AsyncStorage persistence + day selectors
  sync/             fakeApi stub + pure syncEngine (unit-tested)
  types/            Visit model
```

| Wait | oxyn motion (web) |
| --- | --- |
| Boot / load visits | `ArcRings` · load |
| Sync / retry | `BarRing` · ping |
| Save visit | `WaveBars` · write |
| Empty today | `WaveBars` · idle |

Sync flow:

```mermaid
flowchart LR
  Form[LogVisit form] --> Local[AsyncStorage]
  Local --> UI[Today list + sync badge]
  Local --> Queue[syncPendingVisits]
  Queue --> Stub[fake endpoint]
  Stub -->|ok| Synced[synced]
  Stub -->|fail| Failed[failed]
  Failed -->|online again / retry| Queue
```

The fake endpoint (`src/sync/fakeApi.ts`) is intentionally flaky (~35% failure) unless you set failure rate to `0`. That makes retry visible without a real backend.

---

## How I checked my work

- `npm test` — 8 tests covering sync success/failure/retry, forced offline, and “today” filtering with photo paths
- Manual path: save visit → kill app → reopen → visit still there
- Toggle **Simulate no signal** → visit stays `pending`/`failed` → turn off → sync recovers
- Loading, empty, and error UI paths exercised

---

## One thing I’d change next

I’d replace the in-memory fake endpoint with a real queue that stores **opaque sync payloads** (including photo bytes uploaded separately), with exponential backoff, idempotency keys, and a background task (`expo-task-manager` / WorkManager) so sync continues when the app is backgrounded. The current timer + NetInfo retry is enough to prove the product behaviour, but field apps need OS-backed background delivery.

---

## What I’d do next (if this shipped)

1. Background sync + photo upload pipeline with size limits and compression
2. Conflict policy if the same visit is edited on two devices
3. Day filters / search for agents who visit 40+ shops
4. E2E Detox/Maestro flow for offline → online recovery
5. Crash/analytics breadcrumbs around sync failures

---

## License

MIT
