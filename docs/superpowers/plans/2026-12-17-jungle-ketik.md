# CMJ-TypingGame Implementation Plan

**Goal:** Build a 100% offline native desktop kids typing game (ages 4–10) with cute animated cartoon mascots, color-coded keyboard & finger guides, 18 bilingual (EN/ID) lessons across 3 age tracks, Fruit Pop arcade mini-game, and local Rust persistence.

**Architecture:** Rust Tauri v2 desktop shell (`src-tauri/`) handles native window management and atomic JSON progress persistence in the OS app-data directory. Svelte 5 + TypeScript + Vite (`src/`) renders the animated SVG cartoon mascots, parallax jungle world, color-coded keyboard & cartoon hands, typing lesson engine, Fruit Pop arcade, and Web Audio / Web Speech offline audio.

**Tech Stack:** Rust (`rustc 1.96`), Tauri v2 (`tauri-cli 2.12`), Svelte 5, TypeScript, Vite, Vitest.

**Spec:** [2026-12-16-CMJ-TypingGame-design.md](file:///Users/jayuda/Documents/PROJECT/GAME-KETIK/docs/superpowers/specs/2026-12-16-CMJ-TypingGame-design.md)

## Global Constraints
- 100% offline: zero external CDN links, zero external fonts, zero remote audio/images.
- Non-punishing kids UX: wrong keys gently wiggle and soft-boop without harsh buzzers or fail screens.
- Bilingual EN / ID toggle in top bar; all 18 lessons accessible immediately.
- Atomic local progress persistence in Rust (`progress.json.tmp` → `progress.json`).

## Review Focus
- Corrupted or missing `progress.json` on startup must fall back cleanly to default `PlayerProgress` without crashing.
- Modifier keys (`Shift`, `Meta`, `Control`, `Alt`, `CapsLock`, `Tab`) must not count as typing mistakes.
- Case-insensitive letter matching for Track 1 & 2 (kids often hit CapsLock accidentally!).
- Spacebar / arrow keys must not scroll the page during typing or Fruit Pop arcade.
- Rapid typing or switching lessons mid-flight must cancel stale timers/speech cleanly.

---

### Task 1: Project Scaffold (Tauri v2 + Svelte 5 + Vite + Vitest)
- Create `package.json`, `tsconfig.json`, `vite.config.ts`, `svelte.config.js`, `index.html`, `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json`, `src-tauri/build.rs`, `src-tauri/capabilities/default.json`, and app icon.
- Install npm dependencies (`svelte`, `@sveltejs/vite-plugin-svelte`, `@tauri-apps/api`, `vite`, `typescript`, `svelte-check`, `vitest`).

### Task 2: Rust Backend Persistence & Unit Tests
- Create `src-tauri/src/state.rs`, `src-tauri/src/commands.rs`, `src-tauri/src/lib.rs`, `src-tauri/src/main.rs`.
- Implement `PlayerProgress`, `LessonRecord`, `SaveOutcome`, atomic load/save, best-score merging, and star-milestone hat unlocks (3, 6, 12, 18, 27, 36 stars).
- Run `cargo test` in `src-tauri/` to verify all Rust unit tests pass.

### Task 3: Frontend Core Engine, Bilingual Curriculum & Offline Audio
- Create `src/lib/types.ts`, `src/lib/i18n.ts`, `src/lib/keyboard.ts`, `src/lib/lessons.ts`, `src/lib/engine.ts`, `src/lib/audio.ts`, `src/lib/storage.ts`.
- Create `src/lib/engine.test.ts` and `src/lib/lessons.test.ts`.
- Run `npm test` (Vitest) to verify typing engine, star grading, case handling, and 18-lesson bilingual integrity.

### Task 4: Cute Animated Cartoon Mascots, Keyboard Guide & Lesson Arena
- Create `src/styles/app.css` with playful rounded styling and keyframe animations.
- Create `src/components/JungleBackdrop.svelte` (parallax clouds, sun, swaying palms, hills).
- Create `src/components/Mascot.svelte` (4 original animated SVG mascots: Momo Monkey, Pipo Panda, Kiko Frog, Bubu Elephant + 6 wearable hats + reactive expressions).
- Create `src/components/ConfettiBurst.svelte` (celebration particle burst).
- Create `src/components/KeyboardGuide.svelte` (pastel finger-zone QWERTY keyboard + animated cartoon left/right hands).
- Create `src/components/HomeScreen.svelte` (world map, 3 age tracks, stepping-stone lesson cards).
- Create `src/components/LessonScreen.svelte` (Track 1 picture-card mode + Track 2/3 tile typing mode + walking mini-mascot progress bar).

### Task 5: Fruit Pop Arcade, Celebration & Mascot Closet
- Create `src/components/FruitPopScreen.svelte` (floating cartoon fruits/balloons typing mini-game).
- Create `src/components/CelebrationModal.svelte` (animated stars, newly unlocked hat banner, Play Again / Next Lesson).
- Create `src/components/ClosetModal.svelte` (mascot picker + wearable hat closet).
- Wire everything together in `src/App.svelte` and `src/main.ts`.

### Task 6: End-to-End Verification
- Run `cargo test` & `cargo check` in `src-tauri/`.
- Run `npm test`, `npm run check` (`svelte-check`), and `npm run build`.
- Verify zero external URLs in built bundle.
