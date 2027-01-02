import * as util from '../util.js';

function responses(list, singular, plural) {
  return (
    util.plural(list.length, 'response') +
    ' ' +
    (list.length === 1 ? singular : plural)
  );
}

export default {
  id: 'unnecessaryHeaders',
  title: 'Avoid unnecessary headers',
  description:
    "Do not send headers that you don't need. We look for p3p, cache-control and max-age, pragma and x-frame-options headers, and each kind of header costs 10 points. Have a look at Andrew Betts - Headers for Hackers talk as a guide https://www.youtube.com/watch?v=k92ZbrY815c or read https://www.fastly.com/blog/headers-we-dont-want.",
  weight: 1,
  severity: 'info',
  tags: ['bestpractice', 'header'],
  processPage: function (page) {
    const p3pHeaders = [];
    const cacheHeaders = [];
    const pragmaHeaders = [];
    const xframeHeaders = [];
    const firstParty = page.firstPartyRegEx
      ? new RegExp(page.firstPartyRegEx)
      : undefined;
    for (const asset of page.assets) {
      // You cannot change the headers of a third party
      if (firstParty && !firstParty.test(util.getHostname(asset.url))) {
        continue;
      }
      const headers = asset.headers.response;
      if (headers.p3p) {
        p3pHeaders.push(asset.url);
      }

      if (
        headers.expires &&
        headers['cache-control'] &&
        headers['cache-control'][0].includes('max-age')
      ) {
        // You don't need to set both expires and cache-control: max-age. Use just one!
        cacheHeaders.push(asset.url);
      }

      if (headers.pragma && headers.pragma[0].includes('no-cache')) {
        pragmaHeaders.push(asset.url);
      }

      // X-Frame-Options protects an HTML page from clickjacking. It does
      // nothing on other responses.
      if (headers['x-frame-options'] && asset.type !== 'html') {
        xframeHeaders.push(asset.url);
      }
    }

    // Each header has its own reason and fix, and the offenders tell which
    // header each response has
    const found = [
      [
        'P3P',
        p3pHeaders,
        'sets a P3P header',
        'set a P3P header',
        'No browser reads it any more, so remove it.'
      ],
      [
        'Expires and max-age',
        cacheHeaders,
        'sets both Cache-Control max-age and Expires',
        'set both Cache-Control max-age and Expires',
        'The browser uses max-age and ignores Expires, so remove Expires.'
      ],
      [
        'Pragma',
        pragmaHeaders,
        'sets Pragma: no-cache',
        'set Pragma: no-cache',
        'Pragma is an old HTTP/1.0 header, so use only Cache-Control.'
      ],
      [
        'X-Frame-Options',
        xframeHeaders,
        'is not HTML but sets X-Frame-Options',
        'are not HTML but set X-Frame-Options',
        'It only protects HTML pages, so send it only with HTML.'
      ]
    ].filter(([, urls]) => urls.length > 0);

    // A header is often set by one server or CMS setting for many files,
    // so each kind of header costs the same, however many responses have it
    const score = 100 - 10 * found.length;
    const advice = found
      .map(
        ([, urls, singular, plural, fix]) =>
          responses(urls, singular, plural) + '. ' + fix
      )
      .join(' ');
    const offending = found.flatMap(([name, urls]) =>
      urls.map((url) => name + ': ' + url)
    );

    return {
      score,
      offending,
      advice: advice
    };
  }
};
