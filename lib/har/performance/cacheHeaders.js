import * as util from '../util.js';

const SKIPPABLE_DOMAINS = new Set([
  'www.google-analytics.com',
  'ssl.google-analytics.com',
  'analytics.twitter.com'
]);

export default {
  id: 'cacheHeaders',
  title: 'Avoid extra requests by setting cache headers',
  description:
    "The easiest way to make your page fast is to avoid doing requests to the server. Setting a cache header on your server response will tell the browser that it doesn't need to download the asset again during the configured cache time! Always try to set a cache time if the content doesn't change for every request.",
  weight: 6,
  severity: 'warn',
  tags: ['performance', 'server'],

  processPage: function (page) {
    let score = 100;
    let offending = [];
    let saveSize = 0;
    let withoutValidator = 0;
    const firstParty = page.firstPartyRegEx
      ? new RegExp(page.firstPartyRegEx)
      : undefined;
    for (const asset of page.assets) {
      // Don't check the main page/document since it is common to not
      // cache that
      if (asset.url === page.finalUrl) {
        continue;
      }
      // You cannot change the cache time of a third party
      if (firstParty && !firstParty.test(util.getHostname(asset.url))) {
        continue;
      }
      // A prefetch for a page that the user can open next is not used by
      // this page. A link prefetch sends Sec-Purpose, and the router in
      // Next.js keeps its own prefetches.
      const requestHeaders = asset.headers?.request || {};
      if (
        (requestHeaders['sec-purpose'] || []).join(',').includes('prefetch') ||
        requestHeaders['next-router-prefetch']
      ) {
        continue;
      }
      // A redirect has no content to cache, and the HAR can give it a
      // negative size
      if (asset.status >= 300 && asset.status < 400) {
        continue;
      }
      // An error response is reported by responseOk, and no-store means
      // that the server chose to never cache the response
      const cacheControl = (asset.headers?.response['cache-control'] || [])
        .join(',')
        .toLowerCase();
      if (asset.status >= 400 || cacheControl.includes('no-store')) {
        continue;
      }

      if (
        !SKIPPABLE_DOMAINS.has(util.getHostname(asset.url)) &&
        asset.expires <= 0 &&
        asset.method === 'GET'
      ) {
        // TODO we should check if the asset is set private, think the most logical would be to exclude them
        score -= 10;
        offending.push(asset.url);
        // With an ETag or Last-Modified header the browser asks the server
        // and gets a 304 without the body, so only the request is extra
        const response = asset.headers?.response || {};
        if (!response.etag && !response['last-modified']) {
          withoutValidator++;
          saveSize += Math.max(0, asset.transferSize || 0);
        }
      }
    }

    return {
      score: Math.max(0, score),
      offending: offending,
      advice:
        score < 100
          ? 'The page has ' +
            util.plural(offending.length, 'request') +
            (offending.length === 1 ? ' that is' : ' that are') +
            " missing a cache time. Configure a cache time so the browser doesn't need to ask the server for them again on the next access." +
            (withoutValidator > 0
              ? ' ' +
                (withoutValidator === offending.length
                  ? 'They have'
                  : withoutValidator +
                    (withoutValidator === 1
                      ? ' of them has'
                      : ' of them have')) +
                ' no ETag or Last-Modified header either, so the browser downloads them again. It will save ' +
                util.formatBytes(saveSize) +
                ' the next access.'
              : '')
          : ''
    };
  }
};
