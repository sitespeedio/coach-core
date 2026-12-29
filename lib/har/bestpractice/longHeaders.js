import * as util from '../util.js';

// A policy or a list of resource hints is long by design, and the value does
// not change between responses, so HTTP/2 and HTTP/3 compress it
const LONG_BY_DESIGN = new Set([
  'content-security-policy',
  'content-security-policy-report-only',
  'permissions-policy',
  'link'
]);

export default {
  id: 'longHeaders',
  title: 'Do not send too long headers',
  description:
    'Do not send response headers that are longer than 600 characters. Gzip and Brotli do not compress headers. HTTP/2 and HTTP/3 compress headers, but a long value that changes, like a redirect URL or a cookie, still adds bytes to each response. A long Set-Cookie value also comes back as a Cookie header in each request to that domain. Content-Security-Policy, Permissions-Policy and Link headers are long by design and are not counted.',
  weight: 1,
  severity: 'info',
  tags: ['bestpractice', 'header'],
  processPage: function (page) {
    const maxHeaderLength = 600;
    const longHeaders = [];
    for (const asset of page.assets) {
      for (let headerName of Object.keys(asset.headers.response)) {
        if (LONG_BY_DESIGN.has(headerName)) {
          continue;
        }
        for (let headerValue of asset.headers.response[headerName]) {
          if (headerValue.length > maxHeaderLength) {
            longHeaders.push({
              url: asset.url,
              headerName,
              length: headerValue.length
            });
          }
        }
      }
    }
    longHeaders.sort((a, b) => b.length - a.length);

    let advice = '';
    if (longHeaders.length > 0) {
      const thirdParty = page.firstPartyRegEx
        ? longHeaders.filter(
            (header) =>
              !new RegExp(page.firstPartyRegEx).test(
                util.getHostname(header.url)
              )
          ).length
        : 0;
      const longest = longHeaders[0];
      let thirdPartyText = '';
      if (thirdParty === 1 && longHeaders.length === 1) {
        thirdPartyText = ', from a third party';
      } else if (thirdParty === longHeaders.length) {
        thirdPartyText = ', all from third parties';
      } else if (thirdParty > 0) {
        thirdPartyText = `, ${thirdParty} of them from third parties`;
      }
      advice =
        `The page has ${util.plural(
          longHeaders.length,
          'response header'
        )} longer than ${maxHeaderLength} characters` +
        thirdPartyText +
        `. ${longHeaders.length === 1 ? 'It' : 'The longest'} is the ${
          longest.headerName
        } header of ${util.shortURL(
          longest.url
        )} with ${longest.length} characters.` +
        (thirdParty > 0
          ? ' You cannot change the headers of a third party, you can only remove it from the page.'
          : '');
    }

    return {
      score: Math.max(0, 100 - longHeaders.length),
      offending: longHeaders.map(
        (header) =>
          `${header.headerName} (${header.length} characters): ${
            new URL(header.url).origin + new URL(header.url).pathname
          }`
      ),
      advice
    };
  }
};
