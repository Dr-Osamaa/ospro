/* Os pro — page behaviour
   - scroll progress line + sticky header state
   - scroll reveals
   - counting stats
   - lazy in-place YouTube players (no iframe until a click)
*/
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var progress = document.getElementById('progress');
  var hdr = document.getElementById('hdr');

  /* ---------- scroll state ---------- */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var el = document.documentElement;
      var max = el.scrollHeight - el.clientHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0;
      if (progress) progress.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      if (hdr) hdr.classList.toggle('is-stuck', el.scrollTop > 14);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- reveals ---------- */
  var revealables = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- counting numbers ---------- */
  function formatNumber(value, decimals) {
    if (decimals > 0) return value.toFixed(decimals);
    return Math.round(value).toLocaleString('en-US');
  }
  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var decimals = parseInt(el.getAttribute('data-dec') || '0', 10);
    if (isNaN(target)) return;
    if (reduce) { el.textContent = formatNumber(target, decimals); return; }
    var duration = 1600;
    var start = null;
    function step(now) {
      if (start === null) start = now;
      var t = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = formatNumber(target * eased, decimals);
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = formatNumber(target, decimals);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          countUp(entry.target);
          cio.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(countUp);
  }

  /* ---------- lazy YouTube players ---------- */
  var EMBED = 'https://www.youtube.com/embed/';
  var openPlayer = null;

  function closePlayer() {
    if (!openPlayer) return;
    var host = openPlayer.host;
    if (openPlayer.kind === 'lesson') {
      if (openPlayer.node && openPlayer.node.parentNode) openPlayer.node.parentNode.removeChild(openPlayer.node);
      openPlayer.trigger.setAttribute('aria-expanded', 'false');
    } else {
      if (openPlayer.node && openPlayer.node.parentNode) openPlayer.node.parentNode.removeChild(openPlayer.node);
      host.classList.remove('is-playing');
    }
    openPlayer = null;
  }

  function buildFrame(videoId, title) {
    var frame = document.createElement('iframe');
    frame.src = EMBED + videoId + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
    frame.title = title || 'فيديو من قناة Os pro';
    frame.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
    frame.setAttribute('allowfullscreen', '');
    frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    frame.loading = 'eager';
    return frame;
  }

  function openInCard(host, videoId, title) {
    if (openPlayer && openPlayer.host === host) { closePlayer(); return; }
    closePlayer();
    var box = document.createElement('div');
    box.className = 'player';
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'player__close';
    close.setAttribute('aria-label', 'اقفل الفيديو');
    close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    box.appendChild(buildFrame(videoId, title));
    box.appendChild(close);
    host.appendChild(box);
    host.classList.add('is-playing');
    close.addEventListener('click', function (event) {
      event.stopPropagation();
      closePlayer();
    });
    openPlayer = { kind: 'card', host: host, node: box };
    close.focus({ preventScroll: true });
  }

  function openInLesson(trigger, videoId, title) {
    var lesson = trigger.closest('.lesson');
    if (!lesson) return;
    if (openPlayer && openPlayer.host === lesson) { closePlayer(); return; }
    closePlayer();
    var box = document.createElement('div');
    box.className = 'lesson__player';
    box.appendChild(buildFrame(videoId, title));
    lesson.appendChild(box);
    trigger.setAttribute('aria-expanded', 'true');
    openPlayer = { kind: 'lesson', host: lesson, node: box, trigger: trigger };
  }

  document.querySelectorAll('[data-video]').forEach(function (trigger) {
    var id = trigger.getAttribute('data-video');
    if (!id) return;
    var title = trigger.getAttribute('data-title') || '';
    var mode = trigger.getAttribute('data-mode') || 'card';
    var hostSelector = trigger.getAttribute('data-host');

    function activate() {
      if (mode === 'lesson') {
        openInLesson(trigger, id, title);
        return;
      }
      var host = hostSelector ? document.querySelector(hostSelector) : trigger;
      if (host) openInCard(host, id, title);
    }
    trigger.addEventListener('click', function (event) {
      event.preventDefault();
      activate();
    });
    trigger.addEventListener('keydown', function (event) {
      if (trigger.tagName === 'DIV' && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        activate();
      }
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closePlayer();
  });

  /* ---------- thumbnail fallback ---------- */
  document.querySelectorAll('img[data-fallback]').forEach(function (img) {
    img.addEventListener('error', function handler() {
      img.removeEventListener('error', handler);
      var alt = img.getAttribute('data-fallback');
      if (alt && img.src.indexOf(alt) === -1) img.src = alt;
    });
  });
})();
