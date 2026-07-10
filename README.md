<div align="center">

# ✦ AfterGlow

### Every guest. One film.

The event memory film app. Guests scan a QR code and share their photos live during your event.
When the night ends, AfterGlow turns them into a cinematic recap film: graded, animated, scored,
and premiered with a credits roll of everyone who contributed.

Built for the Higgsfield Supercomputer Apps contest.

</div>

---

## How it works

1. **Scan.** The host creates an event and puts the QR code on every table. Guests join in one tap: no app, no sign up.
2. **Share.** Photos from every phone flow into one live memory wall, in real time, over server-sent events.
3. **Premiere.** The AI pipeline curates the best moments, grades each frame to the chosen vibe, adds motion to stills, dreams up establishing shots, scores an original soundtrack, and premieres the film with scrolling credits.

## Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | React 18 + Vite + React Router | Fast, componentized, zero-config |
| Design | Hand-built glassmorphism system in `client/src/styles/global.css` | Apple-grade: backdrop blur, aurora backdrop, blur-in motion, spring easing |
| Realtime | Server-Sent Events | The live wall and render progress with no polling and no websocket ceremony |
| Backend | Node + Express | Small, readable, deployable anywhere |
| Storage | File-backed store (`server/src/store.js`) | Zero native deps; repository interface swaps cleanly for Postgres/SQLite |
| AI | Higgsfield adapter (`server/src/services/higgsfield.js`) | Grade, motion, dream shots, soundtrack. Mock mode without a key |
| Audio | WebAudio original ambient score | Zero licensing risk; replaced by a Higgsfield track when present |

## The premium layer

- **Party Mode** (`/party/:code`): fullscreen live view for the venue's projector; new photos land huge with the guest's name
- **Guest hearts**: guests love moments on the wall; the most-loved photo closes the film
- **Mid-event teaser** (`/t/:code`): a 15-second taste of the film, shareable on WhatsApp while the night is still going
- **Downloads**: instant in-browser film recording, plus server-side 1080p MP4 in 16:9 and 9:16 (ffmpeg)
- **AI voiceover** hook in the pipeline, **content moderation** gate on uploads, and a **plans/billing** scaffold (Stripe + Paystack ready)
- **8K visual layer**: WebGL shader aurora that leans toward the cursor, per-event ambient theming extracted from the guests' own photos, scroll-driven reveals, letterboxed premiere with light-leak transitions, living grain, an audio-reactive rim, magnetic CTAs, cursor glow, original UI sounds, and PWA install polish
- **Hero film slot**: drop a Higgsfield-generated loop at `client/public/hero.mp4` and the landing plays it behind glass automatically

## Quick start

```bash
npm install
npm run dev
```

- Client: http://localhost:5173
- API: http://localhost:4000

Try the full loop in one minute: **Create an event → Simulate guests → Create the film → Premiere.**
Or feel the product instantly at `/sample`.

## Environment

Copy `.env.example` to `.env`. Everything works with no keys (mock mode).
Set `HIGGSFIELD_API_KEY` to activate the real AI stages in
`server/src/services/higgsfield.js` (endpoint paths are marked for confirmation
against the current Higgsfield API reference).

## Project structure

```
afterglow/
├── client/                  # React app
│   └── src/
│       ├── components/      # AuroraBackground, Nav, MemoryWall, QrCard, VibePicker,
│       │                    # DropZone, RenderSequence, PremierePlayer, Reveal, Field
│       ├── pages/           # Landing, CreateEvent, HostDashboard, GuestUpload,
│       │                    # RenderStatus, Premiere, SamplePremiere
│       ├── hooks/           # useToast, useEventStream
│       ├── lib/             # api, vibes, demoPhoto, compressImage, score
│       └── styles/          # global.css — the design system
├── server/                  # Express API
│   └── src/
│       ├── routes/          # events, media
│       ├── services/        # pipeline, curation, higgsfield
│       ├── realtime.js      # SSE hub
│       └── store.js         # data layer
└── docs/                    # architecture, Higgsfield build spec, submission checklist
```

## API

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/events` | Create event → returns public event + private `hostToken` |
| GET | `/api/events/:code` | Event info + memory wall |
| GET | `/api/events/:code/stream` | SSE: `media`, `progress`, `status` |
| POST | `/api/events/:code/media` | Guest photo upload (multipart) |
| POST | `/api/events/:code/render` | Host-only: start the film pipeline |
| GET | `/api/events/:code/film` | The finished film manifest |
| GET | `/api/gallery` | Recent premiered films |

## Production

```bash
npm run build        # builds client to client/dist
npm run start        # Express serves API + built client on one port
```

## Deploying for the contest

See `docs/HIGGSFIELD_BUILD_SPEC.md` for the full Supercomputer build prompt and
`docs/SUBMISSION_CHECKLIST.md` for the winning submission playbook. Deadline: **July 22**.

## License

MIT
