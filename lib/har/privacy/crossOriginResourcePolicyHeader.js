export default {
  id: 'crossOriginResourcePolicyHeader',
  title:
    'Set a Cross-Origin-Resource-Policy header to decide which sites can load the page.',
  description:
    'Cross-Origin-Resource-Policy (CORP) tells the browser which sites can load a response with tags such as img and script: only your origin (same-origin), your site (same-site) or all sites (cross-origin). It stops other sites from loading your files into their pages, and cross-origin isolation needs it. https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cross-Origin-Resource-Policy',
  // The header protects files that other sites load. On the page itself
  // it does little, so a page without it keeps its score
  weight: 0,
  severity: 'info',
  tags: ['headers', 'privacy'],
  processPage: function (page) {
    const offending = [];
    let score = 0;
    let advice = '';
    const finalUrl = page.finalUrl;
    for (const asset of page.assets) {
      if (asset.url === finalUrl) {
        const headers = asset.headers.response;
        if (headers['cross-origin-resource-policy']) {
          score = 100;
        } else {
          offending.push(asset.url);
        }
      }
    }
    if (score === 0) {
      advice =
        'Set a Cross-Origin-Resource-Policy header on the page: same-origin, same-site or cross-origin.';
    }
    return {
      score: score,
      offending: offending,
      advice: advice
    };
  }
};
