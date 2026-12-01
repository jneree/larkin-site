(function () {
  'use strict';

  var settings = document.documentElement.dataset;
  if (!settings.heroEnrolled && !settings.heroPreview) return;

  // Keep all homepage Reserve buttons linked to the same Stripe payment link.
  var reference = 'general_hero_' + (settings.heroPreview ? 'preview_' : 'v1_') + settings.heroVariant;
  document.querySelectorAll('a[data-reserve]').forEach(function (anchor) {
    var url = new URL(anchor.href);
    if (url.hostname !== 'buy.stripe.com' || url.searchParams.get('client_reference_id') !== 'general') return;
    url.searchParams.set('client_reference_id', reference);
    anchor.href = url.href;
  });
})();
