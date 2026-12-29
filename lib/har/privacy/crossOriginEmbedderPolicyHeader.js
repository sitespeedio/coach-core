export default {
  id: 'crossOriginEmbedderPolicyHeader',
  title:
    'Set a Cross-Origin-Embedder-Policy header so the page only loads files that other sites allow it to load.',
  description:
    'Cross-Origin-Embedder-Policy (COEP) makes the page load a file from another site only when that site allows it, with a CORP or CORS header. Together with Cross-Origin-Opener-Policy it makes the page cross-origin isolated: that protects it from attacks such as Spectre, and lets it use SharedArrayBuffer and more precise timers. Most pages do not need it. https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cross-Origin-Embedder-Policy',
  // Most pages do not need cross-origin isolation, and the header can stop
  // embeds from other sites, so a page without it keeps its score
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
        if (headers['cross-origin-embedder-policy']) {
          score = 100;
        } else {
          offending.push(asset.url);
        }
      }
    }
    if (score === 0) {
      advice =
        'Set a Cross-Origin-Embedder-Policy header on the page, usually require-corp or credentialless, and check that the files from other sites still load.';
    }
    return {
      score: score,
      offending: offending,
      advice: advice
    };
  }
};
