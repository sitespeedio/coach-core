(function () {
  'use strict';
  // A noindex from a test or staging server that goes to production hides
  // the page from search engines, and nothing else in a test shows it.
  // none is the same as noindex, nofollow. The HAR rule with the same id
  // also checks the X-Robots-Tag header.
  const noindexRe = /(^|[\s,])(noindex|none)([\s,]|$)/i;
  const found = [];
  for (const meta of document.querySelectorAll('meta[name][content]')) {
    const name = meta.getAttribute('name').toLowerCase();
    if (
      (name === 'robots' || name === 'googlebot') &&
      noindexRe.test(meta.getAttribute('content'))
    ) {
      found.push(
        `<meta name="${name}" content="${meta.getAttribute('content')}">`
      );
    }
  }

  return {
    id: 'noindex',
    title: 'Let search engines index the page',
    description:
      'A robots meta tag or an X-Robots-Tag header with noindex (or none) tells search engines to not show the page in search results. That is right for pages such as a login or the internal search results, but a noindex that comes from a test server to production hides the page from search, and nothing else tells you. https://developers.google.com/search/docs/crawling-indexing/block-indexing',
    advice:
      found.length > 0
        ? 'The page tells search engines to not index it: ' +
          found.join(', ') +
          '. If the page should be found in search, remove the noindex.'
        : '',
    score: found.length > 0 ? 0 : 100,
    weight: 3,
    severity: 'warn',
    offending: found,
    tags: ['bestpractice', 'seo']
  };
})();
