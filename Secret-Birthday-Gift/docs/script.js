/* ───
   Project: Love & Panda Secret Birthday Gift
   Author: @saklin_01
─── */

/* ─── SITE CONFIGURATION (EDITABLE VIA ADMIN PANEL) ─── */
const CONFIG_STORAGE_KEY = "pandaLoveAdminConfig_v1";

const DEFAULT_SITE_CONFIG = {
  lockEnabled: true,
  unlockDateTime: "2026-12-14T00:00",
  lockMessage: "Unaku oru surprise iruku, un birthday ku na inga iruka mattan athan intha surprise. I love you Kaviya 💖",
  lockNote: "✨ The surprise unlocks automatically at the scheduled time ✨",
  passcode: "1412",
  adminPin: "1412",
  images: {
    dronePhoto: (typeof window !== "undefined" && window.PHOTO_SRC) ? window.PHOTO_SRC : "",
    ask: "assets/shinchan-birthday.png",
    typing: "assets/panda_love_1.png",
    wrong: "assets/panda_love_5.png",
    dance: "assets/panda-clapping.gif",
    pleading: "assets/shinchan-pleading.gif",
    excited: "assets/shinchan-excited.gif",
    gift: "assets/shinchan-gift.gif",
    memories: "assets/panda_love_3.png",
    cake: "assets/shinchan-birthday.png",
    letter: "assets/panda_love_2.png",
    allDone: "assets/panda_love_4.png",
    letterPolaroid: "assets/panda_love_2.png",
    memory1: "assets/memory1.jpg",
    memory2: "assets/memory2.jpg",
    memory3: "assets/memory3.jpg",
    memory4: "assets/memory4.jpg",
    memory5: "assets/memory5.jpg"
  },
  memoryCaptions: [
    "Always Smiling 💖",
    "My Favorite Picture 🌸",
    "Together Forever 🐼",
    "Sweetest Memories 💗",
    "Us & Forever ❤️"
  ],
  loveLetter: {
    headline: "Happy birthday to my favourite\nperson! ❤️",
    p1: "I hope this year brings you everything you've been wishing for and so much more. Thank you for making my days happier, my bad days easier, and my life a little more beautiful just by being in it. 🥺💖",
    p2: "I'm so lucky to have you, and I can't wait to make a million more memories with you. Here's to you, your dreams, and all the happiness you deserve.",
    closing: "Happy birthday, my love. I love you more than you know. 🫶🏻🎂❤️"
  },
  finalLetter: {
    promptTitle: "One More Thing...",
    promptMessage: "By Kamesh ❤️\n\nI have to tell you one thing. After that, I won't disturb you. Are you okay with opening the letter?",
    heading: "A Letter From Kamesh ❤️",
    body: "Kamesh Kaviya,\n\nUnmaiya yennamo unkitta pesa thairiyam illa na.\nAna wait panna en birthday nee yedhachu pesuviya nu na nenachan.\nAdhu thappu.\n\nUnaku ennaika enna manichidanum nu thonuchu.\nNamma kitta naraya iruku pesa, ana pesi enna aaga pothu?\n\nEn life-la na onnum illa nu solla maaten.\nNa nalla iruka, nee nalla irukanum nu nambura.\n\nNee enna manichitta, like oru button iruku.\nAtha mattum press pannu.\n\nAdhukkapram na unkita inimey epavum disturb panna matta.\nPesa try panna matta.\n\nNee ennaika pesanum nu thonuchi na pesu.\n\nI am last waiting for my Kaviya.\n\nBye.\nI love forever ❤️",
    sign: "— Kamesh 🐼"
  }
};

function cloneDefaultConfig() {
  return JSON.parse(JSON.stringify(DEFAULT_SITE_CONFIG));
}

function mergeSiteConfig(base, extra) {
  if (!extra || typeof extra !== "object") return base;
  return {
    ...base,
    ...extra,
    images: { ...base.images, ...(extra.images || {}) },
    memoryCaptions: Array.isArray(extra.memoryCaptions) && extra.memoryCaptions.length === 5
      ? extra.memoryCaptions
      : base.memoryCaptions,
    loveLetter: { ...base.loveLetter, ...(extra.loveLetter || {}) },
    finalLetter: { ...base.finalLetter, ...(extra.finalLetter || {}) }
  };
}

function loadSiteConfig() {
  let cfg = cloneDefaultConfig();
  if (typeof window !== "undefined" && window.SITE_CONFIG_OVERRIDE) {
    cfg = mergeSiteConfig(cfg, window.SITE_CONFIG_OVERRIDE);
  }
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return cfg;
    return mergeSiteConfig(cfg, JSON.parse(raw));
  } catch (err) {
    console.warn("Could not load saved config, using defaults:", err);
    return cfg;
  }
}

let siteConfig = loadSiteConfig();

/* ─── CLOCK DIAL TICKS & NUMERALS ─── */
(function initClockFace() {
  const tg = document.getElementById('clock-ticks');
  if (tg) {
    for (let i = 0; i < 60; i++) {
      const ang = (i * 6) * Math.PI / 180;
      const isMajor = (i % 5 === 0);
      const r1 = 126, r2 = isMajor ? 116 : 121;
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', 140 + r1 * Math.sin(ang));
      line.setAttribute('y1', 140 - r1 * Math.cos(ang));
      line.setAttribute('x2', 140 + r2 * Math.sin(ang));
      line.setAttribute('y2', 140 - r2 * Math.cos(ang));
      line.setAttribute('stroke-width', isMajor ? '1.8' : '0.8');
      line.setAttribute('opacity', isMajor ? '0.9' : '0.45');
      tg.appendChild(line);
    }
  }

  const ng = document.getElementById('clock-numerals');
  if (ng) {
    const nums = ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
    nums.forEach((num, idx) => {
      const ang = (idx * 30) * Math.PI / 180;
      const r = 100;
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      t.setAttribute('x', 140 + r * Math.sin(ang));
      t.setAttribute('y', 140 - r * Math.cos(ang));
      t.textContent = num;
      ng.appendChild(t);
    });
  }
})();

/* ─── AUDIO MUTED (PER USER REQUEST) ─── */
function playTick() {}
function playKeyClick() {}
function playMidnightChime() {}

/* ─── ROMANTIC ROSE PETALS & HEARTLIGHT MOTES ─── */
(function createBackground() {
  const bg = document.getElementById('bg-ambient');
  if (!bg) return;
  for (let i = 0; i < 18; i++) {
    const m = document.createElement('div');
    m.className = 'candle-mote';
    const msz = Math.random() * 6 + 3;
    m.style.cssText = `width:${msz}px;height:${msz}px;left:${Math.random()*100}%;bottom:${Math.random()*25}%;--md:${Math.random()*5+6}s;--mdelay:-${Math.random()*6}s;`;
    bg.appendChild(m);
  }
  const colors = ['#e84a7f','#ff8aae','#c2185b','#ff6b9d'];
  for (let i = 0; i < 16; i++) {
    const p = document.createElement('div');
    p.className = 'petal';
    p.style.cssText = `left:${Math.random()*105}%;width:${Math.random()*12+10}px;height:${Math.random()*14+12}px;background:${colors[Math.floor(Math.random()*colors.length)]};--pd:${Math.random()*4+5}s;--pdelay:-${Math.random()*7}s;`;
    bg.appendChild(p);
  }
})();

/* ─── EMOTION-BASED PANDA ASSETS ─── */
const PANDA_EMOTIONS = {
  ask:      { src: siteConfig.images.ask,      label: "🐼 Waiting for you..." },
  typing:   { src: siteConfig.images.typing,   label: "🥰 Ooh, almost there!" },
  wrong:    { src: siteConfig.images.wrong,    label: "🥺 Oops! Wrong code!" },
  dance:    { src: siteConfig.images.dance,    label: "👏 Happy Panda!" },
  pleading: { src: siteConfig.images.pleading, label: "🥺 Please say YES!" },
  excited:  { src: siteConfig.images.excited,  label: "🥳 Super Excited!!" },
  gift:     { src: siteConfig.images.gift,     label: "🎁 Pick a heart box!" },
  memories: { src: siteConfig.images.memories, label: "📸 Our Sweet Memories!" },
  cake:     { src: siteConfig.images.cake,     label: "🎂 Make a Birthday Wish!" },
  letter:   { src: siteConfig.images.letter,   label: "💌 A Love Letter for You!" },
  allDone:  { src: siteConfig.images.allDone,  label: "💖 All Surprises Unlocked!" }
};

function applyPandaEmotion(imgEl, pillEl, wrapEl, emotionKey) {
  const emotion = PANDA_EMOTIONS[emotionKey];
  if (!emotion) return;
  if (imgEl && imgEl.getAttribute('src') !== emotion.src) {
    imgEl.src = emotion.src;
  }
  if (wrapEl) {
    wrapEl.classList.remove('emotion-pop');
    void wrapEl.offsetWidth;
    wrapEl.classList.add('emotion-pop');
  }
  if (pillEl) {
    pillEl.textContent = emotion.label;
    pillEl.classList.remove('pop');
    void pillEl.offsetWidth;
    pillEl.classList.add('pop');
  }
}

/* ─── PANDA PASSCODE VERIFICATION (4 DIGITS) ─── */
let TARGET_PASSCODE = siteConfig.passcode || "1412";
let enteredDigits = "";

function updateDateBoxes() {
  for (let i = 0; i < 4; i++) {
    const box = document.getElementById(`b${i}`);
    if (!box) continue;
    box.textContent = enteredDigits[i] || "";
    if (i === enteredDigits.length && enteredDigits.length < 4) {
      box.classList.add('active');
    } else {
      box.classList.remove('active');
    }
  }
}
updateDateBoxes();

function pressKey(num) {
  if (enteredDigits.length < 4) {
    enteredDigits += num;
    updateDateBoxes();
    const img = document.getElementById('panda-quiz-img');
    const pill = document.getElementById('quiz-emotion-pill');
    const box = document.getElementById('panda-quiz-box');
    if (enteredDigits.length > 0 && enteredDigits.length < 4) {
      applyPandaEmotion(img, pill, box, 'typing');
    }
    if (enteredDigits.length === 4) {
      setTimeout(submitBirthdayDate, 220);
    }
  }
}

function deleteDigit() {
  if (enteredDigits.length > 0) {
    enteredDigits = enteredDigits.slice(0, -1);
    updateDateBoxes();
    const img = document.getElementById('panda-quiz-img');
    const pill = document.getElementById('quiz-emotion-pill');
    const box = document.getElementById('panda-quiz-box');
    applyPandaEmotion(img, pill, box, enteredDigits.length === 0 ? 'ask' : 'typing');
  }
}

function submitBirthdayDate() {
  const img = document.getElementById('panda-quiz-img');
  const pill = document.getElementById('quiz-emotion-pill');
  const box = document.getElementById('panda-quiz-box');
  const txt = document.getElementById('quiz-text');
  const card = document.getElementById('quiz-card');
  const keypad = document.getElementById('keypad');
  const retryBtn = document.getElementById('retry-btn');

  if (enteredDigits.length < 4) {
    txt.textContent = "Please enter all 4 digits! ✨";
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');
    return;
  }

  if (enteredDigits === TARGET_PASSCODE) {
    const danceGif = document.getElementById('dance-gif');
    const surprisePill = document.getElementById('surprise-emotion-pill');
    const surpriseWrap = document.getElementById('surprise-panda-wrap');
    applyPandaEmotion(danceGif, surprisePill, surpriseWrap, 'dance');

    const archText = document.getElementById('arch-text-path');
    if (archText) archText.textContent = "I have made something for you";
    const textEl = document.querySelector('.arched-text');
    if (textEl) textEl.classList.remove('excited-mode');
    triggerTitleAnim('anim-wave-drop');

    const promptEl = document.getElementById('surprise-prompt');
    if (promptEl) {
      promptEl.style.display = 'block';
      promptEl.innerHTML = "Do you wanna see it ?";
      triggerElementAnim(promptEl, 'prompt-entrance-pop');
    }
    if (surpriseWrap) triggerElementAnim(surpriseWrap, 'gif-entrance-pop');

    const btnGroup = document.querySelector('.surprise-btn-group');
    if (btnGroup) {
      btnGroup.innerHTML = `
        <button id="btn-yes" class="pill-btn yes-btn" onclick="handleChoice('yes')">
          <span class="btn-shine-tr"></span>
          <span class="btn-label">YES 💖</span>
          <span class="btn-shine-bl"></span>
        </button>
        <button id="btn-no" class="pill-btn no-btn" onclick="handleChoice('no')">
          <span class="btn-shine-tr"></span>
          <span class="btn-label">NO 🥺</span>
          <span class="btn-shine-bl"></span>
        </button>
      `;
      triggerElementAnim(btnGroup, 'btn-entrance-bounce');
    }
    document.getElementById('quiz-screen').classList.remove('show');
    document.getElementById('quiz-screen').classList.add('hidden');
    const surpriseEl = document.getElementById('surprise-screen');
    if (surpriseEl) {
      surpriseEl.classList.remove('hidden-screen');
      surpriseEl.classList.add('show-screen');
    }
    launchConfetti();
  } else {
    applyPandaEmotion(img, pill, box, 'wrong');
    txt.textContent = "Oops! Wrong Passcode! Try again, cutie! 🥺";
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');
    keypad.classList.add('hidden-btn');
    retryBtn.classList.remove('hidden-btn');
  }
}

function resetQuiz() {
  enteredDigits = "";
  updateDateBoxes();
  const img = document.getElementById('panda-quiz-img');
  const pill = document.getElementById('quiz-emotion-pill');
  const box = document.getElementById('panda-quiz-box');
  const txt = document.getElementById('quiz-text');
  const keypad = document.getElementById('keypad');
  const retryBtn = document.getElementById('retry-btn');

  applyPandaEmotion(img, pill, box, 'ask');
  txt.textContent = "Enter the 4-digit secret passcode 💖";
  keypad.classList.remove('hidden-btn');
  retryBtn.classList.add('hidden-btn');
}

function triggerTitleAnim(animClass) {
  const svg = document.querySelector('.curved-title-svg');
  if (!svg) return;
  svg.classList.remove('anim-wave-drop', 'anim-excited-bounce');
  svg.style.animation = 'none';
  void svg.offsetWidth;
  svg.style.animation = '';
  svg.classList.add(animClass);
}

function triggerElementAnim(el, animClass) {
  if (!el) return;
  el.classList.remove(animClass);
  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = '';
  el.classList.add(animClass);
}

/* ─── SURPRISE CHOICE INTERACTION (EMOTION-DRIVEN PANDA GIFS) ─── */
function handleChoice(choice) {
  const danceGif = document.getElementById('dance-gif');
  const surprisePill = document.getElementById('surprise-emotion-pill');
  const danceWrap = document.getElementById('surprise-panda-wrap');

  if (choice === 'no') {
    applyPandaEmotion(danceGif, surprisePill, danceWrap, 'pleading');
    const promptEl = document.getElementById('surprise-prompt');
    if (promptEl) {
      promptEl.innerHTML = "Are you sure? 🥺 Please say YES! 💖";
      triggerElementAnim(promptEl, 'prompt-entrance-pop');
    }
    const noBtn = document.getElementById('btn-no');
    if (noBtn) {
      noBtn.style.animation = 'none';
      void noBtn.offsetWidth;
      noBtn.style.animation = 'cardShake 0.4s ease';
    }
    return;
  }

  const archText = document.getElementById('arch-text-path');
  if (archText) archText.textContent = "Are you really excited?";
  const textEl = document.querySelector('.arched-text');
  if (textEl) textEl.classList.add('excited-mode');
  triggerTitleAnim('anim-excited-bounce');

  applyPandaEmotion(danceGif, surprisePill, danceWrap, 'excited');
  if (danceWrap) triggerElementAnim(danceWrap, 'gif-entrance-pop');

  const promptEl = document.getElementById('surprise-prompt');
  if (promptEl) promptEl.style.display = 'none';

  const btnGroup = document.querySelector('.surprise-btn-group');
  if (btnGroup) {
    btnGroup.innerHTML = `
      <button class="pill-btn yes-btn" onclick="handleExcitedChoice()">
        <span class="btn-shine-tr"></span>
        <span class="btn-label">YES 💖</span>
        <span class="btn-shine-bl"></span>
      </button>
      <button class="pill-btn yes-btn" onclick="handleExcitedChoice()">
        <span class="btn-shine-tr"></span>
        <span class="btn-label">YES 🐼</span>
        <span class="btn-shine-bl"></span>
      </button>
    `;
    triggerElementAnim(btnGroup, 'btn-entrance-bounce');
  }
}

function handleExcitedChoice() {
  launchConfetti();
  const surpriseEl = document.getElementById('surprise-screen');
  const giftEl = document.getElementById('gift-screen');

  setTimeout(() => {
    if (surpriseEl) {
      surpriseEl.classList.remove('show-screen');
      surpriseEl.classList.add('hidden-screen');
    }
    if (giftEl) {
      giftEl.classList.remove('hidden-screen');
      giftEl.classList.add('show-screen');
      setGiftPandaEmotion('default');
      launchConfetti();
    }
  }, 400);
}

/* ─── GIFT SCREEN REACTIVE PANDA EMOTIONS ─── */
function setGiftPandaEmotion(state) {
  const img = document.getElementById('gift-panda-img');
  const pill = document.getElementById('gift-emotion-pill');
  const key = state === 'default' ? 'gift' : state;
  applyPandaEmotion(img, pill, null, key);
}

/* ─── CLOTHESLINE HANGING MEMORIES GALLERY ─── */
function openMemoriesModal() {
  launchConfetti();
  const modal = document.getElementById('memories-modal');
  if (modal) {
    modal.classList.remove('hidden');
    const container = document.getElementById('memories-board-container');
    if (container) {
      container.style.animation = 'none';
      void container.offsetWidth;
      container.style.animation = 'clotheslineDropIn 0.55s cubic-bezier(0.34, 1.35, 0.64, 1)';
    }
    const track = document.getElementById('clothesline-photos-track');
    if (track) track.scrollTo({ left: 0, behavior: 'smooth' });
  }
}

function closeMemoriesModal() {
  const modal = document.getElementById('memories-modal');
  if (modal) modal.classList.add('hidden');
}

function scrollClothesline(direction) {
  const track = document.getElementById('clothesline-photos-track');
  if (track) track.scrollBy({ left: 260 * direction, behavior: 'smooth' });
}

function focusHangingPhoto(el) {
  if (!el) return;
  launchConfetti();
  el.classList.add('active-sway');
  setTimeout(() => el.classList.remove('active-sway'), 1200);
}

/* ─── MAKE A WISH: REALISTIC LOVE CAKE, PANDA & SUSTAINED MIC BLOW (BOX 2) ─── */
const TOTAL_CANDLES = 7;
const MIC_BLOW_CONFIG = {
  CALIBRATION_MS: 420,
  MIN_RMS_THRESHOLD: 0.055,
  NOISE_MULTIPLIER: 2.35,
  SUSTAINED_MS: 280,
  COOLDOWN_MS: 450
};

let candleLitState = Array(TOTAL_CANDLES).fill(true);
let isWishMade = false;
let cakePreviousFocus = null;
let pandaClickLocked = false;
let pandaMessageIndex = 0;
const PANDA_BIRTHDAY_MESSAGES = [
  "Make a wish, Kaviya! 💖",
  "You are so loved! 🐼✨",
  "Blow the candles! 🎂",
  "Happy Birthday, cutie! 🎉"
];

let micStream = null;
let micAudioCtx = null;
let micAnalyser = null;
let micSource = null;
let micAnimFrame = null;
let micIsListening = false;
let micLastBlowAt = 0;

function getRemainingLitCount() {
  return candleLitState.filter(Boolean).length;
}

function setMicUIState(state, badgeLabel, statusMessage) {
  const badge = document.getElementById('mic-state-badge');
  const text = document.getElementById('mic-status-text');
  const meterWrap = document.getElementById('mic-meter-wrap');
  const meterBar = document.getElementById('mic-level-bar');
  const micBtn = document.getElementById('mic-blow-btn');

  if (badge) {
    badge.dataset.state = state;
    badge.textContent = badgeLabel;
  }
  if (text) text.textContent = statusMessage;

  if (meterWrap) {
    meterWrap.hidden = state !== 'listening';
  }
  if (meterBar && state !== 'listening') {
    meterBar.style.width = '0%';
  }

  if (micBtn) {
    micBtn.classList.toggle('is-listening', state === 'listening');
    micBtn.disabled = state === 'requesting';
    if (state === 'listening') {
      micBtn.textContent = '⏹ Stop Listening';
    } else if (state === 'requesting') {
      micBtn.textContent = '⏳ Requesting Mic...';
    } else {
      micBtn.textContent = '🎤 Blow Candles';
    }
  }
}

function openCakeModal() {
  cakePreviousFocus = document.activeElement;
  launchConfetti();
  resetCake();
  const modal = document.getElementById('cake-modal');
  if (modal) {
    modal.classList.remove('hidden');
    const closeBtn = document.getElementById('cake-close-btn');
    if (closeBtn) setTimeout(() => closeBtn.focus(), 60);
  }
}

function closeCakeModal() {
  stopMicBlowDetection(true);
  const modal = document.getElementById('cake-modal');
  if (modal) modal.classList.add('hidden');
  if (cakePreviousFocus && typeof cakePreviousFocus.focus === 'function') {
    cakePreviousFocus.focus();
    cakePreviousFocus = null;
  }
}

function updateCandleHalo() {
  const halo = document.getElementById('cake-candle-halo');
  if (!halo) return;
  const remainingRatio = getRemainingLitCount() / TOTAL_CANDLES;
  halo.style.opacity = String(0.12 + remainingRatio * 0.88);
}

function extinguishSingleCandle(num) {
  const idx = num - 1;
  if (idx < 0 || idx >= TOTAL_CANDLES || !candleLitState[idx]) return false;

  candleLitState[idx] = false;

  const candleEl = document.getElementById(`candle-${num}`);
  const flame = document.getElementById(`flame-${num}`);
  const ember = document.getElementById(`ember-${num}`);
  const smoke = document.getElementById(`smoke-${num}`);

  if (candleEl) {
    candleEl.classList.add('is-extinguished');
    candleEl.setAttribute('aria-label', `Candle ${num}, extinguished`);
  }
  if (flame) flame.classList.add('extinguished');

  if (ember) {
    ember.classList.remove('glowing');
    void ember.offsetWidth;
    ember.classList.add('glowing');
  }
  if (smoke) {
    smoke.classList.remove('rising');
    void smoke.offsetWidth;
    smoke.classList.add('rising');
  }

  updateCandleHalo();
  return true;
}

function blowCandle(num, e) {
  if (e) e.stopPropagation();
  if (isWishMade) return;
  if (extinguishSingleCandle(num) && getRemainingLitCount() === 0) {
    setTimeout(triggerBirthdaySuccess, 350);
  }
}

function handleCandleKeydown(num, e) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    blowCandle(num, e);
  }
}

function triggerBirthdaySuccess() {
  if (isWishMade) return;
  isWishMade = true;
  stopMicBlowDetection(true);

  const heading = document.getElementById('cake-arch-text');
  if (heading) {
    heading.textContent = 'Happy Birthday Kaviya! 🎉';
    heading.classList.add('is-celebrating');
  }

  const subtitle = document.getElementById('cake-subtitle');
  if (subtitle) {
    subtitle.textContent = 'All candles blown out — your birthday wish is on its way! 💖';
  }

  const pandaBtn = document.getElementById('cake-panda-btn');
  if (pandaBtn) pandaBtn.classList.add('is-celebrating');

  const bubble = document.getElementById('panda-speech-bubble');
  if (bubble) {
    bubble.textContent = 'Yay!! Happy Birthday! 🥳💖';
    bubble.classList.remove('pop');
    void bubble.offsetWidth;
    bubble.classList.add('pop');
  }

  const controlsPanel = document.getElementById('cake-footer-hint');
  if (controlsPanel) controlsPanel.classList.add('hidden');

  launchConfetti();
  setTimeout(launchConfetti, 350);

  setTimeout(() => {
    const banner = document.getElementById('cake-wish-banner');
    if (banner) banner.classList.remove('hidden');
  }, 380);
}

function makeCakeWish(e) {
  if (e) e.stopPropagation();
  if (isWishMade) return;

  let delay = 0;
  for (let i = 1; i <= TOTAL_CANDLES; i++) {
    if (candleLitState[i - 1]) {
      setTimeout(() => extinguishSingleCandle(i), delay);
      delay += 55;
    }
  }
  setTimeout(triggerBirthdaySuccess, Math.max(260, delay + 180));
}

function resetCake() {
  isWishMade = false;
  candleLitState = Array(TOTAL_CANDLES).fill(true);
  stopMicBlowDetection(false);

  for (let i = 1; i <= TOTAL_CANDLES; i++) {
    const candleEl = document.getElementById(`candle-${i}`);
    const flame = document.getElementById(`flame-${i}`);
    const ember = document.getElementById(`ember-${i}`);
    const smoke = document.getElementById(`smoke-${i}`);

    if (candleEl) {
      candleEl.classList.remove('is-extinguished');
      candleEl.setAttribute('aria-label', `Candle ${i}, lit, tap to blow out`);
    }
    if (flame) flame.classList.remove('extinguished');
    if (ember) ember.classList.remove('glowing');
    if (smoke) smoke.classList.remove('rising');
  }

  updateCandleHalo();

  const heading = document.getElementById('cake-arch-text');
  if (heading) {
    heading.textContent = 'Make a Wish';
    heading.classList.remove('is-celebrating');
  }

  const subtitle = document.getElementById('cake-subtitle');
  if (subtitle) {
    subtitle.textContent = 'Tap any candle to blow it out, or use your microphone!';
  }

  const pandaBtn = document.getElementById('cake-panda-btn');
  if (pandaBtn) pandaBtn.classList.remove('is-celebrating', 'is-excited');

  const bubble = document.getElementById('panda-speech-bubble');
  if (bubble) bubble.textContent = 'Make a wish! 💖';

  const controlsPanel = document.getElementById('cake-footer-hint');
  if (controlsPanel) controlsPanel.classList.remove('hidden');

  const banner = document.getElementById('cake-wish-banner');
  if (banner) banner.classList.add('hidden');

  setMicUIState('ready', 'Ready', 'Tap a candle or use your mic to blow them out');
}

function handleCakePandaClick(e) {
  if (e) e.stopPropagation();
  if (pandaClickLocked) return;
  pandaClickLocked = true;

  const pandaBtn = document.getElementById('cake-panda-btn');
  const bubble = document.getElementById('panda-speech-bubble');

  if (pandaBtn) {
    pandaBtn.classList.remove('is-excited');
    void pandaBtn.offsetWidth;
    pandaBtn.classList.add('is-excited');
  }

  pandaMessageIndex = (pandaMessageIndex + 1) % PANDA_BIRTHDAY_MESSAGES.length;
  if (bubble) {
    bubble.textContent = PANDA_BIRTHDAY_MESSAGES[pandaMessageIndex];
    bubble.classList.remove('pop');
    void bubble.offsetWidth;
    bubble.classList.add('pop');
  }

  setTimeout(() => {
    if (pandaBtn) pandaBtn.classList.remove('is-excited');
    pandaClickLocked = false;
  }, 900);
}

function stopMicBlowDetection(keepStatus = false) {
  micIsListening = false;
  if (micAnimFrame) {
    cancelAnimationFrame(micAnimFrame);
    micAnimFrame = null;
  }
  if (micSource) {
    try { micSource.disconnect(); } catch (_) {}
    micSource = null;
  }
  if (micAnalyser) {
    try { micAnalyser.disconnect(); } catch (_) {}
    micAnalyser = null;
  }
  if (micStream) {
    micStream.getTracks().forEach(track => track.stop());
    micStream = null;
  }
  if (micAudioCtx) {
    micAudioCtx.close().catch(() => {});
    micAudioCtx = null;
  }
  if (!keepStatus) {
    setMicUIState('ready', 'Ready', 'Tap a candle or use your mic to blow them out');
  }
}

function toggleMicBlowDetection() {
  if (micIsListening) {
    stopMicBlowDetection(false);
    return;
  }
  startMicBlowDetection();
}

async function startMicBlowDetection() {
  if (isWishMade || micIsListening) return;

  const isLocalOrHttps = window.isSecureContext ||
    location.hostname === 'localhost' ||
    location.hostname === '127.0.0.1';

  if (!isLocalOrHttps || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    setMicUIState(
      'unavailable',
      'Microphone unavailable',
      'Microphone unavailable here — tap Blow Now or tap each candle!'
    );
    return;
  }

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    setMicUIState(
      'unavailable',
      'Microphone unavailable',
      'Web Audio is not supported — tap Blow Now or tap each candle!'
    );
    return;
  }

  setMicUIState('requesting', 'Requesting microphone', 'Please allow microphone access...');

  try {
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: false,
        autoGainControl: false
      }
    });

    const cakeModal = document.getElementById('cake-modal');
    if (!cakeModal || cakeModal.classList.contains('hidden') || isWishMade) {
      stopMicBlowDetection(true);
      return;
    }

    micAudioCtx = new AudioCtx();
    if (micAudioCtx.state === 'suspended') {
      await micAudioCtx.resume();
    }

    micSource = micAudioCtx.createMediaStreamSource(micStream);
    micAnalyser = micAudioCtx.createAnalyser();
    micAnalyser.fftSize = 1024;
    micAnalyser.smoothingTimeConstant = 0.6;
    micSource.connect(micAnalyser);

    const timeDomainData = new Uint8Array(micAnalyser.fftSize);
    const freqData = new Uint8Array(micAnalyser.frequencyBinCount);
    const meterBar = document.getElementById('mic-level-bar');

    micIsListening = true;
    setMicUIState('listening', 'Listening', 'Blow into your microphone to extinguish the candles!');

    const startedAt = performance.now();
    let noiseSamples = [];
    let noiseFloor = 0.02;
    let blowStartedAt = null;

    function monitorBlow(now) {
      if (!micIsListening || isWishMade) return;

      micAnalyser.getByteTimeDomainData(timeDomainData);
      micAnalyser.getByteFrequencyData(freqData);

      // Compute normalized RMS amplitude from time-domain waveform
      let sumSquares = 0;
      for (let i = 0; i < timeDomainData.length; i++) {
        const normalized = (timeDomainData[i] - 128) / 128;
        sumSquares += normalized * normalized;
      }
      const rms = Math.sqrt(sumSquares / timeDomainData.length);

      // Low-to-mid frequency breath energy (bins 1..28)
      let lowMidSum = 0;
      for (let i = 1; i < 28; i++) lowMidSum += freqData[i];
      const lowMidAvg = lowMidSum / 27 / 255;

      const combinedLevel = rms * 0.7 + lowMidAvg * 0.3;

      // Update live visual microphone activity indicator
      if (meterBar) {
        const pct = Math.min(100, Math.round(combinedLevel * 450));
        meterBar.style.width = `${pct}%`;
      }

      // Calibrate ambient room noise floor during initial window
      if (now - startedAt < MIC_BLOW_CONFIG.CALIBRATION_MS) {
        noiseSamples.push(combinedLevel);
        if (noiseSamples.length > 0) {
          const avgNoise = noiseSamples.reduce((a, b) => a + b, 0) / noiseSamples.length;
          noiseFloor = Math.min(0.08, avgNoise);
        }
        micAnimFrame = requestAnimationFrame(monitorBlow);
        return;
      }

      const dynamicThreshold = Math.max(
        MIC_BLOW_CONFIG.MIN_RMS_THRESHOLD,
        noiseFloor * MIC_BLOW_CONFIG.NOISE_MULTIPLIER
      );

      if (combinedLevel >= dynamicThreshold) {
        if (blowStartedAt === null) {
          blowStartedAt = now;
        }
        if (
          now - blowStartedAt >= MIC_BLOW_CONFIG.SUSTAINED_MS &&
          now - micLastBlowAt >= MIC_BLOW_CONFIG.COOLDOWN_MS
        ) {
          micLastBlowAt = now;
          setMicUIState('detected', 'Blow detected', 'Blow detected! Extinguishing the candles...');
          makeCakeWish();
          return;
        }
      } else {
        blowStartedAt = null;
      }

      micAnimFrame = requestAnimationFrame(monitorBlow);
    }

    micAnimFrame = requestAnimationFrame(monitorBlow);
  } catch (err) {
    const isDenied = err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError');
    stopMicBlowDetection(true);
    if (isDenied) {
      setMicUIState(
        'denied',
        'Microphone permission denied',
        'Microphone permission denied — tap Blow Now or tap each candle!'
      );
    } else {
      setMicUIState(
        'unavailable',
        'Microphone unavailable',
        'Microphone unavailable — tap Blow Now or tap each candle!'
      );
    }
  }
}

window.addEventListener('pagehide', () => stopMicBlowDetection(true));
window.addEventListener('beforeunload', () => stopMicBlowDetection(true));

const MYSTERY_GIFTS = {
  1: { isMemories: true },
  2: { isCake: true },
  3: {
    icon: "👑",
    title: "Gift #3: Lifetime Happiness Pass",
    desc: "Unlimited hugs, endless laughter, and all your deepest birthday wishes coming true! 🎁💫💖"
  }
};

function openMysteryBox(boxNum) {
  if (boxNum === 1) { openMemoriesModal(); return; }
  if (boxNum === 2) { openCakeModal(); return; }
  if (boxNum === 3) { openLetterModal(); return; }

  launchConfetti();
  const gift = MYSTERY_GIFTS[boxNum] || MYSTERY_GIFTS[3];
  const modal = document.getElementById('gift-modal');
  const iconEl = document.getElementById('gift-modal-icon');
  const titleEl = document.getElementById('gift-modal-title');
  const descEl = document.getElementById('gift-modal-desc');

  if (iconEl) iconEl.textContent = gift.icon;
  if (titleEl) titleEl.textContent = gift.title;
  if (descEl) descEl.textContent = gift.desc;
  if (modal) modal.classList.remove('hidden');
}

function closeGiftModal() {
  const modal = document.getElementById('gift-modal');
  if (modal) modal.classList.add('hidden');
}

/* ─── SPECIAL BOX 3: LOVE & BIRTHDAY LETTER (TYPEWRITER ANIMATION) ─── */
let LETTER_SECTIONS = [
  { id: 'letter-headline-el', text: siteConfig.loveLetter.headline },
  { id: 'letter-p1-el', text: siteConfig.loveLetter.p1 },
  { id: 'letter-p2-el', text: siteConfig.loveLetter.p2 },
  { id: 'letter-closing-el', text: siteConfig.loveLetter.closing }
];

let letterTypewriterTimer = null;
let isLetterTyping = false;

function renderLetterInstant() {
  if (letterTypewriterTimer) {
    clearTimeout(letterTypewriterTimer);
    letterTypewriterTimer = null;
  }
  isLetterTyping = false;
  LETTER_SECTIONS.forEach(sec => {
    const el = document.getElementById(sec.id);
    if (!el) return;
    el.innerHTML = sec.text.replace(/\n/g, '<br>');
  });
  const existingCursor = document.getElementById('letter-typing-cursor');
  if (existingCursor) existingCursor.remove();
}

function skipLetterTypewriter() {
  if (isLetterTyping) renderLetterInstant();
}

function startLetterTypewriter() {
  if (letterTypewriterTimer) {
    clearTimeout(letterTypewriterTimer);
    letterTypewriterTimer = null;
  }
  isLetterTyping = true;

  LETTER_SECTIONS.forEach(sec => {
    const el = document.getElementById(sec.id);
    if (el) el.innerHTML = '';
  });

  let cursorEl = document.getElementById('letter-typing-cursor');
  if (!cursorEl) {
    cursorEl = document.createElement('span');
    cursorEl.id = 'letter-typing-cursor';
    cursorEl.className = 'typewriter-cursor';
  }

  let secIndex = 0;
  let charIndex = 0;

  function typeNextChar() {
    if (!isLetterTyping) return;

    if (secIndex >= LETTER_SECTIONS.length) {
      isLetterTyping = false;
      setTimeout(() => {
        if (cursorEl && cursorEl.parentNode) {
          cursorEl.style.transition = 'opacity 0.6s ease';
          cursorEl.style.opacity = '0';
          setTimeout(() => cursorEl.remove(), 600);
        }
      }, 1600);
      return;
    }

    const currentSection = LETTER_SECTIONS[secIndex];
    const el = document.getElementById(currentSection.id);
    const chars = Array.from(currentSection.text);

    if (charIndex < chars.length) {
      const ch = chars[charIndex];
      charIndex++;
      if (el) {
        if (ch === '\n') el.appendChild(document.createElement('br'));
        else el.appendChild(document.createTextNode(ch));
        el.appendChild(cursorEl);
      }
      const delay = (ch === '.' || ch === '!' || ch === '?' || ch === '💖') ? 110 : (ch === ',' ? 50 : 16);
      letterTypewriterTimer = setTimeout(typeNextChar, delay);
    } else {
      secIndex++;
      charIndex = 0;
      letterTypewriterTimer = setTimeout(typeNextChar, 140);
    }
  }

  letterTypewriterTimer = setTimeout(typeNextChar, 380);
}

function openLetterModal() {
  launchConfetti();
  const modal = document.getElementById('letter-modal');
  if (modal) {
    modal.classList.remove('hidden');
    const card = modal.querySelector('.letter-card-container');
    if (card) {
      card.classList.remove('animate-letter');
      void card.offsetWidth;
      card.classList.add('animate-letter');
    }
    startLetterTypewriter();
  }
}

function closeLetterModal() {
  if (letterTypewriterTimer) {
    clearTimeout(letterTypewriterTimer);
    letterTypewriterTimer = null;
  }
  isLetterTyping = false;
  const modal = document.getElementById('letter-modal');
  if (modal) modal.classList.add('hidden');
}

function handleLetterOverlayClick(e) {
  if (e.target.id === 'letter-modal' || e.target.classList.contains('letter-bg-backdrop')) {
    closeLetterModal();
  }
}

/* ─── PHYSICAL KEYBOARD LISTENER ─── */
window.addEventListener('keydown', (e) => {
  const adminModal = document.getElementById('admin-modal');
  if (adminModal && !adminModal.classList.contains('hidden')) {
    if (e.key === 'Escape') {
      closeAdminPanel();
    } else if (e.key === 'Enter' && document.activeElement && document.activeElement.id === 'admin-pin-input') {
      unlockAdminPanel();
    }
    return;
  }

  const letterModal = document.getElementById('letter-modal');
  if (letterModal && !letterModal.classList.contains('hidden')) {
    if (e.key === 'Escape') { closeLetterModal(); return; }
  }

  const cakeModal = document.getElementById('cake-modal');
  if (cakeModal && !cakeModal.classList.contains('hidden')) {
    if (e.key === 'Escape') { closeCakeModal(); return; }
    return;
  }

  const memModal = document.getElementById('memories-modal');
  if (memModal && !memModal.classList.contains('hidden')) {
    if (e.key === 'ArrowRight' || e.key === ' ') { scrollClothesline(1); return; }
    else if (e.key === 'ArrowLeft') { scrollClothesline(-1); return; }
    else if (e.key === 'Escape') { closeMemoriesModal(); return; }
  }

  const quizScreen = document.getElementById('quiz-screen');
  if (!quizScreen || !quizScreen.classList.contains('show')) return;
  if (e.key >= '0' && e.key <= '9') pressKey(e.key);
  else if (e.key === 'Backspace') deleteDigit();
  else if (e.key === 'Enter') submitBirthdayDate();
});

/* ─── STAGE COUNTDOWN CLOCK (5 SECONDS) ─── */
const hhEl = document.getElementById('hh');
const mmEl = document.getElementById('mm');
const ssEl = document.getElementById('ss');
const secHand = document.getElementById('second-hand');
const minHand = document.getElementById('minute-hand');
const hrHand = document.getElementById('hour-hand');

const pad = n => String(n).padStart(2, '0');
let countLeft = 5;
let countdownTimer = null;
let stageCountdownStarted = false;

function updateClock(h, m, s) {
  if (hhEl) hhEl.textContent = pad(h);
  if (mmEl) mmEl.textContent = pad(m);
  if (ssEl) ssEl.textContent = pad(s);

  if (secHand) secHand.style.transform = `rotate(${s === 0 ? 360 : s * 6}deg)`;
  if (minHand) minHand.style.transform = `rotate(${(m + s / 60) * 6}deg)`;
  if (hrHand)  hrHand.style.transform  = `rotate(${((h % 12) + m / 60) * 30}deg)`;
}

function startCountdown() {
  if (stageCountdownStarted) return;
  stageCountdownStarted = true;
  countLeft = 5;
  updateClock(11, 59, 55);

  countdownTimer = setInterval(() => {
    countLeft--;
    if (countLeft > 0) {
      updateClock(11, 59, 60 - countLeft);
      playTick();
    } else {
      clearInterval(countdownTimer);
      updateClock(12, 0, 0);
      playMidnightChime();
      setTimeout(triggerMidnight, 700);
    }
  }, 1000);
}

/* ─── MIDNIGHT REVEAL -> DRONE SHOW (15s) -> PIN LOCK ─── */
let droneAutoTimer = null;

function triggerMidnight() {
  const burst = document.getElementById('midnight-burst');
  if (burst) burst.classList.add('flash');
  setTimeout(() => {
    const cl = document.getElementById('curtain-left');
    const cr = document.getElementById('curtain-right');
    const cw = document.getElementById('countdown-wrap');
    if (cl) cl.classList.add('open');
    if (cr) cr.classList.add('open');
    if (cw) cw.classList.add('hidden');
  }, 400);
  setTimeout(() => {
    const droneScreen = document.getElementById('drone-show-screen');
    const adminBtn = document.getElementById('admin-trigger-btn');
    if (droneScreen && window.DroneShow) {
      if (adminBtn) adminBtn.style.display = 'none';
      droneScreen.classList.remove('hidden-screen');
      droneScreen.classList.add('show-screen');
      droneScreen.setAttribute('aria-hidden', 'false');
      window.DroneShow.start();
      if (droneAutoTimer) clearTimeout(droneAutoTimer);
      droneAutoTimer = setTimeout(proceedFromDroneToPin, 15000);
    } else {
      const qs = document.getElementById('quiz-screen');
      if (qs) qs.classList.add('show');
    }
  }, 1000);
}

function proceedFromDroneToPin() {
  if (droneAutoTimer) {
    clearTimeout(droneAutoTimer);
    droneAutoTimer = null;
  }
  if (window.DroneShow) window.DroneShow.stop();
  const droneScreen = document.getElementById('drone-show-screen');
  if (droneScreen) {
    droneScreen.classList.remove('show-screen');
    droneScreen.classList.add('hidden-screen');
    droneScreen.setAttribute('aria-hidden', 'true');
  }
  const adminBtn = document.getElementById('admin-trigger-btn');
  if (adminBtn) adminBtn.style.display = '';
  const qs = document.getElementById('quiz-screen');
  if (qs) qs.classList.add('show');
}

/* ─── AVAILABILITY DATE LOCK & LIVE COUNTDOWN ─── */
let availabilityTimer = null;

function formatUnlockDateLabels(dateObj) {
  if (isNaN(dateObj.getTime())) return { heading: "Soon", dots: "•• • •• • ••••" };
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const dd = String(dateObj.getDate()).padStart(2, '0');
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const yyyy = dateObj.getFullYear();
  const timeStr = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return {
    heading: `${dateObj.getDate()} ${months[dateObj.getMonth()]} ${yyyy} at ${timeStr}`,
    dots: `${dd} • ${mm} • ${yyyy}`
  };
}

function initAvailabilityLock() {
  if (availabilityTimer) {
    clearInterval(availabilityTimer);
    availabilityTimer = null;
  }

  const lock = document.getElementById("availability-lock");
  const daysEl = document.getElementById("unlock-days");
  const hoursEl = document.getElementById("unlock-hours");
  const minutesEl = document.getElementById("unlock-minutes");
  const secondsEl = document.getElementById("unlock-seconds");
  const headingEl = document.getElementById("unlock-date-heading");
  const dotsEl = document.getElementById("unlock-date-dots");
  const msgEl = document.getElementById("unlock-message");
  const noteEl = document.getElementById("unlock-note");

  if (!lock) {
    startCountdown();
    return;
  }

  const targetDate = new Date(siteConfig.unlockDateTime || "2026-12-14T00:00");
  const targetMs = targetDate.getTime();
  const labels = formatUnlockDateLabels(targetDate);

  if (headingEl) headingEl.textContent = labels.heading;
  if (dotsEl) dotsEl.textContent = labels.dots;
  if (msgEl) msgEl.textContent = siteConfig.lockMessage || DEFAULT_SITE_CONFIG.lockMessage;
  if (noteEl) noteEl.textContent = siteConfig.lockNote || DEFAULT_SITE_CONFIG.lockNote;

  const isLocked = Boolean(siteConfig.lockEnabled) && !isNaN(targetMs) && (targetMs > Date.now());

  if (!isLocked) {
    lock.classList.add("unlocking");
    lock.style.display = "none";
    startCountdown();
    return;
  }

  lock.style.display = "flex";
  lock.classList.remove("unlocking");

  const pad2 = n => String(Math.max(0, Math.floor(n))).padStart(2, "0");

  function tickAvailability() {
    let remaining = targetMs - Date.now();
    if (remaining <= 0) {
      if (daysEl) daysEl.textContent = "00";
      if (hoursEl) hoursEl.textContent = "00";
      if (minutesEl) minutesEl.textContent = "00";
      if (secondsEl) secondsEl.textContent = "00";
      clearInterval(availabilityTimer);
      availabilityTimer = null;
      lock.classList.add("unlocking");
      setTimeout(() => {
        lock.style.display = "none";
        startCountdown();
      }, 850);
      return;
    }

    const SECOND = 1000;
    const MINUTE = 60 * SECOND;
    const HOUR = 60 * MINUTE;
    const DAY = 24 * HOUR;

    const days = Math.floor(remaining / DAY); remaining %= DAY;
    const hours = Math.floor(remaining / HOUR); remaining %= HOUR;
    const minutes = Math.floor(remaining / MINUTE); remaining %= MINUTE;
    const seconds = Math.floor(remaining / SECOND);

    if (daysEl) daysEl.textContent = pad2(days);
    if (hoursEl) hoursEl.textContent = pad2(hours);
    if (minutesEl) minutesEl.textContent = pad2(minutes);
    if (secondsEl) secondsEl.textContent = pad2(seconds);
  }

  tickAvailability();
  availabilityTimer = setInterval(tickAvailability, 1000);
}

/* ─── APPLY SITE CONFIG TO DOM & STATE ─── */
function setImgSrcIfExists(id, src) {
  const el = document.getElementById(id);
  if (el && src) el.src = src;
}

function setTextWithBreaks(id, text) {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = String(text || "").replace(/\n/g, "<br>");
}

function applySiteConfig() {
  TARGET_PASSCODE = siteConfig.passcode || "1412";

  Object.keys(PANDA_EMOTIONS).forEach(key => {
    if (siteConfig.images[key]) {
      PANDA_EMOTIONS[key].src = siteConfig.images[key];
    }
  });

  if (siteConfig.images.dronePhoto) {
    window.PHOTO_SRC = siteConfig.images.dronePhoto;
    if (window.DroneShow && typeof window.DroneShow.setPhoto === "function") {
      window.DroneShow.setPhoto(siteConfig.images.dronePhoto);
    }
  }

  if (enteredDigits.length === 0) {
    setImgSrcIfExists("panda-quiz-img", PANDA_EMOTIONS.ask.src);
  }
  setImgSrcIfExists("dance-gif", PANDA_EMOTIONS.dance.src);
  setImgSrcIfExists("gift-panda-img", PANDA_EMOTIONS.gift.src);
  setImgSrcIfExists("letter-polaroid-img", siteConfig.images.letterPolaroid);

  for (let i = 1; i <= 5; i++) {
    setImgSrcIfExists(`mem-img-${i}`, siteConfig.images[`memory${i}`]);
    const capEl = document.getElementById(`mem-cap-${i}`);
    if (capEl && siteConfig.memoryCaptions[i - 1] !== undefined) {
      capEl.textContent = siteConfig.memoryCaptions[i - 1];
    }
  }

  LETTER_SECTIONS = [
    { id: 'letter-headline-el', text: siteConfig.loveLetter.headline },
    { id: 'letter-p1-el', text: siteConfig.loveLetter.p1 },
    { id: 'letter-p2-el', text: siteConfig.loveLetter.p2 },
    { id: 'letter-closing-el', text: siteConfig.loveLetter.closing }
  ];
  renderLetterInstant();

  const fpTitle = document.getElementById("final-letter-title");
  if (fpTitle) fpTitle.textContent = siteConfig.finalLetter.promptTitle;
  setTextWithBreaks("final-prompt-msg", siteConfig.finalLetter.promptMessage);

  const flHeading = document.getElementById("final-letter-heading");
  if (flHeading) flHeading.textContent = siteConfig.finalLetter.heading;
  setTextWithBreaks("final-letter-body", siteConfig.finalLetter.body);
  const flSign = document.getElementById("final-letter-sign");
  if (flSign) flSign.textContent = siteConfig.finalLetter.sign;

  initAvailabilityLock();
}

/* ─── ADMIN PANEL LOGIC ─── */
const ADMIN_IMAGE_FIELDS = [
  { key: "dronePhoto", label: "Drone Show: Portrait Photo" },
  { key: "ask", label: "Passcode Screen: Waiting Panda" },
  { key: "typing", label: "Passcode Screen: Typing Panda" },
  { key: "wrong", label: "Passcode Screen: Wrong Code Panda" },
  { key: "dance", label: "Surprise Screen: Dancing Panda GIF" },
  { key: "pleading", label: "Surprise Screen: Pleading (NO) GIF" },
  { key: "excited", label: "Surprise Screen: Excited (YES) GIF" },
  { key: "gift", label: "Gift Screen: Default Panda GIF" },
  { key: "memories", label: "Gift Screen: Hover Memories Panda" },
  { key: "cake", label: "Gift Screen: Hover Cake Panda" },
  { key: "letter", label: "Gift Screen: Hover Letter Panda" },
  { key: "letterPolaroid", label: "Love Letter: Polaroid Image" },
  { key: "memory1", label: "Memory Photo #1", captionIndex: 0 },
  { key: "memory2", label: "Memory Photo #2", captionIndex: 1 },
  { key: "memory3", label: "Memory Photo #3", captionIndex: 2 },
  { key: "memory4", label: "Memory Photo #4", captionIndex: 3 },
  { key: "memory5", label: "Memory Photo #5", captionIndex: 4 }
];

let adminUnlocked = false;
let draftImages = {};
let draftCaptions = [];

function openAdminPanel() {
  const modal = document.getElementById("admin-modal");
  if (!modal) return;
  modal.classList.remove("hidden");
  modal.setAttribute("aria-hidden", "false");

  const loginView = document.getElementById("admin-login-view");
  const dashView = document.getElementById("admin-dashboard-view");
  const errEl = document.getElementById("admin-login-error");
  if (errEl) errEl.textContent = "";

  if (adminUnlocked) {
    if (loginView) loginView.classList.add("hidden");
    if (dashView) dashView.classList.remove("hidden");
    populateAdminForm();
  } else {
    if (loginView) loginView.classList.remove("hidden");
    if (dashView) dashView.classList.add("hidden");
    const pinInput = document.getElementById("admin-pin-input");
    if (pinInput) {
      pinInput.value = "";
      setTimeout(() => pinInput.focus(), 100);
    }
  }
}

function closeAdminPanel() {
  const modal = document.getElementById("admin-modal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.setAttribute("aria-hidden", "true");
}

function unlockAdminPanel() {
  const pinInput = document.getElementById("admin-pin-input");
  const errEl = document.getElementById("admin-login-error");
  const entered = (pinInput ? pinInput.value : "").trim();

  if (entered === (siteConfig.adminPin || "1412")) {
    adminUnlocked = true;
    document.getElementById("admin-login-view").classList.add("hidden");
    document.getElementById("admin-dashboard-view").classList.remove("hidden");
    populateAdminForm();
  } else {
    if (errEl) errEl.textContent = "Wrong Admin PIN! Try again.";
  }
}

function switchAdminTab(tabName, btnEl) {
  document.querySelectorAll(".admin-tab").forEach(t => t.classList.remove("active"));
  document.querySelectorAll(".admin-tab-pane").forEach(p => p.classList.remove("active"));
  if (btnEl) btnEl.classList.add("active");
  const pane = document.getElementById(`admin-tab-${tabName}`);
  if (pane) pane.classList.add("active");
}

function updateAdminLockPreview() {
  const preview = document.getElementById("admin-lock-preview");
  const enabled = document.getElementById("cfg-lock-enabled").checked;
  const dtVal = document.getElementById("cfg-unlock-datetime").value;
  if (!preview) return;

  if (!enabled) {
    preview.textContent = "🔓 Date lock is OFF — website opens immediately for visitors.";
    return;
  }
  const target = new Date(dtVal);
  if (isNaN(target.getTime())) {
    preview.textContent = "⚠️ Please choose a valid date & time.";
    return;
  }
  if (target.getTime() > Date.now()) {
    preview.textContent = `⏳ Locked until ${target.toLocaleString()} — visitors will see the live countdown.`;
  } else {
    preview.textContent = `✅ ${target.toLocaleString()} has already passed — website will open immediately.`;
  }
}

function populateAdminForm() {
  document.getElementById("cfg-lock-enabled").checked = Boolean(siteConfig.lockEnabled);
  document.getElementById("cfg-unlock-datetime").value = siteConfig.unlockDateTime || "2026-12-14T00:00";
  const lockMsgEl = document.getElementById("cfg-lock-message");
  if (lockMsgEl) lockMsgEl.value = siteConfig.lockMessage || "";
  document.getElementById("cfg-lock-note").value = siteConfig.lockNote || "";

  document.getElementById("cfg-passcode").value = siteConfig.passcode || "1412";
  document.getElementById("cfg-admin-pin").value = siteConfig.adminPin || "1412";

  document.getElementById("cfg-letter-headline").value = siteConfig.loveLetter.headline;
  document.getElementById("cfg-letter-p1").value = siteConfig.loveLetter.p1;
  document.getElementById("cfg-letter-p2").value = siteConfig.loveLetter.p2;
  document.getElementById("cfg-letter-closing").value = siteConfig.loveLetter.closing;

  document.getElementById("cfg-final-prompt-title").value = siteConfig.finalLetter.promptTitle;
  document.getElementById("cfg-final-prompt-msg").value = siteConfig.finalLetter.promptMessage;
  document.getElementById("cfg-final-letter-heading").value = siteConfig.finalLetter.heading;
  document.getElementById("cfg-final-letter-body").value = siteConfig.finalLetter.body;
  document.getElementById("cfg-final-letter-sign").value = siteConfig.finalLetter.sign;

  draftImages = { ...siteConfig.images };
  draftCaptions = [...siteConfig.memoryCaptions];
  renderAdminImagesList();
  updateAdminLockPreview();

  const statusEl = document.getElementById("admin-save-status");
  if (statusEl) statusEl.textContent = "";

  document.getElementById("cfg-lock-enabled").onchange = updateAdminLockPreview;
  document.getElementById("cfg-unlock-datetime").onchange = updateAdminLockPreview;
}

function renderAdminImagesList() {
  const list = document.getElementById("admin-images-list");
  if (!list) return;
  list.innerHTML = "";

  ADMIN_IMAGE_FIELDS.forEach(item => {
    const card = document.createElement("div");
    card.className = "admin-img-card";

    const currentSrc = draftImages[item.key] || "";
    const top = document.createElement("div");
    top.className = "admin-img-top";

    const thumb = document.createElement("img");
    thumb.className = "admin-img-thumb";
    thumb.src = currentSrc;
    thumb.alt = item.label;

    const info = document.createElement("div");
    info.style.flex = "1";
    const title = document.createElement("div");
    title.className = "admin-img-title";
    title.textContent = item.label;

    const uploadLabel = document.createElement("label");
    uploadLabel.className = "admin-img-upload-label";
    uploadLabel.textContent = "📁 Upload Image/GIF";
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = "image/*";
    fileInput.onchange = (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const rawUrl = reader.result;
        // Compress static photos (keep GIFs animated) so localStorage doesn't overflow
        if (file.type && file.type !== "image/gif" && file.type.startsWith("image/")) {
          const tempImg = new Image();
          tempImg.onload = () => {
            const maxDim = 900;
            let w = tempImg.naturalWidth || tempImg.width;
            let h = tempImg.naturalHeight || tempImg.height;
            if (w > maxDim || h > maxDim) {
              const ratio = Math.min(maxDim / w, maxDim / h);
              w = Math.round(w * ratio);
              h = Math.round(h * ratio);
            }
            const c = document.createElement("canvas");
            c.width = w;
            c.height = h;
            c.getContext("2d").drawImage(tempImg, 0, 0, w, h);
            const compressed = c.toDataURL("image/jpeg", 0.82);
            draftImages[item.key] = compressed;
            thumb.src = compressed;
            urlInput.value = "(Uploaded image)";
          };
          tempImg.onerror = () => {
            draftImages[item.key] = rawUrl;
            thumb.src = rawUrl;
            urlInput.value = "(Uploaded image)";
          };
          tempImg.src = rawUrl;
        } else {
          draftImages[item.key] = rawUrl;
          thumb.src = rawUrl;
          urlInput.value = "(Uploaded image)";
        }
      };
      reader.readAsDataURL(file);
    };
    uploadLabel.appendChild(fileInput);

    info.appendChild(title);
    info.appendChild(uploadLabel);
    top.appendChild(thumb);
    top.appendChild(info);

    const urlInput = document.createElement("input");
    urlInput.type = "text";
    urlInput.className = "admin-input";
    urlInput.value = currentSrc.startsWith("data:") ? "(Uploaded image)" : currentSrc;
    urlInput.placeholder = "Image URL or assets/...";
    urlInput.oninput = () => {
      const v = urlInput.value.trim();
      if (v && v !== "(Uploaded image)") {
        draftImages[item.key] = v;
        thumb.src = v;
      }
    };

    card.appendChild(top);
    card.appendChild(urlInput);

    if (typeof item.captionIndex === "number") {
      const capInput = document.createElement("input");
      capInput.type = "text";
      capInput.className = "admin-input";
      capInput.value = draftCaptions[item.captionIndex] || "";
      capInput.placeholder = "Memory caption...";
      capInput.oninput = () => {
        draftCaptions[item.captionIndex] = capInput.value;
      };
      card.appendChild(capInput);
    }

    list.appendChild(card);
  });
}

function saveAdminConfig() {
  const statusEl = document.getElementById("admin-save-status");
  const newPasscode = document.getElementById("cfg-passcode").value.trim();
  const newAdminPin = document.getElementById("cfg-admin-pin").value.trim();

  if (!/^\d{4}$/.test(newPasscode)) {
    if (statusEl) statusEl.textContent = "❌ Secret Passcode must be exactly 4 digits!";
    return;
  }
  if (!newAdminPin) {
    if (statusEl) statusEl.textContent = "❌ Admin PIN cannot be empty!";
    return;
  }

  const lockMsgInput = document.getElementById("cfg-lock-message");
  siteConfig = {
    lockEnabled: document.getElementById("cfg-lock-enabled").checked,
    unlockDateTime: document.getElementById("cfg-unlock-datetime").value || "2026-12-14T00:00",
    lockMessage: lockMsgInput ? lockMsgInput.value : (siteConfig.lockMessage || DEFAULT_SITE_CONFIG.lockMessage),
    lockNote: document.getElementById("cfg-lock-note").value,
    passcode: newPasscode,
    adminPin: newAdminPin,
    images: { ...draftImages },
    memoryCaptions: [...draftCaptions],
    loveLetter: {
      headline: document.getElementById("cfg-letter-headline").value,
      p1: document.getElementById("cfg-letter-p1").value,
      p2: document.getElementById("cfg-letter-p2").value,
      closing: document.getElementById("cfg-letter-closing").value
    },
    finalLetter: {
      promptTitle: document.getElementById("cfg-final-prompt-title").value,
      promptMessage: document.getElementById("cfg-final-prompt-msg").value,
      heading: document.getElementById("cfg-final-letter-heading").value,
      body: document.getElementById("cfg-final-letter-body").value,
      sign: document.getElementById("cfg-final-letter-sign").value
    }
  };

  // Always apply live to the website first
  applySiteConfig();

  let savedLocal = false;
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(siteConfig));
    savedLocal = true;
  } catch (err) {
    console.error("Failed to save config to localStorage:", err);
  }

  // Also persist directly to site-config.js / photo.js when running via local_server.py
  fetch("/api/save-config", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(siteConfig)
  })
    .then(r => r.ok ? r.json() : null)
    .then(res => {
      if (res && res.ok && statusEl) {
        statusEl.textContent = "✅ Saved to code (site-config.js) & applied!";
      } else if (statusEl) {
        statusEl.textContent = savedLocal
          ? "✅ Saved & applied! (Click 'Save to Code' to download site-config.js)"
          : "✅ Applied live! (Click 'Save to Code' to download site-config.js)";
      }
    })
    .catch(() => {
      if (statusEl) {
        statusEl.textContent = savedLocal
          ? "✅ Saved & applied! (Click 'Save to Code' to download site-config.js)"
          : "✅ Applied live! (Click 'Save to Code' to download site-config.js)";
      }
    });
}

function downloadSiteConfigJs() {
  const content =
    "// Auto-generated site configuration overrides (editable via Admin Panel)\n" +
    "window.SITE_CONFIG_OVERRIDE = " + JSON.stringify(siteConfig, null, 2) + ";\n";
  const blob = new Blob([content], { type: "application/javascript" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "site-config.js";
  a.click();
  URL.revokeObjectURL(url);
  const statusEl = document.getElementById("admin-save-status");
  if (statusEl) statusEl.textContent = "📄 Downloaded site-config.js! Replace it in your folder & push.";
}

function resetAdminConfig() {
  localStorage.removeItem(CONFIG_STORAGE_KEY);
  siteConfig = cloneDefaultConfig();
  applySiteConfig();
  populateAdminForm();
  const statusEl = document.getElementById("admin-save-status");
  if (statusEl) statusEl.textContent = "↺ Reset to defaults!";
}

function exportAdminConfig() {
  const blob = new Blob([JSON.stringify(siteConfig, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "panda-love-config.json";
  a.click();
  URL.revokeObjectURL(url);
}

function triggerImportAdminConfig() {
  const inp = document.getElementById("admin-import-file");
  if (inp) inp.click();
}

function importAdminConfig(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(parsed));
      siteConfig = loadSiteConfig();
      applySiteConfig();
      populateAdminForm();
      const statusEl = document.getElementById("admin-save-status");
      if (statusEl) statusEl.textContent = "✅ Config imported!";
    } catch (e) {
      const statusEl = document.getElementById("admin-save-status");
      if (statusEl) statusEl.textContent = "❌ Invalid JSON file.";
    }
  };
  reader.readAsText(file);
}

/* ─── CONFETTI SYSTEM ─── */
function launchConfetti() {
  const colors = ['#ff6b9d','#ff9ebb','#ffd700','#e84a7f','#f8bbd0','#ff4081'];
  for (let i = 0; i < 80; i++) {
    const c = document.createElement('div');
    c.className = 'confetti-piece';
    const sz = Math.random() * 10 + 7;
    c.style.cssText = `left:${Math.random()*100}%;top:-20px;width:${sz}px;height:${sz}px;background:${colors[Math.floor(Math.random()*colors.length)]};border-radius:${Math.random()>.5?'50%':'3px'};--cf-d:${Math.random()*3+2}s;--cf-delay:${Math.random()*2}s;`;
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 5500);
  }
}

/* ─── MOUSE TRAIL HEARTS ─── */
let lastTrail = 0;
document.addEventListener('mousemove', e => {
  const now = Date.now();
  const curtainLeft = document.getElementById('curtain-left');
  if (now - lastTrail < 120 || !curtainLeft || !curtainLeft.classList.contains('open')) return;
  lastTrail = now;
  const em = ['💖','💗','💕','🐾','🌸'];
  const h = document.createElement('div');
  h.className = 'trail-heart';
  h.textContent = em[Math.floor(Math.random() * em.length)];
  h.style.left = (e.clientX - 10) + 'px';
  h.style.top = (e.clientY - 10) + 'px';
  document.body.appendChild(h);
  setTimeout(() => h.remove(), 800);
});

/* ─── INITIALIZE ON LOAD ─── */
applySiteConfig();
if (window.location.search.includes("admin")) {
  openAdminPanel();
}

/* ─── GOOGLE SHEETS LETTER RESPONSE ─── */
const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyXIKChq-U7i_A9Bgd13ovDBtLVvdVJK7k8Wb7ThufFCFStw7Y6P1FB9WPXCYVMt4Dj/exec";

function showLetterResponse() {
  const response = document.getElementById("letter-response");
  const closeButton = document.querySelector(".final-letter-close");

  if (response) response.style.display = "block";
  if (closeButton) closeButton.style.display = "none";
}

function sendLetterResponse(answer) {
  if (answer !== "Manichitan" && answer !== "Manika Mudiyathu") return;

  const status = document.getElementById("response-status");
  const buttons = document.querySelectorAll(".letter-response-btn");

  buttons.forEach(btn => {
    btn.disabled = true;
    btn.style.pointerEvents = "none";
    btn.style.opacity = "0.65";
  });

  if (status) status.textContent = "Sending your answer… ❤️";

  const body = "answer=" + encodeURIComponent(answer);

  fetch(GOOGLE_SCRIPT_URL, {
    method: "POST",
    mode: "no-cors",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
    },
    body: body
  })
    .then(() => {
      if (status) status.textContent = "Your answer has been recorded ❤️";
    })
    .catch(error => {
      console.error("Google Sheets error:", error);
      if (status) status.textContent = "Could not send the answer. Please try again.";
      buttons.forEach(btn => {
        btn.disabled = false;
        btn.style.pointerEvents = "auto";
        btn.style.opacity = "1";
      });
    });
}
