# CMJ-TypingGame — Offline Kids Typing Game Design

**Date:** 2026-12-16  
**Target Platform:** Offline Native Desktop App (macOS / Windows / Linux via Rust + Tauri v2 + Svelte 5)  
**Target Audience:** Kids ages 4–10  

---

## 1. Intent & Why

Build a joyful, 100% offline desktop typing game for children ages **4 to 10**, inspired by Edclub's *Jungle Junior* early-learner typing experience. Young children need big visual targets, clear finger guidance, immediate playful feedback, and zero frustration — paired with cute animated cartoon characters that react to every keystroke so learning to type feels like playing with a cartoon friend.

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
- **100% Offline:** Runs natively as a Tauri desktop app with zero internet access required (no external fonts, CDNs, images, or remote audio files).
- **Cute Animated Cartoon World:** Original handcrafted SVG cartoon mascots with reactive facial expressions, bouncy animations, confetti celebrations, and unlockable wearable accessories.
- **Age-Adaptive Curriculum (Ages 4–10):** Three distinct tracks covering early letter recognition (4–6), home-row & simple words (6–8), and short sentences + arcade mini-game (8–10).
- **Color-Coded Keyboard & Finger Guides:** Full QWERTY on-screen keyboard color-coded by finger zone, with animated cartoon hands highlighting the exact finger for the next key.
- **Playful Offline Audio & Voice:** Synthesized Web Audio sound effects (marimba notes, pops, fanfare) + OS Web Speech API reading letters/words aloud, with independent mute toggles.
- **Persistent Local Progress:** Rust backend saves stars, unlocked accessories, mascot choice, and language settings atomically to the OS app data directory.

### Non-Goals
- Online leaderboards, cloud accounts, or teacher/school portals.
- Multi-user authentication or login screens.
- Heavy 3D graphics or external video files.

### Anti-Goals
- **No punishing fail states:** Wrong keys never play harsh buzzers, show scary red screens, or kick kids out of a lesson. They produce a gentle wiggle and a soft "boop" while keeping the target key highlighted.
- **No tiny text or cluttered chrome:** Every screen is clean, chunky, rounded, and legible for a 4-year-old.
- **No hidden network dependencies:** The app must look and sound identical with Wi-Fi turned off.

## 3. Constraints

- **Stack:** Rust (`rustc 1.96+`) + Tauri v2 (`tauri-cli 2.12+`) backend, Svelte 5 + Vite + TypeScript frontend.
- **Offline Assets:** All cartoon characters, scenery, icons, and hats are inline/component SVGs; all sound effects are generated via Web Audio API; typography uses friendly rounded system font stacks (`"Nunito", "SF Pro Rounded", "Arial Rounded MT Bold", "Comic Neue", ui-rounded, sans-serif`) with zero external font requests.
- **Workspace:** `/Users/jayuda/Documents/PROJECT/GAME-KETIK`.

## 4. Approaches Considered

| Approach | Description | Trade-offs |
|---|---|---|
| **1. Rust Tauri v2 + Svelte 5 (Chosen)** | Native offline desktop app with Tauri v2 Rust backend for atomic local persistence and Svelte 5 + SVG/CSS for reactive cartoon UI and animations. | Best offline native feel, lightweight binary, crisp scalable cartoon SVGs, clean Svelte 5 reactivity for live keystroke feedback. |
| **2. React + Vite Web App** | Browser-only SPA with `localStorage`. | Requires running a local dev server or browser tab; less kid-friendly than a standalone offline desktop app. |
| **3. Phaser 3 Canvas Game** | Full 2D canvas game engine. | Great for pure arcade physics, but heavier and clunkier for responsive color-coded keyboards, lesson maps, and crisp typography. |

**Decision:** The user selected **Approach 1 (Rust Tauri v2 + Svelte 5)** so the game runs completely offline as a native desktop app.

---

## 5. System Architecture

### 5.1 Rust Backend (`src-tauri/`)
Responsible for window configuration and safe local persistence (zero external database required).

- **Storage path:** `app.path().app_data_dir()/progress.json`
- **Data Model (`src-tauri/src/state.rs`):**
  - `PlayerProgress`:
    - `selected_mascot`: `"monkey" | "panda" | "frog" | "elephant"`
    - `equipped_hat`: `Option<String>` (`"crown" | "explorer" | "party" | "bowtie" | "glasses" | "cape"`)
    - `unlocked_hats`: `Vec<String>`
    - `language`: `"en" | "id"`
    - `sound_enabled`: `bool`
    - `voice_enabled`: `bool`
    - `lessons`: `HashMap<String, LessonRecord>` (`stars: u8`, `best_accuracy: f32`, `best_wpm: f32`, `completed_count: u32`)
- **Tauri Commands (`src-tauri/src/commands.rs`):**
  - `load_progress() -> Result<PlayerProgress, String>`
  - `save_lesson_result(lesson_id, stars, accuracy, wpm) -> Result<SaveOutcome, String>` (updates best scores, unlocks new hats at star milestones: 3, 6, 12, 18, 27, 36 total stars, and returns newly unlocked hats)
  - `update_settings(mascot, hat, language, sound_enabled, voice_enabled) -> Result<PlayerProgress, String>`
  - `reset_progress() -> Result<PlayerProgress, String>`
- **Atomic Writes:** Write to `progress.json.tmp` then rename to `progress.json` so progress is never corrupted on sudden app close.
- **Browser Dev Fallback:** Frontend persistence adapter (`src/lib/storage.ts`) calls Tauri `invoke(...)` when running inside Tauri and falls back seamlessly to `localStorage` when previewing in a browser via `vite dev`.

### 5.2 Svelte 5 Frontend (`src/`)

#### Screens & Flow
1. **Home / World Map (`HomeScreen.svelte`)**
   - Sunny animated cartoon jungle header with the child's chosen mascot waving & wearing their equipped hat.
   - Top bar: Total Stars counter, Mascot & Hat Closet button, Bilingual `EN / ID` toggle, Sound toggle, Voice toggle.
   - 3 big colorful Track Tabs:
     - **Little Cubs (Ages 4–6)** — Single Letters & Picture Cards
     - **Jungle Explorers (Ages 6–8)** — Home Row & Cute Words
     - **Speedy Cheetahs (Ages 8–10)** — Fun Sentences & **Fruit Pop Arcade**
   - Winding stepping-stone lesson cards showing 0–3 golden stars per lesson (all lessons unlocked or gently progressive — **builder call:** keep all lessons playable so a 4-year-old or 10-year-old can jump straight to their level, while highlighting the next recommended lesson with a bouncing star).

2. **Typing Lesson Arena (`LessonScreen.svelte`)**
   - **Top HUD:** Back to Map, Lesson Title, Progress Bar with a walking mini-mascot moving toward a treasure chest, Combo Streak badge, Accuracy %, and (for Tracks 2–3) gentle WPM meter.
   - **Stage Area:**
     - Animated Cartoon Mascot (`Mascot.svelte`) reacting live: `idle` (blinking & breathing), `happy` (bounce + heart/star eyes on correct key), `excited` (twirl + confetti on streak/word finish), `oops` (gentle head-tilt + encouraging bubble on wrong key).
     - **Track 1 (4–6) Prompt:** Giant bouncy target letter card + cute cartoon SVG picture & word (e.g. `A` — 🍎 Apple / Apel).
     - **Track 2 & 3 (6–10) Prompt:** Large rounded letter tiles showing completed letters (mint green), active target letter (pulsing sunny yellow with bouncing caret), and upcoming letters.
   - **On-Screen Keyboard + Animated Hands (`KeyboardGuide.svelte`):**
     - Full QWERTY layout with pastel finger-color coding (pinky = coral, ring = orange, middle = yellow, left-index = green, right-index = sky blue, thumbs = lavender).
     - Active key pulses and lifts; wrong key briefly wiggles; Spacebar lights up when space is needed.
     - Left & Right cartoon SVG hands beneath the keyboard illuminate the exact finger to press.

3. **Fruit Pop Arcade Mini-Game (`FruitPopScreen.svelte`)** *(Track 3 bonus + accessible from Track 3)*
   - Colorful cartoon balloons/fruits (apple, banana, starfruit, berry, mango) float gently upward across the jungle sky, each carrying a letter or short 3–4 letter word.
   - Typing the letter/word pops the fruit into juicy cartoon sparkles + combo points while the mascot cheers below!
   - Gentle kid-friendly speed with 3 "cloud puffs" (hearts) and a cheerful end-of-round star celebration.

4. **Celebration Modal (`CelebrationModal.svelte`)**
   - Confetti burst, dancing mascot, 1–3 animated golden stars popping in with ascending chimes, accuracy/WPM summary, newly unlocked hat announcement (if earned), and big **Play Again** / **Next Lesson** buttons.

5. **Mascot & Hat Closet (`ClosetModal.svelte`)**
   - Pick from 4 cute cartoon characters (**Momo Monkey**, **Pipo Panda**, **Kiko Frog**, **Bubu Elephant**).
   - Equip unlocked accessories (Crown, Explorer Hat, Party Hat, Bowtie, Cool Glasses, Hero Cape) and see locked ones with star-count goals.

### 5.3 Bilingual Curriculum (`src/lib/lessons.ts`)
18 curated lessons (6 per age track), each with English (`en`) and Indonesian (`id`) titles, encouraging messages, and word/sentence sets:
- **Track 1 — Little Cubs (Ages 4–6):**
  1. `cub-1`: Meet F & J (Home Bumps)
  2. `cub-2`: A, B, C, D, E, F (with picture cards)
  3. `cub-3`: G, H, I, J, K, L
  4. `cub-4`: M, N, O, P, Q, R, S
  5. `cub-5`: T, U, V, W, X, Y, Z
  6. `cub-6`: Alphabet Party (Full A–Z Mix)
- **Track 2 — Jungle Explorers (Ages 6–8):**
  1. `exp-1`: Home Row Magic (`a s d f j k l`)
  2. `exp-2`: Top Row Adventure (`q w e r t y u i o p`)
  3. `exp-3`: Bottom Row Bounce (`z x c v b n m`)
  4. `exp-4`: Cute Animals (`cat`, `dog`, `frog`, `duck`, `bear` / `kucing`, `katak`, `bebek`, `rusa`, `ikan`)
  5. `exp-5`: Yummy Fruits (`apple`, `mango`, `grape`, `melon`, `peach` / `apel`, `mangga`, `jeruk`, `melon`, `pisang`)
  6. `exp-6`: Sunny Nature (`sun`, `tree`, `rain`, `star`, `cloud` / `awan`, `hujan`, `pohon`, `bintang`, `bunga`)
- **Track 3 — Speedy Cheetahs (Ages 8–10):**
  1. `spd-1`: Happy Jungle Friends (short 3–4 word sentences)
  2. `spd-2`: Silly Animal Stories (short fun sentences)
  3. `spd-3`: Rainbow & Weather (sentences with spaces & rhythm)
  4. `spd-4`: Space & Stars (longer kid sentences)
  5. `spd-5`: Super Typist Challenge (mixed playful sentences)
  6. `spd-6`: Fruit Pop Arcade! (interactive floating-fruit typing game)

### 5.4 Offline Audio & Speech (`src/lib/audio.ts`)
- **Web Audio API:** Pure oscillator + envelope synthesis (no external audio files):
  - Correct key: warm marimba/triangle chime that steps up a pentatonic scale with streak count.
  - Wrong key: soft low wooden "boop" (gentle, never harsh).
  - Word complete / Fruit pop: bubbly two-note sparkle.
  - Lesson complete: cheerful 4-note major arpeggio fanfare.
- **Web Speech API:** Speaks target letters (Track 1) and completed words (Track 2) using `en-US` or `id-ID` voices when `voice_enabled` is on; fails silently if no speech engine is available.

---

## 6. Calls Made by the Builder (Easy to Override)
- **Default language:** English (`en`) with a 1-click **EN / ID** toggle in the top bar (can switch default to `id` if you prefer).
- **Lesson unlocking:** All 18 lessons are accessible from the start (so a 4-year-old or 10-year-old can immediately jump to their age track), while the next uncompleted lesson is highlighted.
- **Mascot roster:** 4 original animated SVG cartoon animals (Monkey, Panda, Frog, Elephant) with 6 unlockable wearable accessories.

## 7. Verification Plan
- **Rust unit tests (`cargo test`):** Verify `PlayerProgress` default state, atomic save/load round-trip, best-score merging, and star-milestone hat unlocking.
- **Frontend unit tests (`npm test` via Vitest):** Verify typing session engine (correct/incorrect keystroke tracking, accuracy, WPM, 1–3 star grading, bilingual lesson catalog integrity).
- **Type & build verification:** `npm run check` (`svelte-check`), `npm run build`, and `cargo check` in `src-tauri/`.
