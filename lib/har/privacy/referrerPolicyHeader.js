export default {
  id: 'referrerPolicyHeader',
  title:
    'Set a Referrer-Policy header to decide what other sites see of your URLs.',
  description:
    'The Referrer-Policy header decides how much of the page address the browser sends to other sites. Browsers today send only your domain by default, but the header lets you choose, for example same-origin to send nothing to other sites, and it protects users with older browsers. https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Referrer-Policy',
  // Browsers today default to strict-origin-when-cross-origin, so a page
  // without the header leaks little
  weight: 2,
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
        if (headers['referrer-policy']) {
          score = 100;
        } else {
          offending.push(asset.url);
        }
      }
    }
    if (score === 0) {
      advice =
        'Set a Referrer-Policy header, for example strict-origin-when-cross-origin.';
    }
    return {
      score: score,
      offending: offending,
      advice: advice
    };
  }
};
