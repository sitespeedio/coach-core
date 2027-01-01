import * as util from '../util.js';

export default {
  id: 'useHttp2',
  title: 'Use HTTP/2 or HTTP/3',
  description:
    'With HTTP/1.1 the browser can send only one request at a time on each connection, so it opens up to six connections to each domain and the requests wait in line. HTTP/2 and HTTP/3 send all requests at the same time on one connection, and compress the headers. All browsers support them over HTTPS, and most servers and CDNs can turn them on. Only your own domains are checked, because you cannot change how a third party answers.',
  weight: 5,
  severity: 'warn',
  tags: ['performance', 'server'],
  processPage: function (page) {
    const firstParty = page.firstPartyRegEx
      ? new RegExp(page.firstPartyRegEx)
      : undefined;
    const pageHost = util.getHostname(page.finalUrl || page.url || '');
    // Requests on HTTP/1 for each of your own hosts
    const hosts = {};
    const offending = [];
    for (const asset of page.assets) {
      const host = util.getHostname(asset.url);
      const ownHost = firstParty ? firstParty.test(host) : host === pageHost;
      // Browsers use HTTP/2 and HTTP/3 only over HTTPS
      if (
        !ownHost ||
        !asset.url.startsWith('https://') ||
        !/^HTTP\/1/i.test(asset.httpVersion || '')
      ) {
        continue;
      }
      hosts[host] = (hosts[host] || 0) + 1;
      offending.push(asset.url);
    }

    const hostNames = Object.keys(hosts);
    const documentOnHttp1 = hosts[pageHost] > 0;
    let score = 100 - hostNames.length * 20 - (documentOnHttp1 ? 40 : 0);
    let advice = '';
    if (hostNames.length > 0) {
      advice =
        util.plural(offending.length, 'request') +
        ' to your own domains use HTTP/1.1: ' +
        hostNames
          .map(
            (host) => host + ' (' + util.plural(hosts[host], 'request') + ')'
          )
          .join(', ') +
        '. Turn on HTTP/2 or HTTP/3 on ' +
        (hostNames.length === 1 ? 'that server' : 'those servers') +
        ', so the requests do not wait in line.';
    }
    return {
      score: Math.max(0, score),
      offending,
      advice
    };
  }
};
