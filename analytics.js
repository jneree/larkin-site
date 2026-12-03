/* Loaded by every page: the invite code a friend arrives with, then
   website analytics. */

/* Invite two friends. Someone who reserved shares getlarkin.com/?ref=<code>.
   A friend who opens it keeps the code for 30 days in this browser, and each
   Reserve link carries it to Stripe after the page's own tag, as
   client_reference_id "general_r_<code>". The tag is added when the link is
   pressed, so the scripts that set the page's tag on load are left alone.
   The code names the friend who invited, never the visitor. */
(function () {
  var code = null;
  try {
    var given = new URLSearchParams(location.search).get('ref');
    if (given && /^[A-Za-z0-9]{8}$/.test(given)) {
      code = given;
      localStorage.setItem('larkin-ref', JSON.stringify({ c: given, t: Date.now() }));
    } else {
      var kept = JSON.parse(localStorage.getItem('larkin-ref') || 'null');
      if (kept && /^[A-Za-z0-9]{8}$/.test(kept.c) && Date.now() - kept.t < 30 * 864e5) code = kept.c;
    }
  } catch (e) { /* storage refused: the code still counts on this page */ }
  if (!code) return;
  function tag(event) {
    var link = event.target && event.target.closest && event.target.closest('a[data-reserve]');
    if (!link || link.hostname !== 'buy.stripe.com') return;
    var checkout = new URL(link.href);
    var own = checkout.searchParams.get('client_reference_id') || 'general';
    if (/_r_[A-Za-z0-9]{8}$/.test(own)) return;
    checkout.searchParams.set('client_reference_id', own + '_r_' + code);
    link.href = checkout.href;
  }
  ['pointerdown', 'touchstart', 'mousedown', 'keydown', 'click', 'auxclick', 'contextmenu'].forEach(function (name) {
    document.addEventListener(name, tag, true);
  });
})();

/* Website analytics: PostHog, cookieless.
   Counts visitors, pages and referrers without setting cookies or storing
   an analytics identifier in the browser. Unique visitors
   rely on "Cookieless server hash mode" being on in the PostHog project
   (Settings › Web analytics). Runs on getlarkin.com and www only, so local previews
   don't pollute the numbers. */
(function () {
  var KEY = 'phc_rzWEgYNNgxcqisvkagzWbGsHeWSNJKz5UMGREqVaqAof';
  var page = document.documentElement.dataset;
  if (page.heroPreview || page.homepageRedirect || !/^(www\.)?getlarkin\.com$/.test(location.hostname) || KEY.indexOf('phc_') !== 0) return;

  !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once unregister identify reset get_distinct_id set_config opt_in_capturing opt_out_capturing".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);

  window.posthog.init(KEY, {
    api_host: 'https://us.i.posthog.com',
    cookieless_mode: 'always',
    person_profiles: 'identified_only',
    disable_session_recording: true,
    loaded: function () {
      page.larkinAnalyticsReady = 'true';
      document.dispatchEvent(new Event('larkin-analytics-ready'));
    }
  });
})();
