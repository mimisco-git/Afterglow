# AfterGlow architecture

## The one-minute picture

```
Guest phone ──POST /media──▶ Express ──broadcast──▶ SSE ──▶ Host wall (live)
                               │
Host ──POST /render──▶ pipeline.js (background job)
                               │
        gather → curate → grade → motion → dream → score → assemble
                               │
                        film manifest ──▶ /f/:code premiere page
```

## Decisions and why

**SSE over websockets.** The data flow is strictly server → clients (uploads
appearing, pipeline progress). SSE gives that with plain HTTP, automatic
reconnects, and ~40 lines of hub code.

**File-backed store behind a repository interface.** `store.js` exposes
`events.create/byCode/update` and `media.add/forEvent`. Nothing else in the
codebase knows how data is persisted, so promoting to Postgres is a one-file
change. Zero native dependencies means `npm install` never fails on anyone's
machine, which matters for judges cloning the repo.

**Manifest-first film output.** The pipeline's product is a JSON film manifest
(ordered slides, motion clips, soundtrack, credits). The client premiere player
renders it live with crossfades and Ken Burns motion. On the Higgsfield
deployment the same manifest drives a server-side 1080p MP4 export; locally it
keeps the repo fully runnable with no ffmpeg requirement.

**Mock-safe AI adapter.** Every Higgsfield call is wrapped; without an API key
each stage throws `MockMode` and the pipeline falls back to the original asset.
The demo never breaks, and wiring the real endpoints is confined to one file.

**Host trust model.** Creating an event returns a private `hostToken`, stored
in the host's localStorage. Only requests carrying it can start the render.
Guests need nothing: the event code in the QR URL is their invitation.

**Client-side image compression.** Guests are on event wifi. Photos are resized
to ≤1800px JPEG in the browser before upload.

## The design system

One CSS file (`client/src/styles/global.css`), tokens first: near-black stage,
three drifting aurora blobs, film grain, glass at two strengths, SF-stack
typography with tight tracking, blur-in reveals, spring-curve buttons. The
signature element is the memory wall filling live, which pays off in the
premiere: the same photos everyone watched arrive together become the film.
