export default {
  id: 'strictTransportSecurityHeader',
  title:
    'Set a Strict-Transport-Security header so the browser always uses HTTPS.',
  description:
    'The Strict-Transport-Security header (HSTS) tells the browser to use only HTTPS for your site, also when the user types an http:// address or follows an old link. Without it, the first request can go over HTTP, where someone on the same network can read or change it. https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security',
  weight: 6,
  severity: 'error',
  tags: ['headers', 'privacy'],
  processPage: function (page) {
    const offending = [];
    let score = 100;
    let advice = '';
    const finalUrl = page.finalUrl;
    if (finalUrl.includes('https://')) {
      for (const asset of page.assets) {
        if (asset.url === finalUrl) {
          const headers = asset.headers.response;
          if (headers['strict-transport-security']) {
            // The directive names are case-insensitive and can come in
            // any order
            const directives = headers['strict-transport-security'][0]
              .split(';')
              .map((directive) => directive.trim().toLowerCase());
            const maxAge = directives.find((directive) =>
              directive.startsWith('max-age=')
            );
            if (!directives.includes('includesubdomains')) {
              score = 90;
              advice =
                'The Strict-Transport-Security header has no includeSubDomains, so the subdomains can still be loaded over HTTP. ';
            }
            if (maxAge) {
              const time = Number(
                maxAge.slice('max-age='.length).replaceAll('"', '')
              );
              // The HSTS preload list (https://hstspreload.org)
              // requires max-age >= 31536000 (one year). Anything below
              // that is below the practical security baseline.
              const minOneYear = 31_536_000;
              if (time < minOneYear) {
                score -= 20;
                advice +=
                  'The max-age is lower than one year, which is below the HSTS preload list minimum. Set it to at least 31536000 (one year), and 63072000 (two years) is recommended.';
              }
            } else {
              score = 0;
              advice =
                'The Strict-Transport-Security header has no max-age, so the browser ignores it. Add max-age=31536000 (one year) or more.';
            }
          } else {
            score = 0;
            offending.push(asset.url);
            advice =
              'Set a Strict-Transport-Security header, for example max-age=31536000; includeSubDomains, so the browser always uses HTTPS.';
          }
        }
      }
    }
    return {
      score: score,
      offending: offending,
      advice: advice
    };
  }
};
