export default {
  id: 'reportingEndpointsHeader',
  title: 'Set a Reporting-Endpoints header so browsers can send you reports.',
  description:
    'The Reporting-Endpoints header (it replaced Report-To) gives the addresses where the browser sends reports, for example when the Content-Security-Policy blocks something, a problem with Cross-Origin-Opener-Policy, or network errors (NEL). Without it, those reports have nowhere to go. Older Chromium versions use the Report-To header instead. https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Reporting-Endpoints',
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
        // Reporting-Endpoints is the modern shape; Report-To is the
        // deprecated predecessor still used by older Chromium clients.
        if (headers['reporting-endpoints'] || headers['report-to']) {
          score = 100;
        } else {
          offending.push(asset.url);
        }
      }
    }
    if (score === 0) {
      advice =
        'Set a Reporting-Endpoints header (or the older Report-To header) with the address where the browser can send reports.';
    }
    return {
      score: score,
      offending: offending,
      advice: advice
    };
  }
};
