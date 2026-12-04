# FreelanceHub X — Talent Without Boundaries

A cinematic, merit-based freelancing ecosystem. Freelancers build portable evidence
(graded assessments, reviewed portfolios, structured interviews, delivery history);
clients publish reviewed briefs and hire against that evidence.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · MongoDB + Mongoose ·
cookie JWT sessions (`jose`) · Framer Motion + GSAP · Font Awesome · Recharts.

---

## 1. Run it locally

```bash
npm install
cp .env.example .env.local   # set AUTH_SECRET and admin credentials
npm run db                   # local persistent MongoDB (mongodb-memory-server)
npm run dev                  # http://localhost:3000
curl http://localhost:3000/api/seed   # admin + demo cohort + demo briefs
```

`npm run db` runs a real `mongod` with a persistent data directory at `./.mongo-data`.
If you already have MongoDB, set `MONGODB_URI` to it and skip `npm run db`.

### Seeded accounts

| Role | Email | Password |
| --- | --- | --- |
| Super admin | `admin@freelancerhub.com` (or `ADMIN_EMAIL`) | `Admin123!` (or `ADMIN_PASSWORD`) |
| Client (demo) | `client@demo.com` | `Demo123!` |
| Freelancer (demo) | `ayesha@demo.com`, `daniel@demo.com`, `mei@demo.com`, `sara@demo.com`, `marco@demo.com` | `Demo123!` |

Demo rows are ordinary database records; delete them before a real launch. Nothing on
the site is hardcoded: every count, profile and brief is read from MongoDB.

---

## 2. What is implemented

### Identity & access
- Email + password registration, bcrypt hashes, HTTP-only signed session cookie.
- Roles: `freelancer`, `client`, `admin`, `superadmin`. Every private route re-checks
  the session and resource ownership server-side; admin routes are guarded in the
  layout and in each handler.
- Profile writes are field-whitelisted; role, verification and scores cannot be set
  by the client.

### Marketplace
- Post a brief → admin review (approve/reject with reason) → discoverable → proposals
  → award contract (accepts one, rejects the rest) → workspace → deliverables →
  completion → eligible reviews.
- Search by title/description/skills, category, experience level, budget band, four
  sort orders, pagination, saved projects.
- Talent discovery with skill/name/location search, availability, verified-only,
  minimum score, rate sorting, saved talent and side-by-side comparison (up to 3).

### Evidence & growth
- Timed assessments with objective grading, attempt history and explanations.
- Structured AI interview with per-question scoring; **clearly labelled demo mode**
  when no AI key is configured (heuristic scoring, never presented as real AI).
- Public **Skill Passport** at `/skill-passport/[userId]` — assessment results,
  reviewed portfolio items, interview scores, completed contract count, eligible
  reviews and verification status. No email, role or messages are exposed.
- **Matchmaking** scores approved briefs from skill overlap, average assessment
  evidence and availability, and prints the reasons.
- **Growth Center** computes profile completion from real fields plus next actions.

### Delivery
- Project workspace per contract: task board (todo / in progress / done), deliverables,
  milestones and a chronological activity feed. Access is limited to both parties and
  admins.
- Contracts, deliverables and sandbox transaction records.

### Admin mission control
Overview, analytics (funnel + category chart), users, projects, proposals, contracts,
assessments, interviews, verifications, payments, disputes, reviews, community
moderation, support tickets, CMS, settings and an audit log. Review actions are written
to `AdminLog`; approving a verification marks the profile verified.

### Community & content
- Six community spaces with posts, replies, reporting counters and moderation states.
- Academy (six practical tracks + assessment prep), Trust & Safety, About, How It Works,
  Help Center (FAQ + persisted tickets + status), and legal pages.
- Newsletter subscriptions persisted in MongoDB (`/api/newsletter`).

### Front-end system
- Obsidian × Aurora Blue × Electric Violet × Pearl White tokens with a fully polished
  light theme.
- Six typefaces (Sora, Space Grotesk, Manrope, Plus Jakarta Sans, DM Sans, Playfair
  Display) loaded through `next/font`.
- Sticky header with mega-menus, ⌘K search palette, theme switch, notification dot and
  a mobile drawer; a large footer with six link columns, gradient social buttons,
  working newsletter states and a wordmark.
- Framer Motion reveals, GSAP ScrollTrigger progress bar, animated counters and
  skeletons matched to content dimensions. All motion respects `prefers-reduced-motion`.

---

## 3. Media: real autoplay video

Everything is bundled locally — no third-party CDN, no hotlinked footage.

- `public/media/videos/*.mp4` — 12 real H.264 clips, 1920×1080, 30 fps, 12 s each,
  ~1–2 MB, `+faststart`, seamless loops (sinusoidal camera moves so the last frame
  matches the first).
- `public/media/posters/*.jpg` — the first frame of each clip, used as the poster.
- `public/media/images/*.jpg` — the stills the clips were rendered from.

`src/components/media/AutoplayVideo.tsx` is the only playback implementation:

- sets `muted`, `playsInline`, `loop` and `defaultMuted` as DOM properties *before*
  calling `play()`, then handles the returned promise (a bare `autoplay` attribute
  never guarantees playback);
- `IntersectionObserver` starts clips that scroll into view and pauses them when they
  leave (verified: scrolled past the hero, it pauses; scroll back, it resumes);
- retries on `canplay` and when the document becomes visible;
- reduced-motion visitors get the poster, never motion;
- a decode/network failure keeps the poster on screen and shows a real “Play reel”
  control instead of a black rectangle.

`src/lib/media.ts` maps each scene to its clip. `featureClips` holds the clips used
outside the scene registry (auth panel, freelancer workspace, final CTA).

**Provenance and how to replace the footage.** Stock-video CDNs (Mixkit, Coverr,
Pexels, the Google sample bucket) are unreachable from this machine — every request
returned 403/timeout — so the shipped clips are camera moves rendered locally with
ffmpeg over the project's own generated stills. They are real, decodable MP4s and they
play, but they are not third-party stock footage. To swap in licensed footage, replace
the MP4 keeping the same filename (and regenerate the poster with
`ffmpeg -i clip.mp4 -frames:v 1 poster.jpg`); no code changes are needed.

---

## 4. Authentication

- Cookie sessions (`jose` JWT, httpOnly, `sameSite=lax`) with a real “remember me”:
  ticked → 7-day persistent cookie, unticked → browser-session cookie.
- `/login`, `/register`, `/signup` (alias), `/forgot-password`, `/reset-password`.
- Password reset is a real token flow: 32-byte random token, only its SHA-256 hash is
  stored, 30-minute TTL, single use, all other outstanding tokens invalidated on reset.
  **Delivery needs an email provider.** Until one is configured the API returns the
  link only when `NODE_ENV !== "production"`, and the page labels it “Development only”.
  There is no SMTP integration in this build, so production reset emails are not sent.
- Google OAuth is implemented (`/api/auth/google` + `/callback`, state cookie, code
  exchange, id_token parse). It activates only when `GOOGLE_CLIENT_ID` and
  `GOOGLE_CLIENT_SECRET` are set; otherwise the button reports “not configured” via a
  clear banner. **The OAuth path is unverified here** because no credentials exist in
  this environment — everything else about the flow is standard and typed.

## 5. Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Next dev server |
| `npm run build` | Production build (verified passing) |
| `npm start` | Serve the production build |
| `npm run db` | Local persistent MongoDB on `127.0.0.1:27017` |
| `npm run lint` | ESLint |
| `bash scripts/e2e-check.sh http://127.0.0.1:3000` | 20-check workflow smoke test (needs the seeded DB) |

The smoke test covers: admin login/queues, project creation and approval, proposal
submission, contract award, workspace access control, tasks, growth, matchmaking, saved
items, verification requests, community posting, public passport access and a 403 when
a freelancer calls an admin endpoint.

---

## 6. Configuration and honest limitations

| Area | State |
| --- | --- |
| Payments | Sandbox ledger only. `POST /api/payments` records entries; withdrawals stay `pending`. **No provider is connected and no escrow is offered.** |
| AI interviews | Real provider used when `OPENAI_API_KEY` exists; otherwise demo mode, surfaced in the UI and in the report. |
| Media uploads | URLs are stored as text. Cloudinary is not wired to a signed upload flow, so file picking is not offered. |
| Messaging | HTTP polling (no socket server) with conversation-level authorization. |
| Email | `RESEND_API_KEY` is read by the stack but no transactional mail is sent by default. |
| Social links | GitHub/LinkedIn/Instagram/WhatsApp are configured in `src/lib/site.ts`; X and YouTube render only when their env URLs are set. |

---

## 6. Key routes

Public: `/`, `/projects`, `/projects/[id]`, `/talent`, `/talent/[id]`, `/assessments`,
`/assessments/[id]`, `/ai-interview`, `/skill-passport/[id]`, `/community`, `/academy`,
`/how-it-works`, `/trust`, `/about`, `/support`, `/legal/{privacy,terms,cookies}`.

Freelancer: `/dashboard` (+ `profile`, `portfolio`, `projects`, `saved`, `assessments`,
`interviews`, `growth`, `verification`, `earnings`, `workspaces`, `settings`),
`/workspace/[contractId]`, `/contracts`, `/messages`, `/notifications`.

Client: `/client/dashboard` (+ `projects`, `proposals`, `saved`, `payments`, `reviews`,
`settings`), `/projects/new`.

Admin: `/admin` (+ `analytics`, `users`, `projects`, `proposals`, `contracts`,
`assessments`, `interviews`, `verifications`, `payments`, `disputes`, `reviews`,
`community`, `support`, `cms`, `settings`, `activity`), `/admin/login`.

---

## 7. Deployment

1. Provision MongoDB Atlas and set `MONGODB_URI`, a strong `AUTH_SECRET`, and admin
   credentials in the hosting environment. Never commit `.env.local`.
2. `npm ci && npm run build && npm start` (or deploy to Vercel — App Router route
   handlers are supported as-is).
3. Run `GET /api/seed` once to create the admin account, then change the password.
   Delete demo records before real use.
4. Add partner keys only when the matching feature is actually needed; the UI already
   discloses sandbox/demo states.

---

Engineered by Muhammad Ibsam · IBSAM® TECH.
