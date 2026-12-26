import * as util from '../util.js';
export default {
  id: 'thirdPartyCookies',
  title: 'Avoid third party cookies that track users.',
  description:
    'A third party cookie is set by another site than the one the user visits, and is mostly used to follow users from site to site. Safari blocks them, and Firefox keeps them apart for each site.',
  weight: 6,
  severity: 'warn',
  tags: ['cookies', 'privacy'],
  processPage: function (page) {
    const offending = [];
    let score = 100;
    let advice = '';
    const thirdPartyCookies = page.cookieNamesThirdParties;
    for (let cookie of thirdPartyCookies) {
      offending.push(cookie.domain);
      score -= 10;
    }

    if (score < 100) {
      advice = `The page sets ${util.plural(
        thirdPartyCookies.length,
        'third party cookie'
      )}.`;
    }

    return {
      score: Math.max(0, score),
      offending: offending,
      advice: advice
    };
  }
};
