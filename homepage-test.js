(function () {
  'use strict';

  var root = document.documentElement;
  var url = new URL(location.href);
  var isHome = url.pathname === '/';
  var isV13 = url.pathname === '/v13/' || url.pathname === '/v13/index.html';
  if (!isHome && !isV13) return;

  var key = 'larkin-homepage-v13-v1';
  var preview = url.searchParams.get('homepage_preview');
  var isPreview = preview === 'a' || preview === 'b';
  var variant = isPreview ? preview : null;
  if (isPreview) root.dataset.heroPreview = preview;

  if (!isPreview && /^(www\.)?getlarkin\.com$/.test(url.hostname)) {
    try {
      var saved = localStorage.getItem(key);
      if (isHome) {
        if (!/^[ab](:seen)?$/.test(saved)) {
          saved = Math.random() < 0.5 ? 'a' : 'b';
          localStorage.setItem(key, saved);
        }
        variant = saved[0];
      } else if (url.searchParams.get('homepage_test') === 'v13' && /^b(:seen)?$/.test(saved)) {
        variant = 'b';
      }
    } catch (error) {
      // Keep the current page usable if browser storage is unavailable.
    }
  }

  if (isHome && variant === 'b') {
    root.dataset.homepageRedirect = 'true';
    url.pathname = '/v13/';
    if (!isPreview) url.searchParams.set('homepage_test', 'v13');
    location.replace(url.href);
    return;
  }
  if (isV13 && preview === 'a') {
    root.dataset.homepageRedirect = 'true';
    url.pathname = '/';
    url.searchParams.delete('homepage_test');
    location.replace(url.href);
    return;
  }
  if (!variant) return;
  root.dataset.homepageVariant = variant;

  document.addEventListener('DOMContentLoaded', function () {
    var reference = 'general_v13_' + (isPreview ? 'preview_' : 'v1_') + variant;
    var expectedReference = isHome ? 'general' : 'v13';
    document.querySelectorAll('a[data-reserve]').forEach(function (anchor) {
      var checkout = new URL(anchor.href);
      if (checkout.hostname !== 'buy.stripe.com' || checkout.searchParams.get('client_reference_id') !== expectedReference) return;
      checkout.searchParams.set('client_reference_id', reference);
      anchor.href = checkout.href;
      if (!isPreview) anchor.addEventListener('click', function () {
        window.posthog?.capture('home_v13_v1_reserve_clicked', { variant: variant });
      });
    });
    if (isPreview) return;

    function recordExposure() {
      if (document.visibilityState === 'hidden' || !root.dataset.larkinAnalyticsReady) return;
      document.removeEventListener('visibilitychange', recordExposure);
      document.removeEventListener('larkin-analytics-ready', recordExposure);
      try {
        if (localStorage.getItem(key) !== variant || !window.posthog?.capture) return;
        window.posthog.capture('home_v13_v1_exposed', { variant: variant });
        localStorage.setItem(key, variant + ':seen');
      } catch (error) {
        // Analytics must never interrupt the homepage or checkout.
      }
    }
    document.addEventListener('visibilitychange', recordExposure);
    document.addEventListener('larkin-analytics-ready', recordExposure);
    recordExposure();
  }, { once: true });
})();
