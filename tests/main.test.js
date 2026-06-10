/**
 * @jest-environment jsdom
 */

const { setupDOM } = require('./setup');

let mod;

beforeEach(() => {
  jest.useFakeTimers();
  // Reset module cache so main.js re-executes with fresh DOM
  jest.resetModules();
  setupDOM();

  // Stub APIs that jsdom doesn't support
  window.requestAnimationFrame = (cb) => setTimeout(cb, 16);
  window.getComputedStyle = () => ({ getPropertyValue: () => '0s' });
  Element.prototype.getBoundingClientRect = function () {
    return { top: 0, bottom: 100, left: 0, right: 100, width: 100, height: 100 };
  };
  // localStorage stub — must be configurable so it can be redefined each run
  const store = {};
  Object.defineProperty(window, 'localStorage', {
    value: {
      getItem: (k) => store[k] ?? null,
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; },
      clear: () => { Object.keys(store).forEach(k => delete store[k]); },
    },
    writable: true,
    configurable: true,
  });

  // HTMLMediaElement stubs
  HTMLMediaElement.prototype.play = jest.fn().mockResolvedValue(undefined);
  HTMLMediaElement.prototype.pause = jest.fn();
  HTMLMediaElement.prototype.load = jest.fn();

  // IntersectionObserver stub
  global.IntersectionObserver = class {
    constructor(cb) { this._cb = cb; }
    observe() {}
    unobserve() {}
    disconnect() {}
  };

  mod = require('../main');
});

afterEach(() => {
  jest.useRealTimers();
});

// =====================================================================
// Counter Animation
// =====================================================================
describe('animateCounter', () => {
  test('counts up to the target value', () => {
    const el = document.createElement('span');
    el.textContent = '0';
    mod.animateCounter(el, 60);

    // Each tick is 30 ms, increment = 60/60 = 1 per tick
    // After 60 ticks (1800 ms) it should reach 60
    jest.advanceTimersByTime(1800);
    expect(Number(el.textContent)).toBe(60);
  });

  test('stops exactly at the target (no overshoot)', () => {
    const el = document.createElement('span');
    mod.animateCounter(el, 10);
    jest.advanceTimersByTime(5000); // well past completion
    expect(Number(el.textContent)).toBe(10);
  });

  test('works with target of 0', () => {
    const el = document.createElement('span');
    mod.animateCounter(el, 0);
    jest.advanceTimersByTime(100);
    expect(Number(el.textContent)).toBe(0);
  });
});

// =====================================================================
// Quiz Module
// =====================================================================
describe('Quiz', () => {
  test('answerQuiz advances through questions', () => {
    mod.startQuiz();
    expect(mod.currentQuizQuestion).toBe(0);

    mod.answerQuiz(1);
    expect(mod.currentQuizQuestion).toBe(1);
    expect(mod.quizAnswers).toContain(1);

    mod.answerQuiz(2);
    expect(mod.currentQuizQuestion).toBe(2);
  });

  test('answerQuiz shows result after last question', () => {
    mod.startQuiz();
    const content = document.getElementById('quizContent');

    mod.answerQuiz(0); // Q1
    mod.answerQuiz(0); // Q2
    mod.answerQuiz(0); // Q3 → triggers showQuizResult

    expect(content.innerHTML).toContain('quiz-result');
  });

  test('showQuizResult picks the most frequent answer', () => {
    mod.startQuiz();
    // Answer: 2, 2, 1 → most frequent = 2 → index 2 = Fantasy/Animation
    mod.answerQuiz(2);
    mod.answerQuiz(2);
    mod.answerQuiz(1);

    const content = document.getElementById('quizContent');
    expect(content.innerHTML).toContain('Fantasy');
  });

  test('startQuiz resets state and opens overlay', () => {
    mod.startQuiz();
    const overlay = document.getElementById('quizOverlay');
    expect(overlay.classList.contains('active')).toBe(true);
    expect(mod.currentQuizQuestion).toBe(0);
    expect(mod.quizAnswers.length).toBe(0);
  });

  test('closeQuiz removes active class from overlay', () => {
    mod.startQuiz();
    mod.closeQuiz();
    const overlay = document.getElementById('quizOverlay');
    expect(overlay.classList.contains('active')).toBe(false);
  });

  test('renderQuizQuestion displays current question text', () => {
    mod.startQuiz();
    const content = document.getElementById('quizContent');
    expect(content.innerHTML).toContain(mod.quizQuestions[0].question);
  });
});

// =====================================================================
// Project Filter
// =====================================================================
describe('Project Filter', () => {
  test('clicking "all" filter shows all project cards', () => {
    const allBtn = document.querySelector('.filter-btn[data-filter="all"]');
    allBtn.click();
    const cards = document.querySelectorAll('.project-card');
    cards.forEach(card => {
      expect(card.classList.contains('hidden')).toBe(false);
    });
  });

  test('clicking a category filter hides non-matching cards', () => {
    const designBtn = document.querySelector('.filter-btn[data-filter="Design"]');
    designBtn.click();

    const cards = document.querySelectorAll('.project-card');
    cards.forEach(card => {
      if (card.dataset.category === 'Design') {
        expect(card.classList.contains('hidden')).toBe(false);
      } else {
        expect(card.classList.contains('hidden')).toBe(true);
      }
    });
  });

  test('filter button gets active class on click', () => {
    const designBtn = document.querySelector('.filter-btn[data-filter="Design"]');
    designBtn.click();
    expect(designBtn.classList.contains('active')).toBe(true);

    const allBtn = document.querySelector('.filter-btn[data-filter="all"]');
    expect(allBtn.classList.contains('active')).toBe(false);
  });
});

// =====================================================================
// i18n (Internationalization)
// =====================================================================
describe('i18n', () => {
  test('applyLanguage switches to Chinese', () => {
    mod.applyLanguage('zh');
    expect(mod.currentLang).toBe('zh');

    const homeLink = document.querySelector('[data-i18n="nav_home"]');
    expect(homeLink.textContent).toBe('首页');
  });

  test('applyLanguage switches back to English', () => {
    mod.applyLanguage('zh');
    mod.applyLanguage('en');
    expect(mod.currentLang).toBe('en');

    const homeLink = document.querySelector('[data-i18n="nav_home"]');
    expect(homeLink.textContent).toBe('Home');
  });

  test('toggleLanguage flips between en and zh', () => {
    expect(mod.currentLang).toBe('en');
    mod.toggleLanguage();
    expect(mod.currentLang).toBe('zh');
    mod.toggleLanguage();
    expect(mod.currentLang).toBe('en');
  });

  test('applyLanguage updates the html lang attribute', () => {
    mod.applyLanguage('zh');
    expect(document.documentElement.lang).toBe('zh-CN');
    mod.applyLanguage('en');
    expect(document.documentElement.lang).toBe('en');
  });

  test('applyLanguage updates all data-i18n elements', () => {
    mod.applyLanguage('zh');
    const aboutTitle = document.querySelector('[data-i18n="about_title"]');
    expect(aboutTitle.textContent).toBe('关于我');

    const portfolioTitle = document.querySelector('[data-i18n="portfolio_title"]');
    expect(portfolioTitle.textContent).toBe('精选作品');
  });

  test('applyLanguage updates quiz data arrays', () => {
    mod.applyLanguage('zh');
    expect(mod.quizQuestions[0].question).toContain('什么样的故事');
  });

  test('applyLanguage updates lang toggle button text', () => {
    mod.applyLanguage('zh');
    const toggle = document.getElementById('langToggle');
    const spans = toggle.querySelectorAll('span');
    expect(spans[2].className).toBe('lang-active');
    expect(spans[0].className).toBe('lang-inactive');
  });
});

// =====================================================================
// Color Generator
// =====================================================================
describe('generateColors', () => {
  test('sets background on all color swatches', () => {
    mod.generateColors();
    jest.advanceTimersByTime(2000); // allow staggered timeouts

    const swatches = document.querySelectorAll('.color-swatch');
    swatches.forEach(swatch => {
      expect(swatch.style.background).not.toBe('');
    });
  });

  test('applies transform animation to swatches', () => {
    mod.generateColors();
    // Initially, swatches should be scaled to 0
    const swatch = document.querySelector('.color-swatch');
    expect(swatch.style.transform).toContain('scale(0)');
  });
});

// =====================================================================
// Theme Toggle
// =====================================================================
describe('Theme Toggle', () => {
  beforeEach(() => {
    // initThemeToggle runs inside initAllAnimations (after loader countdown).
    // Call it directly so the click listener is attached.
    mod.initThemeToggle();
  });

  test('initThemeToggle creates a working toggle', () => {
    const btn = document.getElementById('themeToggle');
    btn.click();
    expect(document.body.classList.contains('light-theme')).toBe(true);
    expect(localStorage.getItem('theme')).toBe('light');
  });

  test('clicking theme toggle twice returns to dark', () => {
    const btn = document.getElementById('themeToggle');
    btn.click(); // → light
    btn.click(); // → dark
    expect(document.body.classList.contains('light-theme')).toBe(false);
    expect(localStorage.getItem('theme')).toBe('dark');
  });

  test('theme icon changes between sun and moon', () => {
    const btn = document.getElementById('themeToggle');
    const icon = btn.querySelector('.theme-icon');

    btn.click();
    expect(icon.textContent).toBe('🌙');

    btn.click();
    expect(icon.textContent).toBe('☀️');
  });
});

// =====================================================================
// Contact Form
// =====================================================================
describe('Contact Form (handleSubmit)', () => {
  test('hides form and shows success message', () => {
    const form = document.getElementById('contactForm');
    const success = document.getElementById('formSuccess');
    const event = new Event('submit', { cancelable: true });

    mod.handleSubmit(event);

    expect(form.style.display).toBe('none');
    expect(success.classList.contains('show')).toBe(true);
  });

  test('restores form after timeout', () => {
    const form = document.getElementById('contactForm');
    const success = document.getElementById('formSuccess');
    const event = new Event('submit', { cancelable: true });

    mod.handleSubmit(event);
    jest.advanceTimersByTime(4000);

    expect(form.style.display).toBe('block');
    expect(success.classList.contains('show')).toBe(false);
  });
});

// =====================================================================
// Project Modal
// =====================================================================
describe('Project Modal', () => {
  test('openProjectModal populates modal fields and activates it', () => {
    mod.openProjectModal(0);
    const modal = document.getElementById('projectModal');
    expect(modal.classList.contains('active')).toBe(true);
    expect(document.getElementById('modalTitle').textContent).toBe('Alaska Gulf');
    expect(document.getElementById('modalCategory').textContent).toBe('Music Video');
    expect(document.getElementById('modalClient').textContent).toBe('Independent Artist');
  });

  test('closeProjectModal removes active class and restores scroll', () => {
    mod.openProjectModal(0);
    mod.closeProjectModal();
    const modal = document.getElementById('projectModal');
    expect(modal.classList.contains('active')).toBe(false);
    expect(document.body.style.overflow).toBe('auto');
  });

  test('openProjectModal with gallery images populates gallery', () => {
    // Index 6 has gallery images
    mod.openProjectModal(6);
    const gallery = document.getElementById('modalGallery');
    expect(gallery.children.length).toBeGreaterThan(0);
    expect(gallery.querySelector('img')).not.toBeNull();
  });

  test('clicking modal backdrop closes it', () => {
    mod.openProjectModal(0);
    const modal = document.getElementById('projectModal');
    // Simulate clicking the modal backdrop (target === currentTarget)
    const event = new MouseEvent('click', { bubbles: true });
    Object.defineProperty(event, 'target', { value: modal });
    modal.dispatchEvent(event);
    expect(modal.classList.contains('active')).toBe(false);
  });
});

// =====================================================================
// Resources / QR Code overlays
// =====================================================================
describe('Overlay controls', () => {
  test('showResources opens resources overlay', () => {
    mod.showResources();
    expect(document.getElementById('resourcesOverlay').classList.contains('active')).toBe(true);
  });

  test('closeResources closes resources overlay', () => {
    mod.showResources();
    mod.closeResources();
    expect(document.getElementById('resourcesOverlay').classList.contains('active')).toBe(false);
  });

  test('openQRCode opens QR overlay and hides scroll', () => {
    mod.openQRCode();
    expect(document.getElementById('qrOverlay').classList.contains('active')).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
  });

  test('closeQRCode closes QR overlay and restores scroll', () => {
    mod.openQRCode();
    // closeQRCode checks e.target; pass null to skip guard
    mod.closeQRCode(null);
    expect(document.getElementById('qrOverlay').classList.contains('active')).toBe(false);
    expect(document.body.style.overflow).toBe('auto');
  });
});

// =====================================================================
// Video Modal
// =====================================================================
describe('Video Modal', () => {
  test('openVideoModal activates overlay and loads source', () => {
    mod.openVideoModal('video.mp4');
    expect(document.getElementById('videoOverlay').classList.contains('active')).toBe(true);
    expect(document.getElementById('videoModalSource').src).toContain('video.mp4');
  });

  test('closeVideoModal deactivates overlay and pauses video', () => {
    mod.openVideoModal('video.mp4');
    mod.closeVideoModal(null);
    expect(document.getElementById('videoOverlay').classList.contains('active')).toBe(false);
  });
});

// =====================================================================
// Photo Viewer
// =====================================================================
describe('Photo Viewer', () => {
  test('openPhotoViewer activates overlay with image src', () => {
    const wrapper = document.createElement('div');
    const img = document.createElement('img');
    img.src = 'photo.jpg';
    wrapper.appendChild(img);

    mod.openPhotoViewer(wrapper);
    expect(document.getElementById('photoViewer').classList.contains('active')).toBe(true);
    expect(document.getElementById('photoViewerImg').src).toContain('photo.jpg');
  });

  test('openPhotoViewer does nothing if no img inside element', () => {
    const wrapper = document.createElement('div');
    mod.openPhotoViewer(wrapper);
    expect(document.getElementById('photoViewer').classList.contains('active')).toBe(false);
  });

  test('closePhotoViewer deactivates overlay', () => {
    const wrapper = document.createElement('div');
    wrapper.appendChild(Object.assign(document.createElement('img'), { src: 'x.jpg' }));
    mod.openPhotoViewer(wrapper);

    // closePhotoViewer skips close if target is an IMG
    const nonImgEvent = { target: document.createElement('div') };
    mod.closePhotoViewer(nonImgEvent);
    expect(document.getElementById('photoViewer').classList.contains('active')).toBe(false);
  });
});

// =====================================================================
// Showcase duplication
// =====================================================================
describe('initShowcase', () => {
  test('triplicates showcase track content', () => {
    mod.initShowcase();
    const track = document.getElementById('showcaseTrack');
    // Original had 2 items ("A" and "B"), after triplication there are 6
    const items = track.querySelectorAll('.showcase-item');
    expect(items.length).toBe(6);
  });
});

// =====================================================================
// Film Countdown
// =====================================================================
describe('initFilmCountdown', () => {
  test('counts down from 8', () => {
    mod.initFilmCountdown();
    const numEl = document.getElementById('countdownNum');
    expect(numEl.textContent).toBe('8');

    jest.advanceTimersByTime(1000);
    expect(numEl.textContent).toBe('7');

    jest.advanceTimersByTime(7000);
    // After 8 seconds total, it wraps around
    expect(Number(numEl.textContent)).toBeGreaterThan(0);
    expect(Number(numEl.textContent)).toBeLessThanOrEqual(8);
  });
});

// =====================================================================
// Keyboard shortcut (ESC)
// =====================================================================
describe('ESC keyboard shortcut', () => {
  test('pressing Escape closes project modal', () => {
    mod.openProjectModal(0);
    expect(document.getElementById('projectModal').classList.contains('active')).toBe(true);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(document.getElementById('projectModal').classList.contains('active')).toBe(false);
  });

  test('pressing Escape closes quiz overlay', () => {
    mod.startQuiz();
    expect(document.getElementById('quizOverlay').classList.contains('active')).toBe(true);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(document.getElementById('quizOverlay').classList.contains('active')).toBe(false);
  });
});

// =====================================================================
// Hover video play/pause
// =====================================================================
describe('hoverVideoPlay / hoverVideoPause', () => {
  test('play starts the video element', () => {
    const cardImage = document.createElement('div');
    const video = document.createElement('video');
    video.classList.add('card-video');
    cardImage.appendChild(video);

    mod.hoverVideoPlay(cardImage);
    expect(video.play).toHaveBeenCalled();
  });

  test('pause stops and resets the video element', () => {
    const cardImage = document.createElement('div');
    const video = document.createElement('video');
    video.classList.add('card-video');
    cardImage.appendChild(video);

    mod.hoverVideoPause(cardImage);
    expect(video.pause).toHaveBeenCalled();
    expect(video.currentTime).toBe(0);
  });

  test('play does nothing when no video element found', () => {
    const cardImage = document.createElement('div');
    expect(() => mod.hoverVideoPlay(cardImage)).not.toThrow();
  });
});

// =====================================================================
// Hero Photo Switch
// =====================================================================
describe('switchHeroPhoto', () => {
  test('swaps main photo src with thumbnail src', () => {
    const mainPhoto = document.querySelector('.hero-photo-main');
    mainPhoto.src = 'main.jpg';
    const thumb = document.createElement('img');
    thumb.src = 'thumb.jpg';

    mod.switchHeroPhoto(thumb);
    jest.advanceTimersByTime(400);

    expect(mainPhoto.src).toContain('thumb.jpg');
    expect(thumb.src).toContain('main.jpg');
  });
});

// =====================================================================
// Navbar scroll behavior
// =====================================================================
describe('Navbar', () => {
  test('navToggle click toggles active class', () => {
    const toggle = document.getElementById('navToggle');
    toggle.click();
    expect(toggle.classList.contains('active')).toBe(true);
    expect(document.getElementById('navLinks').classList.contains('active')).toBe(true);

    toggle.click();
    expect(toggle.classList.contains('active')).toBe(false);
  });

  test('clicking a nav link closes mobile menu', () => {
    const toggle = document.getElementById('navToggle');
    toggle.click(); // open menu
    expect(document.getElementById('navLinks').classList.contains('active')).toBe(true);

    const link = document.querySelector('.nav-link');
    link.click();
    expect(document.getElementById('navLinks').classList.contains('active')).toBe(false);
  });
});

// =====================================================================
// Data integrity
// =====================================================================
describe('Data integrity', () => {
  test('projectsData contains 7 projects', () => {
    expect(mod.projectsData.length).toBe(7);
  });

  test('every project has required fields', () => {
    mod.projectsData.forEach(p => {
      expect(p).toHaveProperty('title');
      expect(p).toHaveProperty('category');
      expect(p).toHaveProperty('desc');
      expect(p).toHaveProperty('client');
      expect(p).toHaveProperty('date');
      expect(p).toHaveProperty('role');
      expect(p).toHaveProperty('process');
    });
  });

  test('i18n has both en and zh keys', () => {
    expect(mod.i18n).toHaveProperty('en');
    expect(mod.i18n).toHaveProperty('zh');
  });

  test('quizQuestions has 3 questions', () => {
    expect(mod.quizQuestions.length).toBe(3);
  });

  test('quizResults has 4 results', () => {
    expect(mod.quizResults.length).toBe(4);
  });
});
