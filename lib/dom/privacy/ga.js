(function () {
  'use strict';

  const offending = [];
  let score = 100;

  // Detect classic Google Analytics (analytics.js / window.ga) and
  // Google Analytics 4 (gtag.js, which exposes window.gtag and a dataLayer
  // populated with a 'config' command for a G-XXXXXXXXXX measurement id).
  const hasClassicGA = !!(globalThis.ga && globalThis.ga.create);
  const hasGA4 =
    typeof globalThis.gtag === 'function' &&
    Array.isArray(globalThis.dataLayer) &&
    globalThis.dataLayer.some(function (entry) {
      return (
        entry &&
        entry[0] === 'config' &&
        typeof entry[1] === 'string' &&
        entry[1].indexOf('G-') === 0
      );
    });

  // Google Tag Manager can load GA4 without a 'config' command in the
  // dataLayer. It keeps each tag that it loads by its ID.
  const measurementIds = Object.keys(
    globalThis.google_tag_manager || {}
  ).filter(function (id) {
    return id.startsWith('G-');
  });
  for (const entry of Array.isArray(globalThis.dataLayer)
    ? globalThis.dataLayer
    : []) {
    if (
      entry &&
      entry[0] === 'config' &&
      typeof entry[1] === 'string' &&
      entry[1].startsWith('G-') &&
      !measurementIds.includes(entry[1])
    ) {
      measurementIds.push(entry[1]);
    }
  }

  // A Google tag in a GTM container can send hits without the ID in the
  // two places above. The ID is then only in the hit itself.
  for (const entry of globalThis.performance.getEntriesByType('resource')) {
    let url;
    try {
      url = new URL(entry.name);
    } catch {
      continue;
    }
    const tid = url.searchParams.get('tid') || '';
    if (
      /(^|\.)(google-analytics\.com|analytics\.google\.com)$/.test(
        url.hostname
      ) &&
      url.pathname.endsWith('/collect') &&
      /^(G|UA)-/.test(tid) &&
      !measurementIds.includes(tid)
    ) {
      measurementIds.push(tid);
    }
  }

  if (hasClassicGA || hasGA4 || measurementIds.length > 0) {
    score = 0;
  }

  return {
    id: 'ga',
    title: 'Avoid using Google Analytics',
    description:
      'Google Analytics sends data about each visit to Google: the pages, the device and an ID for the user. In the EU you need the consent of the user before it sets its cookies. Analytics that you host yourself, or that set no cookies, give you the numbers without sharing the data of your users.',
    advice:
      score === 0
        ? 'The page uses Google Analytics' +
          (measurementIds.length > 0
            ? ' (' + measurementIds.join(', ') + ')'
            : '') +
          ', so Google gets data about each visit. Use analytics that respect privacy, for example Matomo that you host yourself: https://matomo.org.'
        : '',
    score: score,
    weight: 8,
    severity: 'warn',
    offending: offending,
    tags: ['privacy']
  };
})();
