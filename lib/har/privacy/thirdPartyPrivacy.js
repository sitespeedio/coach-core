import * as util from '../util.js';
import * as thirdParty from '../thirdParty.js';

function joinNames(names) {
  return names.length > 1
    ? names.slice(0, -1).join(', ') + ' and ' + names.at(-1)
    : names[0];
}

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
    const services = Object.entries(thirdParties.byEntity).sort(
      (a, b) => b[1].urls.length - a[1].urls.length
    );
    const serviceList = services.map(
      ([name, service], index) =>
        name +
        ' (' +
        (index === 0
          ? util.plural(service.urls.length, 'request')
          : service.urls.length) +
        ')'
    );
    const surveillance = services
      .filter(([, service]) => service.surveillance)
      .map(([name]) => name);

    let advice =
      thirdPartyPercent === 100
        ? 'All requests on the page go to third parties. Check that you test the right page.'
        : Math.round(thirdPartyPercent) +
          '% of the requests go to third parties (' +
          util.plural(thirdPartyRequests, 'request') +
          ', ' +
          thirdPartySize +
          ').';
    // The offenders list all services, so the advice names only the
    // services with the most requests.
    const maxServices = 10;
    if (serviceList.length > maxServices) {
      serviceList.splice(
        maxServices,
        serviceList.length,
        util.plural(serviceList.length - maxServices, 'other service')
      );
    }
    if (serviceList.length > 0) {
      advice += ' The services are ' + joinNames(serviceList) + '.';
    }

    if (
      thirdParties.byCategory['surveillance'] &&
      thirdParties.byCategory['surveillance'] > 0
    ) {
      score = 0;
      advice +=
        ' ' +
        joinNames(surveillance) +
        (surveillance.length === 1
          ? ' is from a company that makes'
          : ' are from companies that make') +
        ' money from data about users (https://en.wikipedia.org/wiki/Surveillance_capitalism), so the score is 0.';
    }

    const offending = services.flatMap(([name, service]) =>
      service.urls.map((url) => name + ': ' + url)
    );

    return {
      score: Math.max(0, score),
      offending,
      advice: advice
    };
  }
};
