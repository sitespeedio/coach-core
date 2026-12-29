import * as util from '../util.js';

var redirect = new Set([301, 302, 303, 305, 306, 307]);

function isRedirect(asset) {
  return redirect.has(asset.status);
}

export default {
  id: 'assetsRedirects',
  title: 'Avoid doing redirects',
  description:
    'A redirect is one extra step for the user to download the asset. Avoid that if you want to be fast. Redirects are even more of a showstopper on mobile.',
  weight: 2,
  severity: 'warn',
  tags: ['performance'],
  processPage: function (page) {
    let score = 100;
    let offending = [];
    let sameDomainAsDocument = 0;
    // A subdomain of the site, like a CDN host, is also the site
    const firstParty = page.firstPartyRegEx
      ? new RegExp(page.firstPartyRegEx)
      : undefined;
    for (const asset of page.assets) {
      // skip the main document if that is redirected
      // it's caught the ine documentRedirect advice
      if (page.url !== asset.url && isRedirect(asset)) {
        offending.push(asset.url);
        score -= 10;
        const hostname = util.getHostname(asset.url);
        if (
          firstParty ? firstParty.test(hostname) : page.baseDomain === hostname
        ) {
          sameDomainAsDocument++;
        }
      }
    }

    return {
      score: Math.max(0, score),
      offending: offending,
      advice:
        score < 100
          ? 'The page has ' +
            util.plural(offending.length, 'redirect') +
            '. ' +
            (sameDomainAsDocument > 0
              ? sameDomainAsDocument +
                (sameDomainAsDocument === 1
                  ? ' redirect is from the base domain, please fix it! '
                  : ' redirects are from the base domain, please fix them! ')
              : '') +
            (offending.length > sameDomainAsDocument
              ? util.plural(
                  offending.length - sameDomainAsDocument,
                  'redirect'
                ) +
                (offending.length - sameDomainAsDocument === 1
                  ? ' is from another domain, it could be a third party asset doing an unnecessary redirect.'
                  : ' are from other domains, it could be third party assets doing unnecessary redirects.')
              : '')
          : ''
    };
  }
};
