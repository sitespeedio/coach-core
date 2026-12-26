import * as util from '../util.js';
import * as thirdParty from '../thirdParty.js';

export default {
  id: 'thirdPartyPrivacy',
  title: 'Do not share user data with third parties.',
  description:
    'Each request to another site tells that site that the user visits your page, and often more. The project https://github.com/patrickhulce/third-party-web is used to decide which requests go to third parties and what kind of service each one is.',
  weight: 5,
  severity: 'warn',
  tags: ['privacy'],
  processPage: function (page) {
    const thirdParties = thirdParty.getThirdParty(page);

    const firstPartyRequests =
      page.assets.length - thirdParties.totalThirdPartyRequests || 0;
    const thirdPartyRequests = thirdParties.totalThirdPartyRequests || 0;
    const thirdPartySize = util.formatBytes(
      thirdParties.thirdPartyTransferSizeBytes
    );

    const thirdPartyPercent =
      thirdPartyRequests > 0
        ? (thirdPartyRequests / (firstPartyRequests + thirdPartyRequests)) * 100
        : 0;

    let score = 100 - Math.round(thirdPartyPercent);
    let advice;
    advice =
      thirdPartyPercent === 100
        ? 'All requests on the page go to third parties. Check that you test the right page.'
        : Math.round(thirdPartyPercent) +
          '% of the requests go to third parties (' +
          util.plural(thirdPartyRequests, 'request') +
          ', ' +
          thirdPartySize +
          ').';

    if (
      thirdParties.byCategory['surveillance'] &&
      thirdParties.byCategory['surveillance'] > 0
    ) {
      score = 0;
      advice +=
        ' Some of them go to companies that collect data about users to make money from it (see https://en.wikipedia.org/wiki/Surveillance_capitalism).';
    }

    const doNotInclude = 'other cdn ';
    const categories = [];
    for (let category of Object.keys(thirdParties.byCategory)) {
      if (!doNotInclude.includes(category)) {
        categories.push(
          category +
            ': ' +
            util.plural(thirdParties.byCategory[category], 'request') +
            ' to ' +
            util.plural(
              Object.keys(thirdParties.toolsByCategory[category]).length,
              'service'
            )
        );
      }
    }
    if (categories.length > 0) {
      advice += ' By kind of service: ' + categories.join(', ') + '.';
    }

    return {
      score: Math.max(0, score),
      offending: thirdParties.offending,
      advice: advice
    };
  }
};
