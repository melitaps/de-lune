# Product Requirements Document (PRD) — De Lune Interactive Gift & UNO "Make 24"

## 1. Overview
A personal, playful, static interactive narrative and math mini-game web application built exclusively with plain HTML, CSS, and Vanilla JavaScript (zero frameworks or build steps) for effortless static hosting (e.g., GitHub Pages).

The experience opens on a crisp white canvas overseen by a pair of animated pixel-art girl eyes, guiding the recipient through a personal story before challenging them to a classic UNO-card "Make 24" math game. Winning 3 rounds in a row unlocks a romantic maroon heart reveal hosting an embedded YouTube gift video.

---

## 2. Visual Design System & Persistent Character
- **Background**: Pure white (`#FFFFFF`) across Scenes 1–12.
- **UNO Color Palette**:
  - Red: `#FF5555`
  - Yellow: `#FFAA00`
  - Green: `#55AA55`
  - Blue: `#5555FF`
- **Scene 13 Reveal Accent**: Deep Maroon (`#800000`).
- **Typography**: Clean, readable geometric sans-serif / monospace accents for mathematical expressions and pixel-inspired UI touches.
- **Persistent Pixel-Art Girl Eyes**:
  - Positioned top-center throughout Scenes 1–12 (and gracefully transitions out or adapts on Scene 13 takeover).
  - Rendered using crisp SVG pixel blocks with `shape-rendering="crispEdges"`.
  - **Behaviors**:
    - Natural randomized blink loop (varying intervals with occasional double-blinks).
    - Subtle pupil glance and expression changes reacting to scene transitions, wins (happy curved eyes + sparkle), fails (droopy concerned eyes), and active thinking during the card puzzle.

---

## 3. Scene Flow & State Machine

### Narrative Intro (Scenes 1–7)
Scenes 1–6 display centered narrative text below the pixel eyes and advance on click/tap on the narrative area, clicking the **Next** button, or pressing `Enter`/`Space`:
1. **Scene 1**: `"Hi. You have come here. That means someone that love you has given you an access to this web."`
2. **Scene 2**: `"She has a gift for you. She wanted to thank you for setting up the AI Agent and teaching her vibe-coding."`
3. **Scene 3**: `"But before that, you must beat me in a game."`
4. **Scene 4**: `"It's an mathematic game, where three Uno Cards will be randomize and you must make a math operation to get the number 24."`
5. **Scene 5**: `"You have to win three times consecutively to unlock the gift."`
6. **Scene 6**: `"But if you fail three times consecutively instead, you will NEVER be able to open the gift."`
7. **Scene 7**:
   - Text: `"Are you ready?"`
   - Actions: **Yes** and **No** buttons.
   - Clicking **No** smoothly removes/hides the **No** button, leaving only **Yes**.
   - Clicking **Yes** resets `winStreak = 0` and `failStreak = 0` and transitions to **Scene 8**.

### Scene 8 — UNO "Make 24" Mini-Game
- **Deck Interaction**:
  - Initially presents a clickable UNO card deck.
  - Clicking the deck deals 3 UNO cards (using local card art `assets/cards/{Color}_{1..9}.jpg` with styled fallback) into 3 card slots separated by 2 operator slots:
    `[Card 1] [Op 1] [Card 2] [Op 2] [Card 3]`
- **Guaranteed Solvability**:
  - Every dealt trio of numbers (`1–9`) is verified before dealing to ensure at least one permutation `(a, b, c)` and operator pair `(op1, op2) ∈ {+, -, ×, ÷}` equals `24` under standard PEMDAS order of operations.
- **Card Reordering**:
  - Supports smooth Pointer Events drag-and-drop for both mouse and touch screens.
  - Includes tap-to-swap fallback (tap one card to select, tap another to swap positions) and keyboard support.
- **Operator Controls**:
  - Four operator buttons below the board: `+`, `-`, `×`, `÷`.
  - Clicking an operator places a copy into the next available empty operator slot (`Op 1`, then `Op 2`), allowing the same operator to be used twice.
  - Clicking an already-filled operator slot clears it so the player can pick another operator.
- **Evaluation (PEMDAS)**:
  - Clicking **Submit** evaluates `Card 1 [Op 1] Card 2 [Op 2] Card 3` using standard PEMDAS (`×` and `÷` evaluated left-to-right before `+` and `-`, left-to-right). Division by zero is treated as invalid/incorrect.

### Streak Logic & Fail Loop (Scenes 9A, 9B, 10, 11)
- State tracks `winStreak` (0–3) and `failStreak` (0–3).
- **Scene 9A (Result = 24)**:
  - `winStreak += 1`, `failStreak = 0`.
  - If `winStreak < 3`: Displays `"Correct! [3 - winStreak] more to win."` with a button to draw the next round in Scene 8.
  - If `winStreak === 3`: Transitions to **Scene 12**.
- **Scene 9B (Result ≠ 24)**:
  - `failStreak += 1`, `winStreak = 0`.
  - If `failStreak < 3`: Displays `"False. [3 - failStreak] more to say goodbye."` with a button to draw the next round in Scene 8.
  - If `failStreak === 3`: Transitions to **Scene 10**.
- **Scene 10**:
  - Text: `"you have failed. Want to try again?"`
  - Buttons: **Yes** (routes to **Scene 7**) and **No** (routes to **Scene 11**).
- **Scene 11**:
  - Text: `"Give up already?"`
  - Button: **No** (routes to **Scene 7**).

### Winning & Gift Reveal (Scenes 12 & 13)
- **Scene 12**:
  - Text: `"Congratulations. You have won. Just like how you won her heart, over and over again."`
  - Click or press **Continue** to advance to **Scene 13**.
- **Scene 13**:
  - Text: `"Here is your gift."`
  - Centered interactive heart button labeled `"Open Me"`.
  - Clicking `"Open Me"` triggers a smooth CSS/JS scale-up zoom of the maroon heart (`#800000`) until it fills the entire viewport, then fades in a responsive 16:9 embedded YouTube player (`?rel=0&playsinline=1`) inside the maroon stage.
  - Configured via `YOUTUBE_VIDEO_ID` at the top of `app.js` (currently set to `"0G0K9x9Pf7E"`, accepting either a YouTube video ID or full YouTube URL).

### Invisible QA Testing Shortcuts
- Hidden developer shortcuts (no visible UI indicators):
  - `Shift + W` or triple-clicking/tapping the pixel eyes sets `winStreak = 3` and jumps straight to **Scene 12**.
  - `Shift + L` sets `failStreak = 3` and jumps straight to **Scene 10**.

---

## 4. File Architecture
- `index.html`: Single-page document structure, persistent SVG pixel eyes, narrative stage, UNO game stage, streak indicators, and maroon gift reveal overlay.
- `style.css`: Pure white visual system, UNO palette variables, responsive mobile/desktop layout, pixel-art eye animations, drag-and-drop card styles, and heart-to-fullscreen transition.
- `app.js`: Configuration (`YOUTUBE_VIDEO_ID`), scene state machine, pixel eye controller, PEMDAS exact solver & generator, pointer drag/tap-swap controller, and YouTube embed controller.
- `assets/cards/`: UNO card images (`{Red,Yellow,Green,Blue}_{1..9}.jpg`).
