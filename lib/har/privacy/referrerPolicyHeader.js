// Policies that send the full URL, with the query string, to other sites
const weakPolicies = new Set(['unsafe-url', 'no-referrer-when-downgrade']);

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
          // The browser uses the last policy in the list that it knows
          const policy = headers['referrer-policy']
            .join(',')
            .split(',')
            .map((p) => p.trim().toLowerCase())
            .findLast(Boolean);
          if (weakPolicies.has(policy)) {
            offending.push(asset.url);
            advice =
              'The Referrer-Policy header is ' +
              policy +
              ', so the browser sends the full URL of the page, with the query string, to other sites. Use strict-origin-when-cross-origin or a stricter policy.';
          } else {
            score = 100;
          }
        } else {
          offending.push(asset.url);
        }
      }
    }
    if (score === 0 && advice === '') {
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
