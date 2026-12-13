// The DOM rule with the same id checks the robots meta tag. This rule also
// checks the X-Robots-Tag header, which only the HAR has, and keeps what the
// DOM rule found. When both run, this result is the one that counts.
const NOINDEX_RE = /(^|[\s,:])(noindex|none)([\s,]|$)/i;

export default {
  id: 'noindex',
  title: 'Let search engines index the page',
  description:
    'A robots meta tag or an X-Robots-Tag header with noindex (or none) tells search engines to not show the page in search results. That is right for pages such as a login or the internal search results, but a noindex that comes from a test server to production hides the page from search, and nothing else tells you. https://developers.google.com/search/docs/crawling-indexing/block-indexing',
  weight: 3,
  severity: 'warn',
  tags: ['bestpractice', 'seo'],
  processPage: function (page, domAdvice) {
    const domResult =
      domAdvice &&
      domAdvice.advice &&
      domAdvice.advice.bestpractice &&
      domAdvice.advice.bestpractice.adviceList
        ? domAdvice.advice.bestpractice.adviceList.noindex
        : undefined;
    const found = domResult ? [...domResult.offending] : [];

    for (const asset of page.assets) {
      if (asset.url !== page.finalUrl) {
        continue;
      }
      // PageXray has each header as an array of values
      for (const value of asset.headers.response['x-robots-tag'] || []) {
        if (NOINDEX_RE.test(value)) {
          found.push(`X-Robots-Tag: ${value}`);
        }
      }
    }

    return {
      score: found.length > 0 ? 0 : 100,
      offending: found,
      advice:
        found.length > 0
          ? 'The page tells search engines to not index it: ' +
            found.join(', ') +
            '. If the page should be found in search, remove the noindex.'
          : ''
    };
  }
};
