# The Quran Guide

A Quran website: read the mushaf page by page, tap words for meaning and audio, and read friendly, in-depth "insights" on each surah. The insights are the main thing that sets it apart.

- Live site: https://thequranguide.vercel.app (frontend only)
- The original spec (`Quran_Companion_Spec.md`) is lost. It was gitignored, so it was never in git. This file replaces it. "Product decisions" was rebuilt from the owner's March 2026 requests.
- `CHANGES_ALL.md` and `changes/` describe one refactor (March 2026: shared layout and design system). They are not a feature list.

Status last checked: 1 January 2027, by running the code.

## Rules

- **Never push without the owner's explicit go-ahead. Pushing `main` deploys to production on Vercel.**
- This repo is public. No keys, tokens or private notes in it, including in this file.
- No AI co-author or attribution lines in commits or PRs.
- Religious content must be accurate. Never invent a hadith, attribution or tafsir quote. The full accuracy and tone rules are in the `SYSTEM_PROMPT` of `scripts/generate-insight-claude.ts`.

## Run it

Frontend (all that is needed for design, reader and content work):

```bash
npm install
npm run dev          # http://localhost:3000
npx tsc --noEmit     # typecheck
npm run build        # stop the dev server first, both write to .next
```

There are no tests. `npm run lint` is not set up (no ESLint config).

Backend: **does not start as committed**, see "Backend blockers". Once those are fixed:

```bash
docker compose up    # site on :80 (nginx) and :3000, API on :8000, docs at :8000/api/docs
```

`docker-compose.yml` reads `SECRET_KEY`, `OPENAI_API_KEY`, `OPENAI_BASE_URL` and `LLM_MODEL` from a root `.env`. To run the API outside Docker, copy `backend/.env.example` to `backend/.env` and use Python 3.12.

## Layout

| Path | What |
|---|---|
| `src/app/*/page.tsx` | Pages: home, read, insights, insights/[surah], learn, quiz, dua, khatmah, search |
| `src/components/layout/` | `PageLayout`, `Navbar`, `Footer`, used by every page except `/read` |
| `src/components/reader/` | The three reading modes |
| `src/hooks/` | `useSection` (the reader's text), `useAudio`, `useSurahInsight` |
| `src/data/` | Surah and juz tables, hand-written insights (`surah-insights.ts`) |
| `src/styles/theme.css` | All colours, one block per theme (dark, light, sepia). `--tqg-*` for the site, the rest for the reader |
| `src/styles/design-system.css` | Shared `tqg-*` classes: buttons, cards, Arabic text |
| `backend/app/` | FastAPI: auth, reading, tafsir, search, insights |
| `scripts/` | Insight generation and import. Output goes to `scripts/output/` (gitignored) |

`/read` has its own nav and a large inline `<style>` block (`vd-*` classes) on purpose.

### Where data comes from

- Arabic, word meanings, pronunciation and English: our own files in `data/quran/`
- Other translations (UR, FR, TR, ID, ES): api.alquran.cloud, called from the browser
- Ayah audio: cdn.islamic.network. Word audio: audio.qurancdn.com
- Tafsir excerpts: spa5k/tafsir_api on jsDelivr. The slug `en-tafisr-ibn-kathir` is misspelled upstream, so don't "fix" it.
- Reader pages: one page is a **section**, a surah or the part of it inside one para. Pages turn nowhere else (the owner's rule). `src/data/reading.ts` defines sections and the "Read till here" marker for both the website and the app; run `node scripts/check-reading.mjs` after touching it or `src/data/juz.ts`
- Para boundaries follow South Asian mushafs (`src/data/juz.ts` says which differ and the source). The `juz` field in `data/quran` is the Madinah division; don't use it for paras. "Page" numbers are still the 604-page Madinah mushaf and khatmah counts those
- A section has up to 3,000 words. Don't give every word hidden elements (the meaning card is created on hover or tap): phones stop drawing the text
- Moving around: a new reader section starts at the top, and the ayah, surah, search, filter or open section is kept in the address so refresh and Back work. Sections inside a page use `src/hooks/useOpenSection.ts`. Never call `history.replaceState` directly in a mount effect: Next.js isn't ready yet and Back stops working. When testing Back, check what is on screen, not only the address
- User data: `localStorage` only (`tqg-last-place`, `tqg-translation-lang`, `tqg-theme`, `tqg-text-scale`, `tqg-khatmah` and `tqg-marks` (both through `src/lib/khatmah.ts`; pressing "Read till here" updates the two together), `tqg-view-mode`, `tqg-reciter`, `tqg-ramadan-progress`, `tqg-vocab`, `tqg-sm2-data`)

## Android app (`mobile/`)

Expo SDK 58 and React Native, with Expo Router. Package `com.thequranguide.app`. Read `mobile/AGENTS.md` first: Expo's APIs changed, check its docs.

```bash
cd mobile && npm install
npx expo start --port 8081                       # code server
npx expo run:android                             # build and install on an emulator or phone
```

- Every `Arabic` or icon nested inside the reader's Arabic text needs the same explicit `lineHeight`. Android sizes the block by the smallest one and silently cuts off the last lines (versions up to 0.3.0 lost text on 37 pages in Arabic mode). `mobile/checks/arabic-layout.tsx` measures the whole Quran
- Locked-screen recitation (`mobile/src/lib/audio.tsx`): call `setActiveForLockScreen` once, then only `updateLockScreenMetadata`. Calling it again for each ayah makes Android stop the new one
- It shares content with the website through `mobile/metro.config.js`: surah names, juz, insights and duas come from `src/data/`. Import them as `@content/...`.
- The Quran text ships inside the app, from `data/quran/`.
- `src/ui/theme.tsx` holds the colours (copied from the website's `theme.css`) and the text styles. `src/lib/settings.tsx` holds everything saved on the phone.
- The Quran font draws Arabic digits blank, so ayah numbers use Amiri. Its space is too narrow, so words are joined with `GAP`.
- Keep `react-native-worklets`, `reanimated` and `gesture-handler` at the versions in `expo/bundledNativeModules.json`. npm otherwise picks newer ones and the native build fails.

## Quran text (`data/quran/`)

The one checked copy, used by the website (`src/lib/quran-text.ts`) and the app (`mobile/src/lib/quran-files.ts`). One file per surah: Arabic, meaning and pronunciation of every word, plus Sahih International. Read `data/quran/REPORT.md`.

- **Never edit these files by hand and never fetch words from quran.com directly.** Its word data has known errors (words out of step in 12 verses, over 1,300 misleading pronunciations, wrong audio links). Every fix is listed in `corrections.json`.
- To change something: add it to `corrections.json`, run `scripts/quran-check/build.py`, then `verify.py`, which must pass. Both need the downloaded sources (`pull.py`, `pull2.py`).
- A word's recording is numbered by its position in the verse.
- Not certified. The open list for a scholar is in `REPORT.md`.
- The owner's print reference is equraninstitute.com: scans of the 15-line Indo-Pak mushaf, with no meanings or pronunciation.

## Product decisions (don't undo without asking)

- Dark by default: near-white headings and body text, solid gold for accents only, and one soft glow fixed at the centre. No boxed sections, gradient text or shimmer.
- Never hardcode a colour in a page. Use the tokens in `theme.css`, otherwise light and sepia break. Every text colour must reach 4.5:1 contrast in all three themes.
- Text is 14px at the very smallest, 16px or more for sentences. Tailwind's `text-xs`, `text-sm` and `text-base` are redefined one step larger in `globals.css`. Long text stays in a narrow column (`.sid-col`).
- Arabic uses PDMS Saleem QuranFont, in Indo-Pak script. **That font misplaces marks on Uthmani-encoded text** (the shadda on "Allah" drops below the letters), so every stored verse is Indo-Pak text from quran.com. Never paste Uthmani text or convert by hand. It also draws Arabic digits blank; Amiri takes over for those. The web font `pdms-saleem-quranfont.woff2` was made directly from the `.ttf`. Never use a `.woff` from elsewhere: the earlier one put the tanween of words like جَمِيۡلًا below the line. A reader reported that some words differed from the site they normally read, which led to the script change.
- Easy reading comes first: wide word spacing, large Arabic, a full page and not a card in a box.
- Tapping a word plays that word. Tapping an ayah number plays the whole ayah recording and highlights the ayah, not word by word.
- Insights should be enjoyable and clear to a 12 to 15 year old reading them for the first time. This came from a Muslim scholar who reviewed the Al-Kahf insight and otherwise liked it.
- Insight pages do not show "Lessons for Today", "How It Builds" or "Emotional Arc". Key Vocabulary goes last. The data still has those fields.
- Ship the frontend first and host the backend later. The owner's preference is to keep insights in a database the frontend can read without hosting the full backend.
- AI: OpenAI for now, with OpenRouter or Grok possible through `OPENAI_BASE_URL`.

## Done and working

- Search (`src/lib/search.ts`): keyword search over the English meaning, in the browser, no backend. Loads `data/quran/en.json`. Check it with `node scripts/check-search.mjs`. The old AI search in the backend is no longer used by the site.
- Links to a place in the reader: `/read?surah=36`, `/read?surah=2&ayah=255`, `/read?page=440`. Use surah links, not page links: many surahs start partway down a page.

The home page should only advertise what is in this list.

- Reader: 604 pages, reading / translation / word-by-word modes, 6 translation languages, surah and juz navigation, jump-to search, keyboard arrows, adjustable text size, remembers the last page
- Dark, light and sepia themes on every page
- Audio: word and ayah playback, 3 reciters (Alafasy, Abdul Basit murattal, Sudais), speed, single-ayah loop. The mujawwad Abdul Basit recording is no longer on the CDN
- Insights: full write-ups for surahs **1, 18 and 93**. The other 111 show Ibn Kathir and Asbab al-Nuzul excerpts with a "coming soon" note
- Learn (12 flashcards with spaced repetition, 3 root families, 6 grammar examples), Quiz (10 questions), Duas (27 in 8 categories)
- Khatmah tracker: progress, streaks, daily goal, 30-day Ramadan plan
- Typecheck and production build pass

## Pending

### Dependencies

`npm audit` was clean on 1 January 2027. `package.json` overrides the PostCSS version inside Next 15, because npm's own fix is a jump to Next 16. Drop the override when upgrading to 16.

- `@anthropic-ai/claude-code` is a dev dependency that no npm script uses.

### Backend blockers (in the order you hit them)

1. `email-validator` is missing from `requirements.txt`, so the API crashes on import.
2. The only migration creates `surah_insights`. `users`, `reading_positions`, `bookmarks` and `annotations` are never created, so signup returns 500.
3. `bcrypt` is unpinned and the current version breaks `passlib` 1.7.4. Signup works with `bcrypt==4.0.1`.
4. On Apple Silicon outside Docker, `greenlet` must also be installed.

With 1 to 4 fixed, health, signup and the insights endpoints were confirmed working. AI answers and search results have not been tested.

Then, before relying on it:

- `backend/scripts/ingest_tafsir.py` asks for `en.ibnikathir` and `en.jalalayn`, which alquran.cloud doesn't have. The API answers 200 with **plain Arabic Quran text**, so the AI would be given that labelled as tafsir. Use the spa5k CDN instead.
- Search results don't match the page: the API returns `surah` as a number, the page expects `surahNumber` and a surah name.
- `NEXT_PUBLIC_API_URL` is used three ways: `next.config.ts` and `AuthProvider` expect it to include `/api`, the insights code expects it without.
- `search.py` hides every error and returns an empty list. `SECRET_KEY` has a public default, so production must set its own.

### Built but not connected

- `AuthProvider`, `LoginModal`, `SignupModal`: never mounted, so there is no way to log in
- `TafsirPanel` (AI questions on an ayah; the API requires login) and `TajweedOverlay`: never imported
- Bookmarks and reading position: API only, no UI
- PWA: `next-pwa` was removed as unused. `manifest.json` and `sw.js` exist but nothing registers or links them. `sw.js` is an old build output

### Content

- Insights for the remaining 111 surahs. The pipeline is `scripts/fetch-context.ts`, then `scripts/generate-insight-claude-sdk.py` (or `generate-insight.ts` for GPT), then `scripts/import-insights-to-db.py`. Earlier generated output is lost. Get a scholar's review before publishing.
- More quiz questions and flashcards. The verse of the day is hardcoded.
