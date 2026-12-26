export default {
  id: 'nelHeader',
  title: 'Set a NEL header so browsers tell you about network errors.',
  description:
    'With a NEL (Network Error Logging) header, the browser reports when a request to your site fails, for example because of a DNS, TLS or connection error. It sends the reports to the address in your Reporting-Endpoints or Report-To header. So you see errors that never reach your server. Only browsers based on Chromium support it. https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/NEL',
  weight: 0,
  severity: 'info',
  tags: ['headers', 'privacy', 'observability'],
  processPage: function (page) {
    const offending = [];
    let score = 0;
    let advice = '';
    const finalUrl = page.finalUrl;
    for (const asset of page.assets) {
      if (asset.url === finalUrl) {
        const headers = asset.headers.response;
        if (headers['nel']) {
          score = 100;
        } else {
          offending.push(asset.url);
        }
      }
    }
    if (score === 0) {
      advice =
        'Set a NEL header, and a reporting header for where the reports go, to learn about the network errors that your users get.';
    }
    return {
      score: score,
      offending: offending,
      advice: advice
    };
  }
};
