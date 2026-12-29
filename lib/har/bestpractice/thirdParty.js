import * as util from '../util.js';

export default {
  id: 'thirdParty',
  title: 'Avoid too many third party requests',
  description:
    'Every third party domain costs a new connection, and you do not control how fast it answers or what it sends. Do not load most of your content from third parties. By default the first party is the domain of the page; change it with the firstParty option.',
  weight: 7,
  severity: 'warn',
  tags: ['bestpractice'],
  processPage: function (page) {
    let score = 100;
    let advice = '';
    const firstPartyRequests = page.firstParty.requests;
    const thirdPartyRequests = page.thirdParty.requests;
    const firstPartyTransferSizeBytes = page.firstParty.transferSize;
    const thirdPartyTransferSizeBytes = page.thirdParty.transferSize;
    const firstPartySize = util.formatBytes(firstPartyTransferSizeBytes);
    const thirdPartySize = util.formatBytes(thirdPartyTransferSizeBytes);

    const thirdPartyPercent =
      thirdPartyRequests > 0
        ? (thirdPartyRequests / (firstPartyRequests + thirdPartyRequests)) * 100
        : 0;

    if (thirdPartyRequests > firstPartyRequests) {
      score -= 50;
      advice =
        'The page makes more requests to third party domains (' +
        util.plural(thirdPartyRequests, 'request') +
        ' and ' +
        thirdPartySize +
        ') than to first party domains (' +
        util.plural(firstPartyRequests, 'request') +
        ' and ' +
        firstPartySize +
        '). ';
    } else if (thirdPartyPercent > 10) {
      score -= 50;
      advice =
        Math.round(thirdPartyPercent) +
        '% of the requests go to third party domains (' +
        util.plural(thirdPartyRequests, 'request') +
        ' and ' +
        thirdPartySize +
        '). The first party domains get ' +
        util.plural(firstPartyRequests, 'request') +
        ' and ' +
        firstPartySize +
        '. ';
    }

    // Sizes that look the same are too close to count as more
    if (
      thirdPartyTransferSizeBytes > firstPartyTransferSizeBytes &&
      thirdPartySize !== firstPartySize
    ) {
      score -= 50;
      advice +=
        'More bytes come from third party domains (' +
        thirdPartySize +
        ') than from first party domains (' +
        firstPartySize +
        '). ';
    }

    if (advice !== '') {
      advice +=
        'Domains that match ' + page.firstPartyRegEx + ' count as first party.';
    }

    return {
      score: Math.max(0, score),
      offending: [],
      advice: advice
    };
  }
};
