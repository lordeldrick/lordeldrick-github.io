/**
 * Hannah Watts Music - Accessible Interactive Controller
 * Features:
 * 1. Web Audio API Piano Widget (A4 to E5) with accessible keyboard triggers
 * 2. WCAG 2.2 AAA Accessibility Toolbar:
 *    - Theme Toggler (Light, Dark, High-Contrast)
 *    - Dyslexia-Friendly Typeface Toggle
 *    - Reading Guide / Focus Mask Toggle
 *    - Text Size Increment / Reset
 * 3. Step-by-Step Guided Lesson Matcher Form with prefilled WhatsApp & Mailto output
 * 4. Smooth Focus Management & Keyboard Accessible Back-to-Top Button
 */

(function () {
  'use strict';

  // ==========================================
  // 1. Accessibility Preferences & Controller (WCAG 2.2 AAA & EAA)
  // ==========================================
  const docEl = document.documentElement;
  const siteHeader = document.querySelector('.site-header');
  const a11yCollapseBtn = document.getElementById('a11y-collapse-toggle');
  const a11yToolbar = document.querySelector('.a11y-toolbar');
  const a11yStatusHint = document.getElementById('a11y-status-hint');
  const a11yCollapseIcon = document.getElementById('a11y-collapse-icon');
  const themeToggle = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-label');
  const fontToggle = document.getElementById('font-family-toggle');
  const fontLabel = document.getElementById('font-family-label');
  const bionicToggle = document.getElementById('bionic-toggle');
  const textSizeToggle = document.getElementById('text-size-toggle');
  const textSizeLabel = document.getElementById('text-size-label');
  const spacingToggle = document.getElementById('spacing-toggle');
  const motionToggle = document.getElementById('motion-toggle');
  const a11yAnnouncer = document.getElementById('a11y-announcer');

  // WCAG 2.2 SC 2.4.11 / 2.4.12: Keep dynamic scroll-padding-top matched to sticky header height
  function syncHeaderOffset() {
    if (siteHeader) {
      const offset = Math.ceil(siteHeader.getBoundingClientRect().height) + 16;
      docEl.style.setProperty('--header-offset', `${offset}px`);
    }
  }
  syncHeaderOffset();
  if (siteHeader && typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(syncHeaderOffset).observe(siteHeader);
  } else {
    window.addEventListener('resize', syncHeaderOffset, { passive: true });
  }

  function announce(msg) {
    if (a11yAnnouncer) {
      a11yAnnouncer.textContent = '';
      setTimeout(() => { a11yAnnouncer.textContent = msg; }, 50);
    }
  }

  // Load saved preferences
  const savedA11yCollapsed = localStorage.getItem('hwm_a11y_collapsed') === 'true';
  const savedTheme = localStorage.getItem('hwm_theme') || 'light';
  const savedFont = localStorage.getItem('hwm_font') || (localStorage.getItem('hwm_dyslexic') === 'true' ? 'dyslexic' : 'standard');
  const savedBionic = localStorage.getItem('hwm_bionic') === 'true';
  const savedTextSize = localStorage.getItem('hwm_text_size') || 'normal';
  const savedSpacing = localStorage.getItem('hwm_spacing') === 'true';
  const savedMotion = localStorage.getItem('hwm_motion') === 'reduced';

  // Restore toolbar collapsed/minimized state
  if (savedA11yCollapsed && a11yToolbar && a11yCollapseBtn) {
    a11yToolbar.classList.add('a11y-minimized');
    a11yCollapseBtn.setAttribute('aria-expanded', 'false');
    a11yCollapseBtn.setAttribute('aria-label', 'Expand accessibility controls panel');
    if (a11yCollapseIcon) a11yCollapseIcon.textContent = '▸';
    if (a11yStatusHint) a11yStatusHint.textContent = '(Click to expand)';
  }

  // Collapse / Minimize Toggle Handler
  if (a11yCollapseBtn && a11yToolbar) {
    a11yCollapseBtn.addEventListener('click', () => {
      const isMinimized = a11yToolbar.classList.toggle('a11y-minimized');
      a11yCollapseBtn.setAttribute('aria-expanded', !isMinimized);
      a11yCollapseBtn.setAttribute('aria-label', isMinimized ? 'Expand accessibility controls panel' : 'Collapse accessibility controls panel');
      if (a11yCollapseIcon) a11yCollapseIcon.textContent = isMinimized ? '▸' : '▾';
      if (a11yStatusHint) a11yStatusHint.textContent = isMinimized ? '(Click to expand)' : '(Click to minimize)';
      localStorage.setItem('hwm_a11y_collapsed', isMinimized);
      announce(isMinimized ? 'Accessibility controls minimized' : 'Accessibility controls expanded');
    });
  }

  const themeNames = {
    'light': 'Light',
    'dark': 'Dark',
    'high-contrast': 'High Contrast',
    'monochrome': 'Monochrome'
  };

  function applyTheme(theme) {
    const valid = themeNames[theme] ? theme : 'light';
    if (valid === 'light') {
      docEl.removeAttribute('data-theme');
    } else {
      docEl.setAttribute('data-theme', valid);
    }
    const friendly = themeNames[valid];
    if (themeLabel) themeLabel.textContent = friendly;
    if (themeToggle) themeToggle.setAttribute('aria-label', `Theme: ${friendly}. Click to cycle theme`);
  }
  applyTheme(savedTheme);

  // Restore Font Mode (Standard -> Atkinson Hyperlegible -> OpenDyslexic)
  function applyFontMode(font) {
    if (font === 'standard') {
      docEl.removeAttribute('data-font');
      docEl.removeAttribute('data-dyslexic');
      if (fontLabel) fontLabel.textContent = 'Standard';
    } else if (font === 'atkinson') {
      docEl.setAttribute('data-font', 'atkinson');
      docEl.removeAttribute('data-dyslexic');
      if (fontLabel) fontLabel.textContent = 'Atkinson';
    } else if (font === 'dyslexic') {
      docEl.setAttribute('data-font', 'dyslexic');
      docEl.setAttribute('data-dyslexic', 'true');
      if (fontLabel) fontLabel.textContent = 'OpenDyslexic';
    }
    localStorage.setItem('hwm_font', font);
  }
  applyFontMode(savedFont);

  // Font Cycler: Standard -> Atkinson Hyperlegible -> OpenDyslexic
  if (fontToggle) {
    const fonts = ['standard', 'atkinson', 'dyslexic'];
    fontToggle.addEventListener('click', () => {
      const current = docEl.getAttribute('data-font') || 'standard';
      const nextIdx = (fonts.indexOf(current) + 1) % fonts.length;
      const nextFont = fonts[nextIdx];
      applyFontMode(nextFont);
      const friendlyName = nextFont === 'atkinson' ? 'Atkinson Hyperlegible' : nextFont === 'dyslexic' ? 'OpenDyslexic' : 'Standard';
      fontToggle.setAttribute('aria-label', `Font Style: ${friendlyName}. Click to cycle font`);
      announce(`Typography set to ${friendlyName}`);
    });
  }

  // ==========================================
  // Bionic Reading Algorithm & Controller
  // ==========================================
  let isBionicActive = false;
  const bionicOriginalMap = new Map();

  function bionicFormatText(text) {
    // Split into tokens preserving spaces and punctuation
    return text.replace(/([A-Za-z0-9]+)/g, (word) => {
      const len = word.length;
      if (len === 1) {
        return `<span class="bionic-word"><b class="bionic-fixation">${word}</b></span>`;
      }
      // Fixation length: roughly 40-50% of the word length
      const fixLen = len <= 3 ? 1 : len <= 6 ? 2 : Math.ceil(len * 0.45);
      const fixation = word.slice(0, fixLen);
      const rest = word.slice(fixLen);
      return `<span class="bionic-word"><b class="bionic-fixation">${fixation}</b>${rest}</span>`;
    });
  }

  function enableBionicReading() {
    if (isBionicActive) return;
    const targets = document.querySelectorAll(
      'main p, main li, main h1, main h2, main h3, main blockquote, main .card-text, main .faq-answer p, main .glossary-list dd, main .form-hint, main .section-lead, main .badge-chip'
    );

    targets.forEach((el) => {
      // Don't format inside inputs, buttons, or piano widget
      if (el.closest('.piano-widget') || el.closest('#matcher-output') || el.closest('button')) return;
      if (!bionicOriginalMap.has(el)) {
        bionicOriginalMap.set(el, el.innerHTML);
      }
      // Process text nodes inside element without clobbering children tags
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
      const textNodes = [];
      let node;
      while ((node = walker.nextNode())) {
        if (node.nodeValue.trim().length > 0 && node.parentElement && !node.parentElement.classList.contains('bionic-fixation')) {
          textNodes.push(node);
        }
      }
      textNodes.forEach((tNode) => {
        const span = document.createElement('span');
        span.innerHTML = bionicFormatText(tNode.nodeValue);
        tNode.replaceWith(span);
      });
    });

    isBionicActive = true;
    docEl.setAttribute('data-bionic', 'true');
    if (bionicToggle) bionicToggle.setAttribute('aria-pressed', 'true');
    localStorage.setItem('hwm_bionic', 'true');
    announce('Bionic Reading mode enabled');
  }

  function disableBionicReading() {
    if (!isBionicActive) return;
    bionicOriginalMap.forEach((originalHTML, el) => {
      if (el && el.isConnected) {
        el.innerHTML = originalHTML;
      }
    });
    bionicOriginalMap.clear();
    isBionicActive = false;
    docEl.removeAttribute('data-bionic');
    if (bionicToggle) bionicToggle.setAttribute('aria-pressed', 'false');
    localStorage.setItem('hwm_bionic', 'false');
    announce('Bionic Reading mode disabled');
  }

  if (bionicToggle) {
    bionicToggle.addEventListener('click', () => {
      if (isBionicActive) {
        disableBionicReading();
      } else {
        enableBionicReading();
      }
    });
  }

  // Restore Bionic state on page load
  if (savedBionic) {
    // Wait until DOM is ready to transform content
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', enableBionicReading);
    } else {
      setTimeout(enableBionicReading, 100);
    }
  }
  const textSizeNames = {
    'normal': { short: 'A', label: 'Standard' },
    'large': { short: 'A+', label: 'Large (+25%)' },
    'xlarge': { short: 'A++', label: 'X-Large (+50%)' }
  };

  function applyTextSize(size) {
    const valid = textSizeNames[size] ? size : 'normal';
    if (valid === 'normal') {
      docEl.removeAttribute('data-text-size');
    } else {
      docEl.setAttribute('data-text-size', valid);
    }
    if (textSizeLabel) textSizeLabel.textContent = textSizeNames[valid].short;
    if (textSizeToggle) {
      textSizeToggle.setAttribute('data-current', valid);
      textSizeToggle.setAttribute('aria-label', `Text size: ${textSizeNames[valid].label}. Click to cycle text size`);
    }
  }
  applyTextSize(savedTextSize);

  if (savedSpacing) {
    docEl.setAttribute('data-text-spacing', 'expanded');
    if (spacingToggle) spacingToggle.setAttribute('aria-pressed', 'true');
  }
  if (savedMotion) {
    docEl.setAttribute('data-motion', 'reduced');
    if (motionToggle) motionToggle.setAttribute('aria-pressed', 'true');
  }

  // Theme Cycler: Light -> Dark -> High-Contrast -> Monochrome (EAA Compliant)
  if (themeToggle) {
    const themes = ['light', 'dark', 'high-contrast', 'monochrome'];
    themeToggle.addEventListener('click', () => {
      const current = docEl.getAttribute('data-theme') || 'light';
      const nextIdx = (themes.indexOf(current) + 1) % themes.length;
      const nextTheme = themes[nextIdx];
      applyTheme(nextTheme);
      localStorage.setItem('hwm_theme', nextTheme);
      announce(`Visual theme updated to ${themeNames[nextTheme]}`);
    });
  }

  // Text Sizing Cycler (SC 1.4.4 / 1.4.8: Normal -> Large +25% -> X-Large +50%)
  if (textSizeToggle) {
    const textSizes = ['normal', 'large', 'xlarge'];
    textSizeToggle.addEventListener('click', () => {
      const current = docEl.getAttribute('data-text-size') || 'normal';
      const nextIdx = (textSizes.indexOf(current) + 1) % textSizes.length;
      const nextSize = textSizes[nextIdx];
      applyTextSize(nextSize);
      localStorage.setItem('hwm_text_size', nextSize);
      announce(`Text size set to ${textSizeNames[nextSize].label}`);
    });
  }

  // Text Spacing Override (WCAG SC 1.4.12: Letter & Line Spacing)
  if (spacingToggle) {
    spacingToggle.addEventListener('click', () => {
      const isExpanded = docEl.getAttribute('data-text-spacing') === 'expanded';
      if (isExpanded) {
        docEl.removeAttribute('data-text-spacing');
        spacingToggle.setAttribute('aria-pressed', 'false');
        localStorage.setItem('hwm_spacing', 'false');
        announce('Standard text spacing restored');
      } else {
        docEl.setAttribute('data-text-spacing', 'expanded');
        spacingToggle.setAttribute('aria-pressed', 'true');
        localStorage.setItem('hwm_spacing', 'true');
        announce('Expanded text spacing enabled (WCAG SC 1.4.12)');
      }
    });
  }

  // Motion Reducer / Killswitch (WCAG SC 2.3.3: Animation from Interactions)
  if (motionToggle) {
    motionToggle.addEventListener('click', () => {
      const isReduced = docEl.getAttribute('data-motion') === 'reduced';
      if (isReduced) {
        docEl.removeAttribute('data-motion');
        motionToggle.setAttribute('aria-pressed', 'false');
        localStorage.setItem('hwm_motion', 'standard');
        announce('Standard animation enabled');
      } else {
        docEl.setAttribute('data-motion', 'reduced');
        motionToggle.setAttribute('aria-pressed', 'true');
        localStorage.setItem('hwm_motion', 'reduced');
        announce('Animations and smooth motion disabled');
      }
    });
  }

  // Mobile Navigation Drawer Toggle with Focus Management & Outside-Click Dismissal
  const navToggleBtn = document.getElementById('nav-toggle');
  const primaryNavMenu = document.getElementById('primary-nav-menu');
  const navBar = document.querySelector('.navbar');

  if (navToggleBtn && primaryNavMenu) {
    const navLinksList = Array.from(primaryNavMenu.querySelectorAll('.nav-link'));

    function closeMobileNav(returnFocus) {
      if (!primaryNavMenu.classList.contains('nav-open')) return;
      primaryNavMenu.classList.remove('nav-open');
      navToggleBtn.setAttribute('aria-expanded', 'false');
      if (returnFocus) navToggleBtn.focus();
      announce('Navigation menu closed');
    }

    navToggleBtn.addEventListener('click', () => {
      const isExpanded = navToggleBtn.getAttribute('aria-expanded') === 'true';
      if (isExpanded) {
        closeMobileNav(false);
      } else {
        navToggleBtn.setAttribute('aria-expanded', 'true');
        primaryNavMenu.classList.add('nav-open');
        announce('Navigation menu opened');
        if (navLinksList.length) navLinksList[0].focus();
      }
    });

    // Close menu when a navigation link is clicked
    navLinksList.forEach((link) => {
      link.addEventListener('click', () => {
        closeMobileNav(false);
      });
    });

    // Close menu on outside click
    document.addEventListener('click', (e) => {
      if (primaryNavMenu.classList.contains('nav-open') && navBar && !navBar.contains(e.target)) {
        closeMobileNav(false);
      }
    });

    // Keyboard Trap Containment & Escape Dismissal (WCAG 2.1.2 / 2.4.3)
    document.addEventListener('keydown', (e) => {
      if (!primaryNavMenu.classList.contains('nav-open')) return;
      if (e.key === 'Escape') {
        closeMobileNav(true);
        return;
      }
      if (e.key === 'Tab' && navLinksList.length) {
        const firstEl = navToggleBtn;
        const lastEl = navLinksList[navLinksList.length - 1];
        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    });

    // Scroll-Aware Active Section Indicator (WCAG AAA SC 2.4.8 Location)
    if (typeof IntersectionObserver !== 'undefined') {
      const linkById = new Map();
      navLinksList.forEach((link) => {
        const href = link.getAttribute('href');
        if (href && href.startsWith('#')) {
          linkById.set(href.slice(1), link);
        }
      });

      const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            navLinksList.forEach((l) => l.removeAttribute('aria-current'));
            const activeLink = linkById.get(entry.target.id);
            if (activeLink) activeLink.setAttribute('aria-current', 'location');
          }
        });
      }, { rootMargin: '-25% 0px -60% 0px', threshold: 0 });

      linkById.forEach((_, id) => {
        const sec = document.getElementById(id);
        if (sec) sectionObserver.observe(sec);
      });
    }
  }

  // ==========================================
  // 2. Interactive Web Audio API Piano Widget
  // ==========================================
  let audioCtx = null;
  let currentOctaveMultiplier = 1.0; // 1.0 = C4-C5; 0.5 = C3-C4 (Bass)
  let isPianoMuted = localStorage.getItem('hwm_piano_muted') === 'true';

  const octave3Btn = document.getElementById('octave-3-btn');
  const octave4Btn = document.getElementById('octave-4-btn');
  const pianoMuteBtn = document.getElementById('piano-mute-btn');
  const pianoMuteIcon = document.getElementById('piano-mute-icon');
  const pianoMuteLabel = document.getElementById('piano-mute-label');
  const pianoKeys = Array.from(document.querySelectorAll('.piano-keyboard button'));

  function applyMuteState(muted) {
    isPianoMuted = muted;
    if (pianoMuteBtn) {
      pianoMuteBtn.setAttribute('aria-pressed', String(muted));
      pianoMuteBtn.setAttribute(
        'aria-label',
        muted ? 'Unmute piano audio' : 'Mute piano audio for silent visual exploration'
      );
    }
    if (pianoMuteIcon) pianoMuteIcon.textContent = muted ? '🔇' : '🔊';
    if (pianoMuteLabel) pianoMuteLabel.textContent = muted ? 'Sound: Muted' : 'Sound: On';
    localStorage.setItem('hwm_piano_muted', String(muted));
  }
  applyMuteState(isPianoMuted);

  if (pianoMuteBtn) {
    pianoMuteBtn.addEventListener('click', () => {
      applyMuteState(!isPianoMuted);
      announce(isPianoMuted ? 'Piano audio muted for silent visual mode' : 'Piano audio enabled');
    });
  }

  function updateKeyAriaLabels(baseOctave) {
    pianoKeys.forEach((key) => {
      const note = key.getAttribute('data-note') || '';
      const kbdEl = key.querySelector('.piano-key-kbd');
      const kbdHint = kbdEl ? ` (Key ${kbdEl.textContent.trim()})` : '';
      if (note === 'C5') {
        key.setAttribute('aria-label', `Play natural note C${baseOctave + 1}${kbdHint}`);
      } else if (note.endsWith('#')) {
        const letter = note.charAt(0);
        key.setAttribute('aria-label', `Play sharp note ${letter} sharp ${baseOctave}${kbdHint}`);
      } else {
        key.setAttribute('aria-label', `Play natural note ${note}${baseOctave}${kbdHint}`);
      }
    });
  }

  function setOctave(octaveNumber, shouldAnnounce) {
    const isBass = octaveNumber === 3;
    currentOctaveMultiplier = isBass ? 0.5 : 1.0;

    if (octave3Btn) octave3Btn.setAttribute('aria-pressed', String(isBass));
    if (octave4Btn) octave4Btn.setAttribute('aria-pressed', String(!isBass));

    const fsOct3 = document.getElementById('fs-octave-3-btn');
    const fsOct4 = document.getElementById('fs-octave-4-btn');
    if (fsOct3) fsOct3.setAttribute('aria-pressed', String(isBass));
    if (fsOct4) fsOct4.setAttribute('aria-pressed', String(!isBass));

    updateKeyAriaLabels(isBass ? 3 : 4);

    if (shouldAnnounce) {
      announce(
        isBass
          ? 'Piano register shifted to Lower Bass Octave C3 to C4'
          : 'Piano register shifted to Standard Octave C4 to C5'
      );
    }
  }

  if (octave3Btn && octave4Btn) {
    octave3Btn.addEventListener('click', () => setOctave(3, true));
    octave4Btn.addEventListener('click', () => setOctave(4, true));
  }

  function initAudio() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        audioCtx = new AudioContext();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  // Note Frequencies (Full C4 to C5 Chromatic Octave: Naturals & Sharps)
  const noteFrequencies = {
    'C': 261.63,
    'C#': 277.18,
    'D': 293.66,
    'D#': 311.13,
    'E': 329.63,
    'F': 349.23,
    'F#': 369.99,
    'G': 392.00,
    'G#': 415.30,
    'A': 440.00,
    'A#': 466.16,
    'B': 493.88,
    'C5': 523.25
  };

  function playTone(freq) {
    // Optional haptic tap on mobile devices (EAA / Sensory ergonomics)
    if (navigator.vibrate) {
      try { navigator.vibrate(12); } catch (e) {}
    }

    if (isPianoMuted) return;

    initAudio();
    if (!audioCtx) return;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    // Warm piano-like timbre synthesis
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * currentOctaveMultiplier, audioCtx.currentTime);

    // Dynamic ADSR envelope
    const now = audioCtx.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.4, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + 1.2);
  }

  pianoKeys.forEach((key, index) => {
    const note = key.getAttribute('data-note');
    let lastPointerTime = 0;

    function trigger() {
      key.classList.add('active');
      const baseFreq = noteFrequencies[note];
      if (baseFreq) {
        playTone(baseFreq);
      }
      setTimeout(() => key.classList.remove('active'), 200);
    }

    // Immediate zero-latency playback & multi-touch chord support
    key.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      lastPointerTime = Date.now();
      trigger();
    });

    // Fallback for assistive tech / programmatic click without double-triggering
    key.addEventListener('click', () => {
      if (Date.now() - lastPointerTime < 400) return;
      trigger();
    });

    // Roving Tabindex & Arrow Navigation (WCAG 2.1.1 / 2.4.3 APG Toolbar Pattern)
    key.addEventListener('keydown', (e) => {
      let targetIndex = -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        targetIndex = (index + 1) % pianoKeys.length;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        targetIndex = (index - 1 + pianoKeys.length) % pianoKeys.length;
      } else if (e.key === 'Home') {
        targetIndex = 0;
      } else if (e.key === 'End') {
        targetIndex = pianoKeys.length - 1;
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        trigger();
        return;
      }

      if (targetIndex !== -1) {
        e.preventDefault();
        pianoKeys[index].setAttribute('tabindex', '-1');
        pianoKeys[targetIndex].setAttribute('tabindex', '0');
        pianoKeys[targetIndex].focus();
      }
    });
  });

  // Keyboard shortcut listener (Natural keys 1-8, Sharps Q, W, E, R, T or standard keys)
  const keyMap = {
    '1': 'C', 'c': 'C',
    'q': 'C#',
    '2': 'D', 'd': 'D',
    'w': 'D#',
    '3': 'E', 'e': 'E',
    '4': 'F', 'f': 'F',
    'r': 'F#',
    '5': 'G', 'g': 'G',
    't': 'G#',
    '6': 'A', 'a': 'A',
    'y': 'A#',
    '7': 'B', 'b': 'B',
    '8': 'C5', 'c5': 'C5'
  };

  window.addEventListener('keydown', (e) => {
    // Ignore when typing in form fields
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      return;
    }
    const note = keyMap[e.key.toLowerCase()];
    if (note && noteFrequencies[note]) {
      const keyElem = document.querySelector(`[data-note="${note}"]`);
      if (keyElem) {
        keyElem.classList.add('active');
        playTone(noteFrequencies[note]);
        setTimeout(() => keyElem.classList.remove('active'), 200);
      }
    }
  });

  // ==========================================
  // Fullscreen / Rotated Mobile Piano Controller
  // ==========================================
  const pianoWidget = document.querySelector('.piano-widget');
  const pianoFullscreenBtn = document.getElementById('piano-fullscreen-btn');
  const pianoFsIcon = document.getElementById('piano-fs-icon');
  const pianoFsLabel = document.getElementById('piano-fs-label');
  const pianoFsOverlay = document.getElementById('piano-fs-overlay');
  const pianoFsCloseBtn = document.getElementById('piano-fs-close-btn');
  const fsOctave3Btn = document.getElementById('fs-octave-3-btn');
  const fsOctave4Btn = document.getElementById('fs-octave-4-btn');
  let isPianoFullscreen = false;

  function isMobileScreen() {
    return window.innerWidth <= 820 || ('ontouchstart' in window);
  }

  function showFsOverlay() {
    if (pianoFsOverlay) {
      pianoFsOverlay.classList.add('piano-fs-overlay-visible');
      pianoFsOverlay.setAttribute('aria-hidden', 'false');
    }
  }

  function hideFsOverlay() {
    if (pianoFsOverlay) {
      pianoFsOverlay.classList.remove('piano-fs-overlay-visible');
      pianoFsOverlay.setAttribute('aria-hidden', 'true');
    }
  }

  function closePianoFullscreen() {
    if (!isPianoFullscreen || !pianoWidget) return;
    isPianoFullscreen = false;
    pianoWidget.classList.remove('piano-fullscreen-active', 'piano-rotated-landscape');
    document.body.classList.remove('piano-modal-open');
    hideFsOverlay();
    if (pianoFsIcon) pianoFsIcon.textContent = '🔄';
    if (pianoFsLabel) pianoFsLabel.textContent = 'Rotate & Play Fullscreen';
    if (pianoFullscreenBtn) {
      pianoFullscreenBtn.setAttribute('aria-label', 'Open rotated fullscreen piano for two-handed play');
    }

    // Try exiting native fullscreen if active
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    }
    // Unlock screen orientation if supported
    if (screen.orientation && screen.orientation.unlock) {
      try { screen.orientation.unlock(); } catch (e) {}
    }
    if (pianoFullscreenBtn && pianoFullscreenBtn.offsetParent !== null) {
      pianoFullscreenBtn.focus();
    }
    announce('Exited fullscreen piano');
  }

  function openPianoFullscreen() {
    if (!pianoWidget) return;
    initAudio();
    isPianoFullscreen = true;
    pianoWidget.classList.add('piano-fullscreen-active');
    document.body.classList.add('piano-modal-open');
    showFsOverlay();

    if (pianoFsIcon) pianoFsIcon.textContent = '✕';
    if (pianoFsLabel) pianoFsLabel.textContent = 'Exit Fullscreen';
    if (pianoFullscreenBtn) {
      pianoFullscreenBtn.setAttribute('aria-label', 'Exit fullscreen piano mode');
    }

    const isPortrait = window.matchMedia('(orientation: portrait)').matches || window.innerHeight > window.innerWidth;

    // Attempt Native Fullscreen & Screen Orientation Lock (Android/Chromium)
    if (pianoWidget.requestFullscreen) {
      pianoWidget.requestFullscreen().then(() => {
        if (screen.orientation && screen.orientation.lock) {
          screen.orientation.lock('landscape').catch(() => {
            // If orientation lock fails or isn't permitted in portrait, apply CSS rotation
            if (isPortrait && isMobileScreen()) {
              pianoWidget.classList.add('piano-rotated-landscape');
            }
          });
        } else if (isPortrait && isMobileScreen()) {
          pianoWidget.classList.add('piano-rotated-landscape');
        }
      }).catch(() => {
        if (isPortrait && isMobileScreen()) {
          pianoWidget.classList.add('piano-rotated-landscape');
        }
      });
    } else if (pianoWidget.webkitRequestFullscreen) {
      pianoWidget.webkitRequestFullscreen();
      if (isPortrait && isMobileScreen()) {
        pianoWidget.classList.add('piano-rotated-landscape');
      }
    } else {
      // iOS Safari fallback: CSS simulated landscape modal
      if (isPortrait && isMobileScreen()) {
        pianoWidget.classList.add('piano-rotated-landscape');
      }
    }

    if (pianoFsCloseBtn) {
      setTimeout(() => pianoFsCloseBtn.focus(), 100);
    }
    announce('Entered fullscreen piano mode. Play with full width.');
  }

  if (pianoFullscreenBtn) {
    pianoFullscreenBtn.addEventListener('click', () => {
      if (isPianoFullscreen) {
        closePianoFullscreen();
      } else {
        openPianoFullscreen();
      }
    });
  }

  // Overlay close button
  if (pianoFsCloseBtn) {
    pianoFsCloseBtn.addEventListener('click', closePianoFullscreen);
  }

  // Overlay octave buttons — mirror the main octave buttons via shared setOctave helper
  if (fsOctave3Btn) {
    fsOctave3Btn.addEventListener('click', () => setOctave(3, true));
  }

  if (fsOctave4Btn) {
    fsOctave4Btn.addEventListener('click', () => setOctave(4, true));
  }

  // Handle Escape key to exit fullscreen piano
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isPianoFullscreen) {
      closePianoFullscreen();
    }
  });

  // Handle native orientation change or native fullscreen exit
  window.addEventListener('orientationchange', () => {
    if (isPianoFullscreen && pianoWidget) {
      setTimeout(() => {
        const isNowLandscape = window.innerWidth > window.innerHeight;
        if (isNowLandscape) {
          pianoWidget.classList.remove('piano-rotated-landscape');
        } else if (isMobileScreen()) {
          pianoWidget.classList.add('piano-rotated-landscape');
        }
      }, 150);
    }
  });

  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && isPianoFullscreen) {
      closePianoFullscreen();
    }
  });

  // ==========================================
  // 3. Guided Lesson Matcher Form
  // ==========================================
  const matcherForm = document.getElementById('lesson-matcher-form');
  const matcherOutput = document.getElementById('matcher-output');
  const matcherPreview = document.getElementById('matcher-preview');
  const mailtoBtn = document.getElementById('matcher-email-btn');
  const whatsappBtn = document.getElementById('matcher-whatsapp-btn');
  const copyBtn = document.getElementById('matcher-copy-btn');
  let currentEnquiryText = '';

  if (matcherForm) {
    matcherForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const learner = matcherForm.querySelector('input[name="learner"]:checked')?.value || 'Not specified';
      const experience = matcherForm.querySelector('select[name="experience"]')?.value || 'Beginner';
      const goals = Array.from(matcherForm.querySelectorAll('input[name="goals"]:checked')).map(el => el.value);
      const accessibility = Array.from(matcherForm.querySelectorAll('input[name="accessibility"]:checked')).map(el => el.value);
      const name = matcherForm.querySelector('input[name="name"]')?.value || '';
      const notes = matcherForm.querySelector('textarea[name="notes"]')?.value || '';

      currentEnquiryText = 
`Hello Hannah,

I would like to enquire about piano tuition:
- Student Name / Contact: ${name || 'Prospective Student'}
- Learner Profile: ${learner}
- Experience Level: ${experience}
- Primary Goals: ${goals.length ? goals.join(', ') : 'Fun & Foundation'}
- Accessibility / SEN / BSL needs: ${accessibility.length ? accessibility.join(', ') : 'None specified'}
- Additional Notes: ${notes || 'Looking forward to hearing from you.'}

Thank you!`;

      // Update Buttons
      if (mailtoBtn) {
        const subject = encodeURIComponent(`Piano Tuition Enquiry - ${name || 'New Student'}`);
        const body = encodeURIComponent(currentEnquiryText);
        mailtoBtn.href = `mailto:info@hannahwattsmusic.co.uk?subject=${subject}&body=${body}`;
      }

      if (whatsappBtn) {
        const waText = encodeURIComponent(currentEnquiryText);
        whatsappBtn.href = `https://wa.me/447513885245?text=${waText}`;
      }

      if (matcherPreview) {
        matcherPreview.textContent = currentEnquiryText;
      }

      if (matcherOutput) {
        matcherOutput.style.display = 'block';
        matcherOutput.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        matcherOutput.focus();
        announce('Your personalized lesson enquiry has been generated below. You can review the message and send via WhatsApp, email, or copy it.');
      }
    });
  }

  // Copy Enquiry to Clipboard Button
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      if (!currentEnquiryText) return;
      navigator.clipboard.writeText(currentEnquiryText).then(() => {
        const originalText = copyBtn.textContent;
        copyBtn.textContent = '✅ Copied to Clipboard!';
        announce('Enquiry note copied to clipboard');
        setTimeout(() => {
          copyBtn.textContent = originalText;
        }, 3000);
      }).catch(() => {
        announce('Unable to copy automatically. Please copy text manually.');
      });
    });
  }

  // ==========================================
  // 4. Back to Top Accessible Button
  // ==========================================
  const backToTopBtn = document.getElementById('btn-back-to-top');

  if (backToTopBtn) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 300) {
        backToTopBtn.style.display = 'inline-flex';
      } else {
        backToTopBtn.style.display = 'none';
      }
    }, { passive: true });

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      const mainHeader = document.getElementById('page-top') || document.querySelector('h1');
      if (mainHeader) {
        mainHeader.setAttribute('tabindex', '-1');
        mainHeader.focus();
      }
    });
  }

})();
