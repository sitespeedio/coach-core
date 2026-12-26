export default {
  id: 'crossOriginOpenerPolicyHeader',
  title:
    'Set a Cross-Origin-Opener-Policy header to keep windows from other sites away from the page.',
  description:
    'Cross-Origin-Opener-Policy (COOP) cuts the link between the page and windows from other sites that it opens or that open it, so that they cannot reach each other with window.opener. Together with Cross-Origin-Embedder-Policy it makes the page cross-origin isolated, which protects it from attacks such as Spectre and lets it use SharedArrayBuffer and more precise timers. https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cross-Origin-Opener-Policy',
  weight: 4,
  severity: 'warn',
  tags: ['headers', 'privacy'],
  processPage: function (page) {
    const offending = [];
    let score = 0;
    let advice = '';
    const finalUrl = page.finalUrl;
    for (const asset of page.assets) {
      if (asset.url === finalUrl) {
        const headers = asset.headers.response;
        if (headers['cross-origin-opener-policy']) {
          score = 100;
        } else {
          offending.push(asset.url);
        }
      }
    }
    if (score === 0) {
      advice =
        'Set a Cross-Origin-Opener-Policy header on the page, usually same-origin. Use same-origin-allow-popups if the page opens a window that must talk back to it, for example for a payment or a sign-in.';
    }
    return {
      score: score,
      offending: offending,
      advice: advice
    };
  }
};
