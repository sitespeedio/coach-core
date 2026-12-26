export default {
  id: 'xContentTypeOptionsHeader',
  title:
    'Set X-Content-Type-Options: nosniff so the browser does not guess the type of a file.',
  description:
    'With X-Content-Type-Options: nosniff, the browser uses the type in the Content-Type header and does not guess. Without it, the browser can for example run a file as a script that was not meant to be one, such as a file that a user uploaded. Set it on every response. https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Content-Type-Options',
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
        const value =
          headers['x-content-type-options'] &&
          headers['x-content-type-options'][0];
        if (value && value.toLowerCase() === 'nosniff') {
          score = 100;
        } else {
          offending.push(asset.url);
        }
      }
    }
    if (score === 0) {
      advice =
        'Set X-Content-Type-Options: nosniff on the page and on every other response.';
    }
    return {
      score: score,
      offending: offending,
      advice: advice
    };
  }
};
