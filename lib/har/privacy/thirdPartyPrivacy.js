import * as util from '../util.js';
import * as thirdParty from '../thirdParty.js';
import { findUsProvider } from './usCdn.js';

function joinNames(names) {
  return names.length > 1
    ? names.slice(0, -1).join(', ') + ' and ' + names.at(-1)
    : names[0];
}

export default {
  id: 'thirdPartyPrivacy',
  title: 'Do not share user data with third parties.',
  description:
    'Each request to another site tells that site that the user visits your page, and often more. The score goes down 10 for each third party service, and is 0 when a service is from a company that makes money from data about users. The project https://github.com/patrickhulce/third-party-web is used to decide which requests go to third parties and what kind of service each one is.',
  weight: 5,
  severity: 'warn',
  tags: ['privacy'],
  processPage: function (page, domAdvice, options) {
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

    const services = Object.entries(thirdParties.byEntity).sort(
      (a, b) => b[1].urls.length - a[1].urls.length
    );
    // Each service learns about the visit, however many requests the page
    // makes itself, so count the services and not the share of requests
    let score = 100 - 10 * services.length;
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
        : 'The page makes ' +
          util.plural(thirdPartyRequests, 'request') +
          ' (' +
          thirdPartySize +
          ') to ' +
          util.plural(services.length, 'third party service') +
          '.';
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

    // A US CDN in front of a service sees the IP address of the user and
    // the page, also when the service itself is from the EU
    if (options && options.eu) {
      const headersByUrl = new Map(
        page.assets.map((asset) => [
          asset.url,
          asset.headers && asset.headers.response
        ])
      );
      const throughUs = services.flatMap(([name, service]) => {
        const provider = service.urls
          .map((url) => findUsProvider(headersByUrl.get(url)))
          .find(Boolean);
        // Cloudflare CDN through Cloudflare says nothing new
        return provider && provider.split(' ')[0] !== name.split(' ')[0]
          ? [name + ' is served through ' + provider]
          : [];
      });
      if (throughUs.length > 0) {
        advice +=
          ' ' +
          joinNames(throughUs) +
          (throughUs.length === 1
            ? ', a US company that sees'
            : ', US companies that see') +
          ' the IP address of the user and the page.';
      }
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
