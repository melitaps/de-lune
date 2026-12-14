/* ==========================================================================
   CONFIG — Paste your YouTube video ID or full YouTube link below!
   Examples:
     const YOUTUBE_VIDEO_ID = "dQw4w9WgXcQ";
     const YOUTUBE_VIDEO_ID = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
     const YOUTUBE_VIDEO_ID = "https://youtu.be/dQw4w9WgXcQ";
   ========================================================================== */
const YOUTUBE_VIDEO_ID = "0G0K9x9Pf7E";

/* ==========================================================================
   Constants & Narrative Copy
   ========================================================================== */
const UNO_COLORS = ["Red", "Yellow", "Green", "Blue"];
const OPERATORS = ["+", "-", "*", "/"];
const OP_DISPLAY = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷",
};

const INTRO_SCENES = {
  1: "Hi. You have come here. That means someone that love you has given you an access to this web.",
  2: "She has a gift for you. She wanted to thank you for setting up the AI Agent and teaching her vibe-coding.",
  3: "But before that, you must beat me in a game.",
  4: "It's an mathematic game, where three Uno Cards will be randomize and you must make a math operation to get the number 24.",
  5: "You have to win three times consecutively to unlock the gift.",
  6: "But if you fail three times consecutively instead, you will NEVER be able to open the gift.",
};

/* ==========================================================================
   Application State
   ========================================================================== */
const state = {
  scene: "1",
  winStreak: 0,
  failStreak: 0,
  cards: [], // [{ color: "Red", value: 7 }, ...]
  operators: [null, null], // [op1, op2]
  lastTrioKey: "",
  selectedCardIndex: null,
  lastFeedback: null, // { expression, resultText, correct }
  giftOpened: false,
};

/* ==========================================================================
   DOM References
   ========================================================================== */
const dom = {
  pixelEyes: document.getElementById("pixel-eyes"),
  irisLeft: document.getElementById("iris-left"),
  irisRight: document.getElementById("iris-right"),

  narrativeView: document.getElementById("narrative-view"),
  narrativeHitbox: document.getElementById("narrative-hitbox"),
  narrativeText: document.getElementById("narrative-text"),
  narrativeSubtext: document.getElementById("narrative-subtext"),
  narrativeActions: document.getElementById("narrative-actions"),
  tapHint: document.getElementById("tap-hint"),

  gameView: document.getElementById("game-view"),
  winPips: document.getElementById("win-pips"),
  failPips: document.getElementById("fail-pips"),
  deckStage: document.getElementById("deck-stage"),
  unoDeckBtn: document.getElementById("uno-deck-btn"),
  boardStage: document.getElementById("board-stage"),
  boardHint: document.getElementById("board-hint"),
  cardSlots: Array.from(document.querySelectorAll(".card-slot")),
  opSlots: [
    document.getElementById("op-slot-0"),
    document.getElementById("op-slot-1"),
  ],
  equationPreview: document.getElementById("equation-preview"),
  opButtons: Array.from(document.querySelectorAll(".op-btn")),
  submitBtn: document.getElementById("submit-btn"),

  giftView: document.getElementById("gift-view"),
  heartBtn: document.getElementById("heart-btn"),
  maroonOverlay: document.getElementById("maroon-overlay"),
  heartZoomCircle: document.getElementById("heart-zoom-circle"),
  videoStage: document.getElementById("video-stage"),
  videoFrameWrap: document.getElementById("video-frame-wrap"),
  videoFallbackNote: document.getElementById("video-fallback-note"),
};

/* ==========================================================================
   Persistent Pixel-Art Siberian Husky Head Controller
   ========================================================================== */
const EyeController = (() => {
  let blinkTimer = null;
  let mood = "neutral";

  function setMood(nextMood) {
    mood = nextMood;
    dom.pixelEyes.setAttribute("data-mood", nextMood);
    react();
  }

  function react() {
    dom.pixelEyes.classList.remove("is-reacting");
    void dom.pixelEyes.offsetWidth;
    dom.pixelEyes.classList.add("is-reacting");
    setTimeout(() => {
      dom.pixelEyes.classList.remove("is-reacting");
    }, 280);
  }

  function setGaze(dx, dy) {
    const transform = `translate(${dx}px, ${dy}px)`;
    dom.irisLeft.style.transform = transform;
    dom.irisRight.style.transform = transform;
  }

  function triggerBlink(allowDouble = true) {
    if (mood === "happy") return;
    dom.pixelEyes.classList.add("is-blinking");
    setTimeout(() => {
      dom.pixelEyes.classList.remove("is-blinking");
      if (allowDouble && Math.random() < 0.22) {
        setTimeout(() => triggerBlink(false), 140);
      }
    }, 135);
  }

  function scheduleBlink() {
    clearTimeout(blinkTimer);
    const delay = 2600 + Math.random() * 2800;
    blinkTimer = setTimeout(() => {
      triggerBlink(true);
      scheduleBlink();
    }, delay);
  }

  function init() {
    scheduleBlink();

    window.addEventListener(
      "pointermove",
      (event) => {
        if (mood === "happy" || state.giftOpened) return;
        const rect = dom.pixelEyes.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const rawDx = (event.clientX - cx) / (window.innerWidth * 0.35);
        const rawDy = (event.clientY - cy) / (window.innerHeight * 0.35);
        const dx = Math.round(Math.max(-1, Math.min(1, rawDx)));
        const dy = Math.round(Math.max(-1, Math.min(1, rawDy)));
        setGaze(dx, dy);
      },
      { passive: true }
    );
  }

  return { init, setMood, react, setGaze };
})();

/* ==========================================================================
   Exact Rational PEMDAS Math Engine & Solvability Checker
   ========================================================================== */
function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function makeRational(num, den = 1) {
  if (den === 0) return null;
  if (num === 0) return { num: 0, den: 1 };
  const sign = den < 0 ? -1 : 1;
  const g = gcd(num, den);
  return {
    num: (sign * num) / g,
    den: Math.abs(den) / g,
  };
}

function applyRationalOp(left, op, right) {
  if (!left || !right) return null;
  switch (op) {
    case "+":
      return makeRational(
        left.num * right.den + right.num * left.den,
        left.den * right.den
      );
    case "-":
      return makeRational(
        left.num * right.den - right.num * left.den,
        left.den * right.den
      );
    case "*":
      return makeRational(left.num * right.num, left.den * right.den);
    case "/":
      if (right.num === 0) return null;
      return makeRational(left.num * right.den, left.den * right.num);
    default:
      return null;
  }
}

/**
 * Evaluates a op1 b op2 c using strict PEMDAS order of operations.
 * Returns a reduced rational { num, den } or null if division by zero occurs.
 */
function evaluatePemdas(aNum, op1, bNum, op2, cNum) {
  const a = makeRational(aNum, 1);
  const b = makeRational(bNum, 1);
  const c = makeRational(cNum, 1);

  const isHigh = (op) => op === "*" || op === "/";

  if (isHigh(op2) && !isHigh(op1)) {
    const right = applyRationalOp(b, op2, c);
    return applyRationalOp(a, op1, right);
  }

  const left = applyRationalOp(a, op1, b);
  return applyRationalOp(left, op2, c);
}

function isTwentyFour(rational) {
  return Boolean(rational && rational.den === 1 && rational.num === 24);
}

function formatRational(rational) {
  if (!rational) return "undefined";
  if (rational.den === 1) return String(rational.num);
  const approx = rational.num / rational.den;
  return Number.isInteger(approx) ? String(approx) : approx.toFixed(2).replace(/\.?0+$/, "");
}

function getPermutations3(arr) {
  const [a, b, c] = arr;
  return [
    [a, b, c],
    [a, c, b],
    [b, a, c],
    [b, c, a],
    [c, a, b],
    [c, b, a],
  ];
}

function isSolvableTrio(numbers) {
  const perms = getPermutations3(numbers);
  for (const [x, y, z] of perms) {
    for (const op1 of OPERATORS) {
      for (const op2 of OPERATORS) {
        if (isTwentyFour(evaluatePemdas(x, op1, y, op2, z))) {
          return true;
        }
      }
    }
  }
  return false;
}

function generateSolvableUnoHand() {
  for (let attempt = 0; attempt < 500; attempt++) {
    const nums = [
      1 + Math.floor(Math.random() * 9),
      1 + Math.floor(Math.random() * 9),
      1 + Math.floor(Math.random() * 9),
    ];
    const key = [...nums].sort((a, b) => a - b).join("-");
    if (key === state.lastTrioKey && attempt < 400) continue;

    if (isSolvableTrio(nums)) {
      state.lastTrioKey = key;
      return nums.map((value) => ({
        color: UNO_COLORS[Math.floor(Math.random() * UNO_COLORS.length)],
        value,
      }));
    }
  }

  // Deterministic fallback (guaranteed solvable: 3 × 8 × 1 = 24)
  return [
    { color: "Red", value: 3 },
    { color: "Blue", value: 8 },
    { color: "Green", value: 1 },
  ];
}

/* ==========================================================================
   YouTube ID Extractor
   ========================================================================== */
function extractYouTubeId(rawValue) {
  if (!rawValue || typeof rawValue !== "string") return null;
  const trimmed = rawValue.trim();
  if (!trimmed || trimmed.includes("PASTE_YOUR")) return null;

  // Plain 11-char ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    if (url.hostname.includes("youtu.be")) {
      const id = url.pathname.replace("/", "").slice(0, 11);
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    const vParam = url.searchParams.get("v");
    if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
      return vParam;
    }
    const pathMatch = url.pathname.match(/\/(embed|shorts|live)\/([a-zA-Z0-9_-]{11})/);
    if (pathMatch) {
      return pathMatch[2];
    }
  } catch {
    return null;
  }

  return null;
}

/* ==========================================================================
   Scene Router & Rendering
   ========================================================================== */
function showOnlyView(viewName) {
  dom.narrativeView.classList.toggle("hidden", viewName !== "narrative");
  dom.gameView.classList.toggle("hidden", viewName !== "game");
  dom.giftView.classList.toggle("hidden", viewName !== "gift");
}

function animateNarrativeUpdate() {
  dom.narrativeView.classList.remove("fade-in-up");
  void dom.narrativeView.offsetWidth;
  dom.narrativeView.classList.add("fade-in-up");
}

function createButton(label, className, onClick) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = `btn ${className}`.trim();
  btn.textContent = label;
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    onClick(btn);
  });
  return btn;
}

function goToScene(sceneId) {
  state.scene = String(sceneId);
  document.body.setAttribute("data-scene", state.scene);

  // Reset narrative hitbox click handler by default
  dom.narrativeHitbox.onclick = null;
  dom.narrativeHitbox.classList.remove("is-clickable");
  dom.narrativeSubtext.textContent = "";
  dom.narrativeSubtext.classList.add("hidden");
  dom.narrativeActions.innerHTML = "";
  dom.tapHint.classList.add("hidden");

  // Intro Scenes 1–6
  if (INTRO_SCENES[state.scene]) {
    const numericScene = Number(state.scene);
    showOnlyView("narrative");
    EyeController.setMood("neutral");
    dom.narrativeText.textContent = INTRO_SCENES[state.scene];

    const advance = () => goToScene(numericScene + 1);
    dom.narrativeHitbox.classList.add("is-clickable");
    dom.narrativeHitbox.onclick = advance;

    dom.narrativeActions.appendChild(
      createButton("Next", "btn-primary", advance)
    );
    dom.tapHint.classList.remove("hidden");
    animateNarrativeUpdate();
    return;
  }

  switch (state.scene) {
    case "7": {
      showOnlyView("narrative");
      EyeController.setMood("neutral");
      dom.narrativeText.textContent = "Are you ready?";

      const yesBtn = createButton("Yes", "btn-yes", () => {
        state.winStreak = 0;
        state.failStreak = 0;
        goToScene("8");
      });

      const noBtn = createButton("No", "btn-no", (btn) => {
        btn.classList.add("is-vanishing");
        EyeController.react();
        setTimeout(() => {
          btn.remove();
        }, 280);
      });

      dom.narrativeActions.appendChild(yesBtn);
      dom.narrativeActions.appendChild(noBtn);
      animateNarrativeUpdate();
      break;
    }

    case "8": {
      showOnlyView("game");
      EyeController.setMood("neutral");
      setupScene8Round();
      break;
    }

    case "9A": {
      showOnlyView("narrative");
      EyeController.setMood("happy");
      const remaining = 3 - state.winStreak;
      dom.narrativeText.textContent = `Correct! ${remaining} more to win.`;
      if (state.lastFeedback) {
        dom.narrativeSubtext.textContent = `${state.lastFeedback.expression} = 24`;
        dom.narrativeSubtext.classList.remove("hidden");
      }

      const nextRound = () => goToScene("8");
      dom.narrativeHitbox.classList.add("is-clickable");
      dom.narrativeHitbox.onclick = nextRound;
      dom.narrativeActions.appendChild(
        createButton("Draw Next Round", "btn-primary", nextRound)
      );
      animateNarrativeUpdate();
      break;
    }

    case "9B": {
      showOnlyView("narrative");
      EyeController.setMood("sad");
      const remaining = 3 - state.failStreak;
      dom.narrativeText.textContent = `False. ${remaining} more to say goodbye.`;
      if (state.lastFeedback) {
        dom.narrativeSubtext.textContent = `${state.lastFeedback.expression} = ${state.lastFeedback.resultText}`;
        dom.narrativeSubtext.classList.remove("hidden");
      }

      const nextRound = () => goToScene("8");
      dom.narrativeHitbox.classList.add("is-clickable");
      dom.narrativeHitbox.onclick = nextRound;
      dom.narrativeActions.appendChild(
        createButton("Draw Next Round", "btn-primary", nextRound)
      );
      animateNarrativeUpdate();
      break;
    }

    case "10": {
      showOnlyView("narrative");
      EyeController.setMood("sad");
      dom.narrativeText.textContent = "you have failed. Want to try again?";

      dom.narrativeActions.appendChild(
        createButton("Yes", "btn-yes", () => goToScene("7"))
      );
      dom.narrativeActions.appendChild(
        createButton("No", "btn-no", () => goToScene("11"))
      );
      animateNarrativeUpdate();
      break;
    }

    case "11": {
      showOnlyView("narrative");
      EyeController.setMood("sad");
      dom.narrativeText.textContent = "Give up already?";

      dom.narrativeActions.appendChild(
        createButton("No", "btn-primary", () => goToScene("7"))
      );
      animateNarrativeUpdate();
      break;
    }

    case "12": {
      showOnlyView("narrative");
      EyeController.setMood("happy");
      dom.narrativeText.textContent =
        "Congratulations. You have won. Just like how you won her heart, over and over again.";

      const toGift = () => goToScene("13");
      dom.narrativeHitbox.classList.add("is-clickable");
      dom.narrativeHitbox.onclick = toGift;
      dom.narrativeActions.appendChild(
        createButton("Continue", "btn-primary", toGift)
      );
      animateNarrativeUpdate();
      break;
    }

    case "13": {
      showOnlyView("gift");
      EyeController.setMood("happy");
      break;
    }

    default:
      break;
  }
}

/* ==========================================================================
   Scene 8 — UNO "Make 24" Logic & Board UI
   ========================================================================== */
function updateStreakPips() {
  const winDots = dom.winPips.querySelectorAll(".pip");
  const failDots = dom.failPips.querySelectorAll(".pip");

  winDots.forEach((pip, idx) => {
    pip.classList.toggle("is-active", idx < state.winStreak);
  });
  failDots.forEach((pip, idx) => {
    pip.classList.toggle("is-active", idx < state.failStreak);
  });
}

function setupScene8Round() {
  state.cards = [];
  state.operators = [null, null];
  state.selectedCardIndex = null;
  state.lastFeedback = null;

  updateStreakPips();
  dom.deckStage.classList.remove("hidden");
  dom.boardStage.classList.add("hidden");
  dom.boardHint.innerHTML = "Drag or tap cards to reorder &bull; Make <strong>24</strong>";
  renderOperatorSlots();
  updateEquationPreview();
}

function dealCardsFromDeck() {
  state.cards = generateSolvableUnoHand();
  state.operators = [null, null];
  state.selectedCardIndex = null;

  dom.deckStage.classList.add("hidden");
  dom.boardStage.classList.remove("hidden");

  EyeController.setMood("thinking");
  EyeController.react();

  renderCards(true);
  renderOperatorSlots();
  updateEquationPreview();
}

function createCardElement(card, slotIndex, animateDeal) {
  const cardEl = document.createElement("div");
  cardEl.className = "uno-card";
  cardEl.setAttribute("role", "button");
  cardEl.setAttribute("tabindex", "0");
  cardEl.setAttribute("aria-label", `${card.color} ${card.value}`);
  cardEl.dataset.slotIndex = String(slotIndex);

  if (state.selectedCardIndex === slotIndex) {
    cardEl.classList.add("is-selected");
  }

  if (animateDeal) {
    cardEl.classList.add("is-dealing");
    cardEl.style.animationDelay = `${slotIndex * 90}ms`;
  }

  const img = document.createElement("img");
  img.src = `assets/cards/${card.color}_${card.value}.jpg`;
  img.alt = `${card.color} UNO card ${card.value}`;
  img.draggable = false;

  img.addEventListener("error", () => {
    img.remove();
    const fallback = document.createElement("div");
    fallback.className = "uno-card-fallback";
    fallback.dataset.color = card.color;
    fallback.textContent = String(card.value);
    cardEl.appendChild(fallback);
  });

  cardEl.appendChild(img);
  attachCardInteractions(cardEl, slotIndex);
  return cardEl;
}

function renderCards(animateDeal = false) {
  dom.cardSlots.forEach((slotEl, index) => {
    slotEl.innerHTML = "";
    const card = state.cards[index];
    if (card) {
      slotEl.appendChild(createCardElement(card, index, animateDeal));
    }
  });
}

function swapCards(indexA, indexB) {
  if (indexA === indexB) return;
  const temp = state.cards[indexA];
  state.cards[indexA] = state.cards[indexB];
  state.cards[indexB] = temp;
  state.selectedCardIndex = null;
  dom.boardHint.innerHTML = "Drag or tap cards to reorder &bull; Make <strong>24</strong>";
  renderCards(false);
  updateEquationPreview();
  EyeController.react();
}

function handleCardTap(slotIndex) {
  if (state.selectedCardIndex === null) {
    state.selectedCardIndex = slotIndex;
    dom.boardHint.textContent = "Tap another card to swap (or tap again to cancel)";
    renderCards(false);
    return;
  }

  if (state.selectedCardIndex === slotIndex) {
    state.selectedCardIndex = null;
    dom.boardHint.innerHTML = "Drag or tap cards to reorder &bull; Make <strong>24</strong>";
    renderCards(false);
    return;
  }

  swapCards(state.selectedCardIndex, slotIndex);
}

/* ==========================================================================
   Pointer Drag-and-Drop + Tap-to-Swap Fallback
   ========================================================================== */
function attachCardInteractions(cardEl, slotIndex) {
  cardEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleCardTap(slotIndex);
    } else if (e.key === "ArrowLeft" && slotIndex > 0) {
      e.preventDefault();
      swapCards(slotIndex, slotIndex - 1);
    } else if (e.key === "ArrowRight" && slotIndex < 2) {
      e.preventDefault();
      swapCards(slotIndex, slotIndex + 1);
    }
  });

  cardEl.addEventListener("pointerdown", (startEvent) => {
    if (startEvent.button !== 0 && startEvent.pointerType === "mouse") return;

    const startX = startEvent.clientX;
    const startY = startEvent.clientY;
    let isDragging = false;
    let ghostEl = null;
    let hoveredSlotIndex = null;

    cardEl.setPointerCapture(startEvent.pointerId);

    const findSlotAtPoint = (x, y) => {
      for (let i = 0; i < dom.cardSlots.length; i++) {
        const rect = dom.cardSlots[i].getBoundingClientRect();
        if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
          return i;
        }
      }
      return null;
    };

    const clearDropHighlights = () => {
      dom.cardSlots.forEach((slot) => slot.classList.remove("is-drop-target"));
    };

    const cleanup = () => {
      cardEl.removeEventListener("pointermove", onPointerMove);
      cardEl.removeEventListener("pointerup", onPointerUp);
      cardEl.removeEventListener("pointercancel", onPointerCancel);
      cardEl.classList.remove("is-dragging-source");
      clearDropHighlights();
      if (ghostEl) {
        ghostEl.remove();
        ghostEl = null;
      }
    };

    const onPointerMove = (moveEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;

      if (!isDragging && Math.hypot(dx, dy) > 7) {
        isDragging = true;
        state.selectedCardIndex = null;

        const rect = cardEl.getBoundingClientRect();
        ghostEl = cardEl.cloneNode(true);
        ghostEl.classList.remove("is-selected", "is-dealing");
        ghostEl.classList.add("drag-ghost");
        ghostEl.style.width = `${rect.width}px`;
        ghostEl.style.height = `${rect.height}px`;
        document.body.appendChild(ghostEl);

        cardEl.classList.add("is-dragging-source");
      }

      if (isDragging && ghostEl) {
        ghostEl.style.left = `${moveEvent.clientX}px`;
        ghostEl.style.top = `${moveEvent.clientY}px`;

        hoveredSlotIndex = findSlotAtPoint(moveEvent.clientX, moveEvent.clientY);
        clearDropHighlights();
        if (hoveredSlotIndex !== null && hoveredSlotIndex !== slotIndex) {
          dom.cardSlots[hoveredSlotIndex].classList.add("is-drop-target");
        }
      }
    };

    const onPointerUp = (upEvent) => {
      const targetIndex = isDragging
        ? findSlotAtPoint(upEvent.clientX, upEvent.clientY)
        : null;
      cleanup();

      if (isDragging) {
        if (targetIndex !== null && targetIndex !== slotIndex) {
          swapCards(slotIndex, targetIndex);
        }
      } else {
        handleCardTap(slotIndex);
      }
    };

    const onPointerCancel = () => {
      cleanup();
    };

    cardEl.addEventListener("pointermove", onPointerMove);
    cardEl.addEventListener("pointerup", onPointerUp);
    cardEl.addEventListener("pointercancel", onPointerCancel);
  });
}

/* ==========================================================================
   Operator Slots & Equation Submission
   ========================================================================== */
function renderOperatorSlots() {
  dom.opSlots.forEach((slotEl, idx) => {
    const op = state.operators[idx];
    if (op) {
      slotEl.textContent = OP_DISPLAY[op];
      slotEl.dataset.op = op;
      slotEl.classList.add("is-filled");
    } else {
      slotEl.textContent = "?";
      delete slotEl.dataset.op;
      slotEl.classList.remove("is-filled");
    }
  });
}

function updateEquationPreview() {
  if (state.cards.length !== 3) {
    dom.equationPreview.textContent = "";
    dom.submitBtn.disabled = true;
    return;
  }

  const c0 = state.cards[0].value;
  const c1 = state.cards[1].value;
  const c2 = state.cards[2].value;
  const op1 = state.operators[0] ? OP_DISPLAY[state.operators[0]] : "?";
  const op2 = state.operators[1] ? OP_DISPLAY[state.operators[1]] : "?";

  dom.equationPreview.textContent = `${c0} ${op1} ${c1} ${op2} ${c2}`;
  dom.submitBtn.disabled = !(state.operators[0] && state.operators[1]);
}

function placeOperator(op) {
  const emptyIndex = state.operators.findIndex((item) => item === null);
  if (emptyIndex === -1) {
    // Both slots filled; gently shake slots to signal clicking a slot clears it
    dom.opSlots.forEach((slot) => {
      slot.classList.remove("is-shake");
      void slot.offsetWidth;
      slot.classList.add("is-shake");
    });
    return;
  }

  state.operators[emptyIndex] = op;
  renderOperatorSlots();
  updateEquationPreview();
}

function clearOperatorSlot(slotIndex) {
  if (!state.operators[slotIndex]) return;
  state.operators[slotIndex] = null;
  renderOperatorSlots();
  updateEquationPreview();
}

function submitEquation() {
  if (state.cards.length !== 3 || !state.operators[0] || !state.operators[1]) {
    return;
  }

  const a = state.cards[0].value;
  const b = state.cards[1].value;
  const c = state.cards[2].value;
  const op1 = state.operators[0];
  const op2 = state.operators[1];

  const result = evaluatePemdas(a, op1, b, op2, c);
  const expr = `${a} ${OP_DISPLAY[op1]} ${b} ${OP_DISPLAY[op2]} ${c}`;
  const correct = isTwentyFour(result);

  state.lastFeedback = {
    expression: expr,
    resultText: formatRational(result),
    correct,
  };

  if (correct) {
    state.winStreak += 1;
    state.failStreak = 0;
    if (state.winStreak >= 3) {
      goToScene("12");
    } else {
      goToScene("9A");
    }
  } else {
    state.failStreak += 1;
    state.winStreak = 0;
    if (state.failStreak >= 3) {
      goToScene("10");
    } else {
      goToScene("9B");
    }
  }
}

/* ==========================================================================
   Scene 13 — Maroon Heart Takeover & YouTube Embed
   ========================================================================== */
function openGiftHeart() {
  if (state.giftOpened) return;
  state.giftOpened = true;

  const rect = dom.heartBtn.getBoundingClientRect();
  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;

  // Calculate scale needed so the solid inner core of the 152x138 heart covers the entire viewport
  const maxDist = Math.max(
    Math.hypot(originX, originY),
    Math.hypot(window.innerWidth - originX, originY),
    Math.hypot(originX, window.innerHeight - originY),
    Math.hypot(window.innerWidth - originX, window.innerHeight - originY)
  );
  const targetScale = Math.ceil((maxDist * 2) / 55) + 4;

  dom.heartZoomCircle.style.left = `${originX}px`;
  dom.heartZoomCircle.style.top = `${originY}px`;
  dom.heartZoomCircle.style.transform = "translate(-50%, -50%) scale(1)";

  dom.heartBtn.style.opacity = "0";
  dom.maroonOverlay.classList.remove("hidden");
  dom.maroonOverlay.setAttribute("aria-hidden", "false");
  document.body.classList.add("is-maroon-taken");

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      dom.heartZoomCircle.style.transform = `translate(-50%, -50%) scale(${targetScale})`;
    });
  });

  // Reveal YouTube player once the maroon heart finishes expanding to fill the viewport
  setTimeout(() => {
    document.body.style.backgroundColor = "#800000";
    dom.videoStage.classList.remove("hidden");

    const videoId = extractYouTubeId(YOUTUBE_VIDEO_ID);
    dom.videoFrameWrap.innerHTML = "";

    if (videoId) {
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.youtube.com/embed/${videoId}?rel=0&playsinline=1`;
      iframe.title = "Your Gift Video";
      iframe.setAttribute(
        "allow",
        "autoplay; encrypted-media; picture-in-picture"
      );
      iframe.setAttribute("allowfullscreen", "");
      iframe.allowFullscreen = true;
      dom.videoFrameWrap.appendChild(iframe);
      dom.videoFallbackNote.classList.add("hidden");
    } else {
      dom.videoFallbackNote.innerHTML =
        'Paste your YouTube link or video ID into <code>YOUTUBE_VIDEO_ID</code> at the top of <code>app.js</code> to load your gift video here.';
      dom.videoFallbackNote.classList.remove("hidden");
    }

    requestAnimationFrame(() => {
      dom.videoStage.classList.add("is-visible");
    });
  }, 950);
}

/* ==========================================================================
   Event Wiring & Initialization
   ========================================================================== */
function init() {
  EyeController.init();

  dom.unoDeckBtn.addEventListener("click", dealCardsFromDeck);

  dom.opButtons.forEach((btn) => {
    btn.addEventListener("click", () => placeOperator(btn.dataset.op));
  });

  dom.opSlots.forEach((slot, idx) => {
    slot.addEventListener("click", () => clearOperatorSlot(idx));
  });

  dom.submitBtn.addEventListener("click", submitEquation);
  dom.heartBtn.addEventListener("click", openGiftHeart);

  // Invisible QA shortcuts: Shift+W (or triple-click pixel eyes) -> Win (Scene 12), Shift+L -> Lose (Scene 10)
  const triggerWinSkip = () => {
    if (state.giftOpened) return;
    state.winStreak = 3;
    state.failStreak = 0;
    goToScene("12");
  };

  const triggerLoseSkip = () => {
    if (state.giftOpened) return;
    state.failStreak = 3;
    state.winStreak = 0;
    goToScene("10");
  };

  let eyeTapCount = 0;
  let eyeTapTimer = null;
  dom.pixelEyes.addEventListener("click", () => {
    eyeTapCount += 1;
    clearTimeout(eyeTapTimer);
    if (eyeTapCount >= 3) {
      eyeTapCount = 0;
      triggerWinSkip();
      return;
    }
    eyeTapTimer = setTimeout(() => {
      eyeTapCount = 0;
    }, 550);
  });

  // Keyboard support for advancing narrative scenes & invisible QA shortcuts
  window.addEventListener("keydown", (e) => {
    if (e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const key = e.key.toLowerCase();
      if (key === "w") {
        e.preventDefault();
        triggerWinSkip();
        return;
      }
      if (key === "l") {
        e.preventDefault();
        triggerLoseSkip();
        return;
      }
    }

    if (e.key !== "Enter" && e.key !== " ") return;
    if (
      document.activeElement &&
      document.activeElement.tagName === "BUTTON"
    ) {
      return;
    }

    if (INTRO_SCENES[state.scene]) {
      e.preventDefault();
      goToScene(Number(state.scene) + 1);
    } else if (state.scene === "9A" || state.scene === "9B") {
      e.preventDefault();
      goToScene("8");
    } else if (state.scene === "12") {
      e.preventDefault();
      goToScene("13");
    }
  });

  goToScene("1");
}

init();
