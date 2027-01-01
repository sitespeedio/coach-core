(function () {
  'use strict';
  // The canonical link tells search engines which URL to show for the
  // page, when the same content has more than one URL (for example with
  // tracking parameters).
  const links = Array.prototype.slice
    .call(document.querySelectorAll('link[rel][href]'))
    .filter((link) =>
      link.getAttribute('rel').toLowerCase().split(/\s+/).includes('canonical')
    );
  const hrefs = links.map((link) => link.getAttribute('href').trim());
  const withoutHash = (url) => url.split('#')[0];

  let score = 100;
  const advice = [];
  if (hrefs.length === 0) {
    score = 90;
    advice.push(
      'The page has no canonical link. Add <link rel="canonical" href="..."> with the URL that search engines should show, so URLs with other parameters count as the same page.'
    );
  } else if (new Set(hrefs).size > 1) {
    score = 0;
    advice.push(
      'The page has ' +
        hrefs.length +
        ' canonical links that point to different URLs, so search engines ignore them. Keep one.'
    );
  } else {
    const href = hrefs[0];
    if (!/^https?:\/\//i.test(href)) {
      score -= 10;
      advice.push(
        'The canonical link ' +
          href +
          ' is not a full URL. Use the full URL, so that a copy of the page on another domain still points to yours.'
      );
    }
    const canonical = links[0].href;
    if (
      canonical.startsWith('http://') &&
      document.URL.startsWith('https://')
    ) {
      score -= 50;
      advice.push(
        'The canonical link ' +
          canonical +
          ' uses HTTP, so search engines show the HTTP URL. Use HTTPS.'
      );
    } else if (withoutHash(canonical) !== withoutHash(document.URL)) {
      advice.push(
        'The canonical link points to ' +
          canonical +
          ', so search engines show that URL instead of this one. That is correct if this page is a copy.'
      );
    }
  }

  return {
    id: 'canonical',
    title: 'Tell search engines the URL of the page',
    description:
      'When the same page has more than one URL, for example with tracking parameters or with and without www, search engines must choose which one to show. A canonical link (<link rel="canonical">) tells them. It must be one full URL. https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls',
    advice: advice.join(' '),
    score: Math.max(0, score),
    weight: 2,
    severity: 'info',
    offending: hrefs,
    tags: ['bestpractice', 'seo']
  };
})();
