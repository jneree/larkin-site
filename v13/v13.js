/* Larkin /v13/ draft. Small and plain: the pinned hero, the nav pill, clones of
   the app screens, motion inside the cards, the beta form and reserve attribution. */
(function () {
  var root = document.documentElement;
  var segment = root.getAttribute('data-segment') || 'v13';
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* App screens drawn once in the hero, reused in the cards */
  $$('[data-scr]').forEach(function (slot) {
    var src = $('[data-scr-src="' + slot.getAttribute('data-scr') + '"]');
    if (!src) return;
    var c = src.cloneNode(true);
    c.removeAttribute('data-scr-src');
    c.removeAttribute('data-s');
    slot.appendChild(c);
  });

  /* Hero: the copy scrolls away as on any page, the phone comes to rest and
     stays while the scroll walks through three stages */
  var hero = $('[data-hero]'), nav = $('[data-nav]'), seg = $('[data-seg]');
  var head = hero && $('.hero__head', hero), pin = hero && $('.hero__pin', hero), hand = hero && $('.hand', hero);
  var stops = [0, 0.48, 0.86], cuts = [0.3, 0.66];
  var stage = 0, darkSecs = 0, heroIn = true, y0 = 0, lit = 'a', litTimer = 0;
  var film = $('[data-film]'), filmDark = false, filmIn = !!film;

  function paintNav() {
    if (!nav) return;
    nav.classList.toggle('is-stuck', window.scrollY > 24);
    nav.classList.toggle('on-dark', (filmDark && filmIn) || (stage === 2 && heroIn) || darkSecs > 0);
  }
  /* the yellow pill slides to the active item */
  function placePill() {
    if (!seg) return;
    var on = $('.is-on', seg);
    if (!on) return;
    seg.style.setProperty('--sx', on.offsetLeft + 'px');
    seg.style.setProperty('--sw', on.offsetWidth + 'px');
    seg.classList.add('is-set');
  }
  /* cards around the phone take turns being lit */
  function swapLit() {
    clearInterval(litTimer);
    if (reduce || !hero) return;
    litTimer = setInterval(function () {
      if (!heroIn || document.hidden) return;
      lit = lit === 'a' ? 'b' : 'a';
      hero.setAttribute('data-lit', lit);
    }, 4200);
  }
  function setStage(s) {
    stage = s;
    hero.setAttribute('data-stage', s);
    if (seg) $$('button', seg).forEach(function (b, i) { b.classList.toggle('is-on', i === s); });
    placePill();
    swapLit();
  }
  function onScroll() {
    if (film) {
      /* the film draws back a little as the page moves on */
      var fr = film.getBoundingClientRect();
      filmIn = fr.bottom > 80;
      film.style.setProperty('--fp', Math.min(1, Math.max(0, -fr.top / fr.height)).toFixed(4));
    }
    if (hero) {
      var r = hero.getBoundingClientRect(), total = r.height - window.innerHeight;
      var sy = total > 0 ? Math.min(total, Math.max(0, -r.top)) : 0;
      hero.style.setProperty('--sy', sy.toFixed(1) + 'px');
      var t = total > y0 ? Math.max(0, (sy - y0) / (total - y0)) : 0;
      var s = t < cuts[0] ? 0 : t < cuts[1] ? 1 : 2;
      heroIn = r.bottom > 80;
      if (s !== stage) setStage(s);
    }
    paintNav();
  }
  function measure() {
    if (hero) {
      var hw = hand.offsetWidth, ph = pin.offsetHeight, small = window.innerWidth <= 760;
      hero.style.setProperty('--k', (hw / 1120).toFixed(5));
      /* where the phone's top sits at rest, and how far below the copy it starts */
      var restTop = ph * 0.44 - hw * 0.2226 + hw * 0.0552 - (small ? 62 * hw / 1306 : 0);
      y0 = Math.max(0, head.offsetTop + head.offsetHeight + (small ? 22 : 30) - restTop);
      hero.style.setProperty('--y0', y0.toFixed(1) + 'px');
      placePill();
    }
    onScroll();
  }
  if (hero) {
    /* order and grouping of the cards: they leave the phone row by row */
    $$('.notes', hero).forEach(function (g) {
      ['l', 'r'].forEach(function (side, c) {
        $$('.note.' + side, g).forEach(function (n, j) {
          n.style.setProperty('--i', j * 2 + c);
          n.classList.add((j + c) % 2 ? 'gb' : 'ga');
        });
      });
    });
    if (!reduce) hero.setAttribute('data-lit', lit);
    /* the phone and its cards arrive once the photo is loaded and the section is on screen */
    var day = $('.hand__img--day', hero), shown = false, loaded = !day || day.complete, seen = !('IntersectionObserver' in window);
    var show = function () {
      if (shown || !loaded || !seen) return;
      shown = true;
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { hero.classList.add('is-ready'); swapLit(); });
      });
    };
    if (!loaded) {
      var onImg = function () { loaded = true; show(); };
      day.addEventListener('load', onImg);
      day.addEventListener('error', onImg);
      setTimeout(onImg, 2500);
    }
    if (!seen) {
      var hio = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { seen = true; hio.disconnect(); show(); }
      }, { rootMargin: '0px 0px -30% 0px' });
      hio.observe(hero);
    }
    show();
  }

  /* Opening film: plays once and rests on its last frame, which is also the
     poster under it. The copy and the nav follow it: the text side of the
     frame is bright for the first 0.7 s, dark until 5.1 s, then bright again. */
  var fvideo = film && $('.film__video', film);
  var conn = navigator.connection || {};
  if (fvideo && !reduce && !conn.saveData && !/2g/.test(conn.effectiveType || '')) {
    var px = window.innerWidth * (window.devicePixelRatio || 1);
    var key = window.innerWidth / window.innerHeight <= 0.8 ? 'phone' : px <= 1300 ? 'sm' : px <= 2200 ? 'lg' : px <= 3000 ? 'xl' : 'xxl';
    var tone = function () {
      var t = fvideo.currentTime, d = !fvideo.ended && t > 0.7 && t < 5.1;
      if (d !== filmDark) { filmDark = d; film.classList.toggle('is-dark', d); paintNav(); }
      if (!fvideo.paused && !fvideo.ended) requestAnimationFrame(tone);
    };
    fvideo.addEventListener('playing', function () { film.classList.add('is-playing'); tone(); });
    fvideo.addEventListener('ended', tone);
    fvideo.src = fvideo.getAttribute('data-src-' + key);
    var playing = fvideo.play();
    if (playing && playing.catch) playing.catch(function () {});
  }
  if (seg && hero) {
    $$('button', seg).forEach(function (b) {
      b.addEventListener('click', function () {
        var r = hero.getBoundingClientRect(), total = r.height - window.innerHeight;
        window.scrollTo({ top: window.scrollY + r.top + y0 + (total - y0) * stops[+b.getAttribute('data-go')], behavior: 'smooth' });
      });
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  measure();

  /* Banner */
  var close = $('[data-bar-close]');
  if (close) close.addEventListener('click', function () { root.classList.add('no-bar'); measure(); });

  /* Split-flap tiles: each one flips through a few characters and lands on its own */
  function flipAll(scope) {
    $$('.flap', scope).forEach(function (el, n) {
      var target = el.textContent;
      var pool = /\d/.test(target) ? '0123456789' : /[A-Z]/.test(target) ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : '#%&*+';
      var ti = pool.indexOf(target), steps = 7 + (n % 6) * 2, k = 0, cur = target;
      if (ti < 0 || el._flip) return;
      el._flip = true;
      var leaf = document.createElement('i');
      leaf.className = 'flap__leaf';
      leaf.style.lineHeight = el.offsetHeight + 'px';
      var tick = function () {
        var next = pool.charAt((ti - (steps - 1 - k) + pool.length * 9) % pool.length);
        leaf.textContent = cur;
        el.firstChild.nodeValue = next;
        if (!leaf.parentNode) el.appendChild(leaf);
        cur = next;
        k++;
        var a = leaf.animate([
          { transform: 'perspective(260px) rotateX(0deg)', filter: 'brightness(1)' },
          { transform: 'perspective(260px) rotateX(-89deg)', filter: 'brightness(0.45)' }
        ], { duration: 78, easing: 'ease-in', fill: 'forwards' });
        a.onfinish = function () {
          if (k < steps) tick();
          else { el.removeChild(leaf); el._flip = false; }
        };
      };
      setTimeout(tick, 120 + n * 70);
    });
  }

  /* Blocks whose pieces move when they come on screen: [block, pieces, kind] */
  var MOTION = [
    ['.gl', null, 'pop'],
    ['.viz--pad', '.goal, .goal__w i, .ask__q, .ask__a, .ask__in, .todo-c, .tpl li', 'pop'],
    ['.viz--week', '.week__d i', 'pop'],
    ['.viz--week', '.week__b i', 'grow'],
    ['.more', '.mcard .tile', 'pop'],
    ['.hub', '.hub__app', 'pop'],
    ['.offer__bar', 'i', 'grow'],
    ['.tilt', '.ph', 'rise'],
    ['.viz--phone', '.ph', 'rise'],
    ['.lay', '.ph, .lay__band', 'rise'],
    ['.viz--board', null, null],
    ['.nums', null, null]
  ];
  var blocks = [];
  MOTION.forEach(function (m) {
    $$(m[0]).forEach(function (block) {
      block.classList.add('mo');
      if (m[1]) $$(m[1], block).forEach(function (el, i) { el.classList.add(m[2]); el.style.setProperty('--i', i); });
      else if (m[2]) block.classList.add(m[2]);
      if (blocks.indexOf(block) < 0) blocks.push(block);
    });
  });
  var enter = function (el) {
    el.classList.add('in');
    if (!reduce && el.animate && $('.flap', el)) flipAll(el);
  };

  if ('IntersectionObserver' in window) {
    /* the nav pill turns dark over night sections */
    var dio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target._in = e.isIntersecting; });
      darkSecs = $$('[data-dark]').filter(function (el) { return el._in; }).length;
      paintNav();
    }, { rootMargin: '-70px 0px -88% 0px' });
    $$('[data-dark]').forEach(function (el) { dio.observe(el); });

    var mio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { enter(e.target); mio.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.3 });
    blocks.forEach(function (el) { mio.observe(el); });
  } else {
    blocks.forEach(enter);
  }

  /* Beta invite (same Loops form as the homepage) */
  $$('[data-beta-form]').forEach(function (form) {
    var input = $('input[type="email"]', form), button = $('button[type="submit"]', form), msg = $('[data-beta-msg]', form);
    var endpoint = form.getAttribute('data-endpoint');
    var say = function (t) { msg.textContent = t; };
    var done = function () {
      form.classList.add('is-done');
      say('You’re on the list. Your invite will come to ' + input.value.trim() + '.');
      if (window.posthog && window.posthog.capture) window.posthog.capture('beta_signup', { segment: segment });
      try {
        fetch('https://jvdtgnwexspohnsbxpbl.supabase.co/functions/v1/site-beta-signup', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ email: input.value.trim(), source: 'site-' + segment }) }).catch(function () {});
      } catch (e) {}
    };
    input.addEventListener('input', function () {
      if (input.getAttribute('aria-invalid')) { input.removeAttribute('aria-invalid'); say(''); }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        input.setAttribute('aria-invalid', 'true');
        say('That email doesn’t look right. Could you check it?');
        input.focus();
        return;
      }
      if (!endpoint) { done(); return; }
      button.disabled = true;
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'email=' + encodeURIComponent(email) + '&userGroup=beta&source=' + encodeURIComponent('site-' + segment)
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) {
          if (r.status === 429) throw new Error('busy');
          if (!r.ok || d.success === false) throw new Error(d.message || r.status);
          done();
        });
      }).catch(function (err) {
        button.disabled = false;
        say(err && err.message === 'busy' ? 'Lots of sign-ups right now. Please try again in a minute.' : 'That didn’t go through. Please try again in a moment.');
      });
    });
  });

  /* Checkout attribution */
  $$('a[data-reserve]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (window.posthog && window.posthog.capture) window.posthog.capture('reserve_clicked', { segment: segment });
    });
  });
})();
