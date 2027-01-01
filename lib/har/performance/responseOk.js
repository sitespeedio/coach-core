import * as util from '../util.js';
export default {
  id: 'responseOk',
  title: 'Avoid missing and error requests',
  description:
    'Your page should never request assets that return a 400 or 500 error. These requests are never cached. If that happens something is broken. Please fix it.',
  weight: 7,
  severity: 'error',
  tags: ['performance', 'server'],

  processPage: function (page) {
    let score = 100;
    let offending = [];
    let offendingCodes = {};
    let advice = '';
    for (const asset of page.assets) {
      if (asset.status >= 400) {
        offending.push(asset.url);
        score -= 10;
        if (offendingCodes[asset.status]) {
          offendingCodes[asset.status].push(asset.url);
        } else {
          offendingCodes[asset.status] = [asset.url];
        }
      }
    }

    if (score < 100) {
      advice =
        'The page has ' +
        util.plural(offending.length, 'error response') +
        '. ';
      for (const errorCode of Object.keys(offendingCodes)) {
        const urls = offendingCodes[errorCode];
        advice +=
          'The page has ' +
          util.plural(urls.length, 'response') +
          ' with code ' +
          errorCode +
          ': ' +
          urls.slice(0, 3).join(', ') +
          (urls.length > 3 ? ' and ' + (urls.length - 3) + ' more' : '') +
          '. ';
      }
    }

    return {
      score: Math.max(0, score),
      offending: offending,
      advice: advice
    };
  }
};
