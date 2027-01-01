export default {
  id: 'backForwardCache',
  title: 'Let the browser keep the page for back and forward navigation',
  description:
    'When the user goes back or forward, the browser can show the page at once from the back/forward cache (bfcache), without loading it again. Browsers can refuse to keep a page in that cache when the main document has Cache-Control: no-store, so the page loads again on every back and forward navigation. Use no-store only for pages with private data that must never be shown again, and use for example private, no-cache or a short max-age for the others. A JavaScript unload event listener also blocks the cache, but the Coach cannot see it. https://web.dev/articles/bfcache',
  weight: 3,
  severity: 'warn',
  tags: ['performance', 'headers'],
  processPage: function (page) {
    const offending = [];
    let score = 100;
    let advice = '';

    for (const asset of page.assets) {
      if (asset.url === page.finalUrl) {
        // PageXray has each header as an array, a response can have more
        // than one Cache-Control header
        const cacheControl = (
          asset.headers.response['cache-control'] || []
        ).join(', ');
        if (/(^|[\s,])no-store([\s,]|$)/i.test(cacheControl)) {
          score = 0;
          offending.push(asset.url);
          advice =
            'The page has Cache-Control: no-store, so browsers can refuse to keep it in the back/forward cache, and it loads again when the user goes back or forward. If the page has no private data that must never be shown again, remove no-store.';
        }
      }
    }

    return {
      score,
      offending,
      advice
    };
  }
};
