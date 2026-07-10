# AfterGlow — Higgsfield Supercomputer Master Build Spec

Paste the prompt below into Higgsfield Supercomputer (Apps) or Claude with the Higgsfield MCP. It contains everything needed to generate the real, deployed, full-stack version. The included prototype (afterglow.html) is your visual reference: match its design exactly.

---

## THE MASTER PROMPT (paste this)

Build a full-stack web app called **AfterGlow**: the event memory film app. Tagline: "Every guest. One film."

### What it does
An event host creates an event and gets a QR code. Guests scan it and upload their phone photos into a shared live "memory wall" during the event. When the host presses "Create the film", the backend uses Higgsfield's AI models to automatically produce a cinematic 60-90 second recap film: the best photos are selected, color-graded to a chosen vibe, animated with image-to-video motion, stitched with AI-generated establishing/transition shots and an original soundtrack, and premiered on a shareable page with a scrolling credits roll of every contributor's name.

### Design system (non-negotiable)
Apple-grade, cinematic, glassmorphism:
- Background: near-black `#07070d` with three huge, slow-drifting blurred aurora blobs (burnt amber, deep violet, deep rose) plus a subtle film-grain overlay.
- Glass panels: `rgba(255,255,255,0.055)` fill, `backdrop-filter: blur(26px) saturate(180%)`, 1px `rgba(255,255,255,0.11)` border, inner top highlight, large soft shadows, 28px radius.
- Typography: system SF stack (-apple-system, BlinkMacSystemFont, "SF Pro Display"). Display headlines at clamp(46px, 8.4vw, 96px), weight 700, letter-spacing -0.045em. Hero line "Every guest. / One film." with a white → warm-peach → rose → lavender gradient on the second line. Body 17px at 62% white opacity. Uppercase micro-eyebrows at 12px with 0.22em tracking.
- Motion: everything reveals with a blur-in (opacity 0, translateY 22px, blur 12px → clear) with 110ms stagger. Buttons use a spring curve `cubic-bezier(.34,1.4,.44,1)`, lift on hover, scale 0.965 on press. Wall tiles pop in with scale 0.6 + blur → 1. Respect prefers-reduced-motion.
- Primary button: warm gradient `#ffd9a8 → #ffb46b → #ff8f6b`, dark text, glowing shadow. Secondary: frosted glass pill.

### Pages and flows
1. **Landing** (`/`): hero with headline, sub copy, two CTAs (Create your event / Watch a sample premiere), a live-filling demo memory wall inside a glass card, a 3-step "Scan → Share → Premiere" row, a 4-vibe showcase (Cinematic, Golden Hour, Neon Nights, Vintage Film, each with a gradient swatch), and a public gallery of finished sample films so judges can experience the product in 10 seconds.
2. **Create event** (`/create`): glass form: event name, date, host name, film vibe picker (2x2 grid of selectable glass cards). Creates event, generates a 6-character code, redirects to host dashboard. Host auth via magic link email or a private host token in the URL.
3. **Host dashboard** (`/h/:hostToken`): sticky glass QR card (QR encodes the guest URL) with copyable link and a printable version; stats row (Memories, Contributors, Wall status with pulsing LIVE dot); the live memory wall grid that updates in real time (WebSocket or polling every 3s) with each tile showing the uploader's name in a small frosted chip; "Create the film" button (enabled at 4+ photos).
4. **Guest upload** (`/e/:code`): mobile-first glass card. Name field ("So the credits know you"), a dashed drop zone / tap-to-upload for photos (multiple, image/*, client-side compression to ~2000px before upload), instant thumbnails of what they've shared. No account required.
5. **Render screen**: a spinning conic-gradient orb, a progress bar, and poetic status lines that blur-swap: "Gathering every memory… Choosing the moments that matter… Grading each frame to your vibe… Adding motion to still photographs… Dreaming the establishing shots… Scoring the soundtrack… Rolling the credits…". Driven by real pipeline status from the backend job.
6. **Premiere** (`/f/:code`): a 16:9 glass "theater" with a title card ("AfterGlow presents / [Event Name] / [date] · filmed by everyone"), the finished film playing, a thin gradient progress bar, then a scrolling credits roll of every contributor. Below: film title, stats (X memories · Y contributors · [vibe] grade), Share button (copies public link), Replay, and a download option. This page is public and beautiful; it is the viral loop.

### Database schema
- `events`: id, code (unique 6-char), name, date, host_name, host_token, vibe, status (live | rendering | premiered), film_url, created_at
- `media`: id, event_id, contributor_name, original_url, enhanced_url, motion_clip_url, quality_score, selected (bool), created_at
- `render_jobs`: id, event_id, stage, progress, error, created_at, finished_at

### The AI film pipeline (backend job, uses Higgsfield models end to end)
1. **Curate**: score all photos (sharpness, exposure, face presence, near-duplicate detection); select the best 15-25 with contributor diversity (include at least one photo from as many different guests as possible, for the credits story).
2. **Grade + enhance**: run selected photos through Higgsfield image enhancement/editing with a vibe-specific grading prompt (Cinematic: warm amber highlights, teal-leaning shadows, gentle film grain; Golden Hour: sun-soaked warmth, soft bloom; Neon Nights: violet/cyan electric palette; Vintage Film: faded Kodak-style tones).
3. **Motion**: convert the top photos to 3-4 second clips with Higgsfield image-to-video (subtle push-in, parallax, breathing motion; no warped faces; keep motion gentle).
4. **Dream shots**: generate 2-3 short AI establishing/transition shots matched to the event vibe and name (e.g., slow lens-flare drift, bokeh lights, a sunset skyline) using Higgsfield video generation.
5. **Score**: generate an original 60-90s soundtrack matched to the vibe using Higgsfield audio (never licensed music).
6. **Assemble**: title card → clips with 0.8s crossfades, sequenced for emotional arc (wide/scene shots → people → best moment last) → credits over the final dreamy shot. Export 1080p MP4, generate a poster frame, store, set event status to premiered, notify the host.
7. Stream stage/progress to the render screen throughout.

### Quality bar
- Real-time wall updates must feel instant and tiles must animate in.
- Every state has a designed moment: empty wall says "Quiet for now. Share the code." Errors say exactly what happened and what to do.
- Fully responsive, keyboard focus visible, reduced-motion honored.
- Seed the deployed app with one complete demo event and finished film so the landing gallery is never empty.

---

## Submission strategy (do this before July 22)
1. Deploy via Supercomputer one-click publish and verify the live URL end to end on a real phone.
2. Run at least one real event (a dinner, a small party, a church or office gathering works): real guests scanning, real premiere. Screen-record it.
3. Cut a 60-90 second demo video: QR scan → wall filling live → "Create the film" → premiere moment with people reacting. Lead with the premiere.
4. In the submission description, hit these beats: full-stack (multi-user, realtime, database, job pipeline), powered end-to-end by Higgsfield image + video + audio models, real usage numbers from your live event, and the built-in viral loop (every event exposes dozens of new people to Higgsfield).
5. Submit early, not at the deadline.
