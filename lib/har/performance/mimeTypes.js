import * as util from '../util.js';

// The browser does not guess the type of a response that a script
// loads with fetch() or XMLHttpRequest: the script reads it. Nothing reads
// the response to a beacon (navigator.sendBeacon or <a ping>).
const isFetch = (asset) =>
  asset.resourceType === 'fetch' ||
  asset.resourceType === 'xhr' ||
  asset.resourceType === 'ping' ||
  (asset.headers?.request?.['sec-fetch-dest'] || []).includes('empty');
// PageXray knows only application/json, not types such as
// application/manifest+json or application/ld+json
const isJson = (asset) =>
  /json/i.test(asset.headers?.response?.['content-type']?.[0] || '');
// PageXray does not know text/vtt, the type of subtitles for a video
const isTextTrack = (asset) =>
  /^text\/vtt/i.test(asset.headers?.response?.['content-type']?.[0] || '');

export default {
  id: 'mimeTypes',
  title: 'Avoid using incorrect mime types',
  description:
    'Send the right Content-Type header with each response, for example text/css for CSS and text/javascript for JavaScript. With a wrong or unknown type the browser must guess the type (content sniffing), which can be a security risk. With the header X-Content-Type-Options: nosniff the browser does not guess: it does not use a script or a style sheet with a wrong type. Responses that a script loads with fetch() or XMLHttpRequest are not checked, because the browser does not guess their type.',
  weight: 0,
  severity: 'error',
  tags: ['performance', 'bestpractice'],
  processPage: function (page) {
    let score = 100;
    let offending = [];
    const types = {};
    const firstParty = page.firstPartyRegEx
      ? new RegExp(page.firstPartyRegEx)
      : undefined;
    for (const asset of page.assets) {
      // You cannot change the headers of a third party
      if (firstParty && !firstParty.test(util.getHostname(asset.url))) {
        continue;
      }
      if (
        asset.type == 'other' &&
        asset.status > 199 &&
        asset.status < 300 &&
        asset.status != 204 &&
        !isFetch(asset) &&
        !isJson(asset) &&
        !isTextTrack(asset)
      ) {
        score--;
        offending.push(asset.url);
        const type =
          asset.headers?.response?.['content-type']?.[0] || 'no content type';
        types[type] = (types[type] || 0) + 1;
      }
    }
    return {
      score: Math.max(0, score),
      offending: offending,
      advice:
        score < 100
          ? 'The page has ' +
            util.plural(offending.length, 'response') +
            ' with a wrong or unknown content type: ' +
            Object.entries(types)
              .map(([type, count]) => type + ' (' + count + ')')
              .join(', ') +
            '.'
          : ''
    };
  }
};
