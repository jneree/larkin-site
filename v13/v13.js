/* Larkin /v13/ draft. Small and plain: the pinned hero, the nav pill, clones of
   the app screens, reveals, the beta form and reserve attribution. */
(function () {
  var root = document.documentElement;
  var segment = root.getAttribute('data-segment') || 'v13';
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };

  /* App screens drawn once in the hero, reused in the cards */
  $$('[data-scr]').forEach(function (slot) {
    var src = $('[data-scr-src="' + slot.getAttribute('data-scr') + '"]');
    if (!src) return;
    var c = src.cloneNode(true);
    c.removeAttribute('data-scr-src');
    c.removeAttribute('data-s');
    slot.appendChild(c);
  });

  /* Hero: scroll walks through three stages */
  var hero = $('[data-hero]'), nav = $('[data-nav]'), seg = $('[data-seg]');
  var head = hero && $('.hero__head', hero), pin = hero && $('.hero__pin', hero), hand = hero && $('.hand', hero);
  var stops = [0.02, 0.5, 0.92], stage = 0, darkSecs = 0, heroIn = true;

  function paintNav() {
    if (!nav) return;
    nav.classList.toggle('is-stuck', window.scrollY > 24);
    nav.classList.toggle('on-dark', (stage === 2 && heroIn) || darkSecs > 0);
  }
  function onScroll() {
    if (hero) {
      var r = hero.getBoundingClientRect(), total = r.height - window.innerHeight;
      var p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
      var q = Math.min(1, p / 0.22);
      hero.style.setProperty('--p', p.toFixed(4));
      hero.style.setProperty('--q', q.toFixed(4));
      var s = p < 0.36 ? 0 : p < 0.7 ? 1 : 2;
      heroIn = r.bottom > 80;
      if (s !== stage) {
        stage = s;
        hero.setAttribute('data-stage', s);
        if (seg) $$('button', seg).forEach(function (b, i) { b.classList.toggle('is-on', i === s); });
      }
    }
    paintNav();
  }
  function measure() {
    if (hero) {
      var hw = hand.offsetWidth, ph = pin.offsetHeight, small = window.innerWidth <= 760;
      hero.style.setProperty('--k', (hw / 1120).toFixed(5));
      /* where the phone's top sits at rest, and how far to push it under the copy */
      var restTop = ph * 0.44 - hw * 0.2226 + hw * 0.0552 - (small ? 62 * hw / 1306 : 0);
      var y0 = Math.max(0, head.offsetTop + head.offsetHeight + (small ? 22 : 30) - restTop);
      hero.style.setProperty('--y0', y0.toFixed(1) + 'px');
    }
    onScroll();
  }
  if (seg && hero) {
    $$('button', seg).forEach(function (b) {
      b.addEventListener('click', function () {
        var r = hero.getBoundingClientRect(), total = r.height - window.innerHeight;
        window.scrollTo({ top: window.scrollY + r.top + total * stops[+b.getAttribute('data-go')], behavior: 'smooth' });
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

  if ('IntersectionObserver' in window) {
    /* the nav pill turns dark over night sections */
    var dio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target._in = e.isIntersecting; });
      darkSecs = $$('[data-dark]').filter(function (el) { return el._in; }).length;
      paintNav();
    }, { rootMargin: '-70px 0px -88% 0px' });
    $$('[data-dark]').forEach(function (el) { dio.observe(el); });

    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('.rv').forEach(function (el) { rio.observe(el); });
  } else {
    $$('.rv').forEach(function (el) { el.classList.add('in'); });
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
