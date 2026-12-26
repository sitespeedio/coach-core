import * as util from '../util.js';
const types = new Set([
  'json',
  'javascript',
  'css',
  'image',
  'svg',
  'font',
  'html'
]);

// A third party sets its own headers, so the page cannot change them
function processAsset(asset, firstPartyRegEx) {
  if (
    firstPartyRegEx &&
    !new RegExp(firstPartyRegEx).test(util.getHostname(asset.url))
  ) {
    return 0;
  }
  if (types.has(asset.type) && asset.method === 'GET') {
    const headers = asset.headers.response;
    const cacheControl = headers['cache-control']
      ? headers['cache-control'][0]
      : '';
    if (cacheControl.includes('private')) {
      return 10;
    }
  }
  return 0;
}

export default {
  id: 'privateAssets',
  title: "Don't use private headers on static content",
  description:
    'Cache-Control: private means that the response is for one user only: the browser can cache it, but a CDN or a proxy between the server and the user cannot. Static content, such as images, CSS and JavaScript, is the same for every user, so let a CDN cache it too. Only first party requests are checked, because a third party sets its own headers.',
  weight: 5,
  severity: 'warn',
  tags: ['performance', 'server'],
  processPage: function (page) {
    let advice = '';
    let score = 100;
    let offending = [];
    for (const asset of page.assets) {
      let myScore = processAsset(asset, page.firstPartyRegEx);
      if (myScore > 0 && page.url !== asset.url) {
        score -= myScore;
        offending.push(asset.url);
      } else if (myScore > 0 && page.url === asset.url) {
        offending.push(asset.url);
        advice =
          'The page itself has a private header. That is right if the page has content for a signed-in user. ';
      }
    }

    return {
      score: Math.max(0, score),
      offending: offending,
      advice:
        score < 100
          ? 'The page has ' +
            util.plural(offending.length, 'request') +
            ' with Cache-Control: private. ' +
            advice +
            'If a response is the same for every user, remove private so that a CDN can cache it too.'
          : advice
    };
  }
};
