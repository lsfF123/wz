/* ========================================
   Shared Utilities
   ======================================== */

/**
 * Creates a modal manager for an overlay element.
 * Handles open/close, body overflow lock, and click-outside-to-close.
 *
 * @param {string} overlayId - ID of the overlay element
 * @param {Object} [options]
 * @param {Function} [options.onOpen] - Called after overlay is shown
 * @param {Function} [options.onClose] - Called after overlay is hidden
 * @returns {{ open: Function, close: Function }}
 */
function createModalManager(overlayId, options = {}) {
  const overlay = document.getElementById(overlayId);

  function open() {
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    if (options.onOpen) options.onOpen(overlay);
  }

  function close(e) {
    if (e && e.target !== e.currentTarget && !e.target.classList.contains('modal-close')) return;
    overlay.classList.remove('active');
    document.body.style.overflow = 'auto';
    if (options.onClose) options.onClose(overlay);
  }

  overlay.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) close();
  });

  return { open, close };
}

/**
 * Creates an IntersectionObserver that triggers a callback once per element.
 * Automatically unobserves after the callback fires.
 *
 * @param {string} selector - CSS selector for elements to observe
 * @param {Function} callback - Called with (element, entry) when intersecting
 * @param {Object} [observerOptions] - IntersectionObserver options
 * @returns {IntersectionObserver}
 */
function createScrollTriggered(selector, callback, observerOptions = {}) {
  const defaults = { threshold: 0.15, rootMargin: '0px 0px -50px 0px' };
  const opts = { ...defaults, ...observerOptions };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        callback(entry.target, entry);
        observer.unobserve(entry.target);
      }
    });
  }, opts);

  document.querySelectorAll(selector).forEach(el => observer.observe(el));
  return observer;
}

/**
 * Attaches a mouse-hover transform effect to elements.
 * On mousemove, calls `transformFn` to compute the transform string.
 * On mouseleave, resets to `resetTransform`.
 *
 * @param {string} selector - CSS selector for target elements
 * @param {Function} transformFn - (e, rect) => transform CSS string
 * @param {string} [resetTransform=''] - Transform to apply on mouse leave
 */
function createHoverEffect(selector, transformFn, resetTransform = '') {
  const elements = document.querySelectorAll(selector);
  elements.forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      el.style.transform = transformFn(e, rect);
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = resetTransform;
    });
  });
}

/**
 * Creates a scroll-based parallax effect for elements matching the selector.
 * Calls `transformFn` for each visible element on scroll.
 *
 * @param {string} selector - CSS selector for elements to animate
 * @param {Function} transformFn - (element, progress, rect) => void
 *   `progress` is 0..1 representing how far the element has scrolled through the viewport
 */
function createScrollParallax(selector, transformFn) {
  const elements = document.querySelectorAll(selector);
  window.addEventListener('scroll', () => {
    const windowH = window.innerHeight;
    elements.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < windowH && rect.bottom > 0) {
        const progress = (windowH - rect.top) / (windowH + rect.height);
        transformFn(el, progress, rect);
      }
    });
  });
}
