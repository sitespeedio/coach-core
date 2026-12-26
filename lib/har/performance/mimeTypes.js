import * as util from '../util.js';

// The browser does not guess the type of a response that a script
// loads with fetch() or XMLHttpRequest: the script reads it
const isFetch = (asset) =>
  (asset.headers?.request?.['sec-fetch-dest'] || []).includes('empty');
// PageXray knows only application/json, not types such as
// application/manifest+json or application/ld+json
const isJson = (asset) =>
  /json/i.test(asset.headers?.response?.['content-type']?.[0] || '');

export default {
  id: 'mimeTypes',
  title: 'Avoid using incorrect mime types',
  description:
    "It's not a great idea to let browsers guess content types (content sniffing), in some cases it can actually be a security risk. Responses that a script loads with fetch() or XMLHttpRequest are not checked, because the browser does not guess their type.",
  weight: 0,
  severity: 'error',
  tags: ['performance', 'bestpractice'],
  processPage: function (page) {
    let score = 100;
    let offending = [];
    for (const asset of page.assets) {
      if (
        asset.type == 'other' &&
        asset.status > 199 &&
        asset.status < 300 &&
        asset.status != 204 &&
        !isFetch(asset) &&
        !isJson(asset)
      ) {
        score--;
        offending.push(asset.url);
      }
    }
    return {
      score: Math.max(0, score),
      offending: offending,
      advice:
        score < 100
          ? 'The page has ' +
            util.plural(offending.length, 'misconfigured mime type') +
            '. '
          : ''
    };
  }
};
