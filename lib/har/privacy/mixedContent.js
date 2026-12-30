import * as util from '../util.js';
export default {
  id: 'mixedContent',
  title: 'Serve all responses on HTTPS (when you are on HTTPS)',
  description:
    'You need to make sure that if you are on HTTPS, all responses are on HTTPS so that the content served are secured.',
  weight: 7,
  severity: 'error',
  tags: ['privacy'],
  processPage: function (page) {
    const offending = [];
    let score = 100;
    let advice = '';
    let thirdParty = 0;
    const finalUrl = page.finalUrl;
    const firstParty = page.firstPartyRegEx
      ? new RegExp(page.firstPartyRegEx)
      : undefined;
    if (finalUrl.includes('https://')) {
      for (const asset of page.assets) {
        // Chrome changes an HSTS host to HTTPS before the request goes out
        const reason = asset.headers.response['non-authoritative-reason'];
        if (reason && reason[0] === 'HSTS') {
          continue;
        }
        // Avoid catching redirects from http to https
        if (asset.url.includes('http://') && asset.url !== page.url) {
          score = 0;
          offending.push(asset.url);
          if (firstParty && !firstParty.test(util.getHostname(asset.url))) {
            thirdParty++;
          }
        }
      }
    }
    if (score === 0) {
      let from = '';
      if (thirdParty === offending.length) {
        from = ', all from third parties';
      } else if (thirdParty > 0) {
        from = ', ' + thirdParty + ' of them from third parties';
      }
      advice =
        'You need to serve all responses on HTTPS. The page have ' +
        util.plural(offending.length, 'response') +
        ' using HTTP' +
        from +
        '. That is a privacy and security risk.';
    }
    return {
      score: score,
      offending: offending,
      advice: advice
    };
  }
};
