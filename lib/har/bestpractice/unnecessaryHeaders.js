import * as util from '../util.js';

function responses(list, singular, plural) {
  return (
    util.plural(list.length, 'response') +
    ' ' +
    (list.length === 1 ? singular : plural) +
    ' '
  );
}

export default {
  id: 'unnecessaryHeaders',
  title: 'Avoid unnecessary headers',
  description:
    "Do not send headers that you don't need. We look for p3p, cache-control and max-age, pragma, server and x-frame-options headers. Have a look at Andrew Betts - Headers for Hackers talk as a guide https://www.youtube.com/watch?v=k92ZbrY815c or read https://www.fastly.com/blog/headers-we-dont-want.",
  weight: 1,
  severity: 'info',
  tags: ['bestpractice', 'header'],
  processPage: function (page) {
    const offending = [];
    const p3pHeaders = [];
    const cacheHeaders = [];
    const pragmaHeaders = [];
    const xframeHeaders = [];
    const serverHeaders = [];
    let score = 100;
    let advice = '';
    const firstParty = page.firstPartyRegEx
      ? new RegExp(page.firstPartyRegEx)
      : undefined;
    for (const asset of page.assets) {
      const headers = asset.headers.response;
      if (headers.p3p) {
        offending.push(asset.url);
        p3pHeaders.push(asset.url);
        score -= 1;
      }

      if (
        headers.expires &&
        headers['cache-control'] &&
        headers['cache-control'][0].includes('max-age')
      ) {
        // You don't need to set both expires and cache-control: max-age. Use just one!
        offending.push(asset.url);
        cacheHeaders.push(asset.url);
        score -= 1;
      }

      if (headers.pragma && headers.pragma[0].includes('no-cache')) {
        offending.push(asset.url);
        pragmaHeaders.push(asset.url);
        score -= 1;
      }

      // You cannot remove the server header of a third party
      if (
        headers.server &&
        (!firstParty || firstParty.test(util.getHostname(asset.url)))
      ) {
        offending.push(asset.url);
        serverHeaders.push(asset.url);
        score -= 1;
      }

      // X-Frame-Options protects an HTML page from clickjacking. It does
      // nothing on other responses.
      if (headers['x-frame-options'] && asset.type !== 'html') {
        offending.push(asset.url);
        xframeHeaders.push(asset.url);
        score -= 1;
      }
    }

    if (p3pHeaders.length > 0) {
      advice += responses(
        p3pHeaders,
        'sets a p3p header.',
        'set a p3p header.'
      );
    }
    if (cacheHeaders.length > 0) {
      advice += responses(
        cacheHeaders,
        'sets both a max-age and expires header.',
        'set both a max-age and expires header.'
      );
    }
    if (pragmaHeaders.length > 0) {
      advice += responses(
        pragmaHeaders,
        'sets a pragma no-cache header (that is a request header).',
        'set a pragma no-cache header (that is a request header).'
      );
    }
    if (xframeHeaders.length > 0) {
      advice += responses(
        xframeHeaders,
        'is not HTML but sets an x-frame-options header (it only protects HTML pages).',
        'are not HTML but set an x-frame-options header (it only protects HTML pages).'
      );
    }
    if (serverHeaders.length > 0) {
      advice += responses(
        serverHeaders,
        'sets a server header.',
        'set a server header.'
      );
    }

    return {
      score: Math.max(0, score),
      offending: [...new Set(offending)],
      advice: advice
    };
  }
};
