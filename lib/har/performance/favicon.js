import * as util from '../util.js';

const REDIRECTS = new Set([301, 302, 303, 307, 308]);

export default {
  id: 'favicon',
  title: 'The favicon should be small and cacheable',
  description:
    "It is easy to make the favicon big but please avoid doing that, because every browser will then perform an unnecessarily large download. And make sure the cache headers are set for a long time for the favicon. It is easy to miss since it's another content type.",
  weight: 1,
  severity: 'info',
  tags: ['performance', 'favicon'],

  processPage: function (page) {
    let total = 0;
    const offending = [];
    // A page can request the same favicon more than once, so say each
    // problem one time
    const problems = new Map();
    for (const asset of page.assets) {
      // The redirect advice counts a redirect. Check the favicon after it.
      if (asset.type === 'favicon' && !REDIRECTS.has(asset.status)) {
        const assetProblems = [];
        if (asset.status >= 299) {
          assetProblems.push([
            'The favicon returned ' + asset.status + '. ',
            100
          ]);
        }
        if (asset.transferSize > 10_000) {
          assetProblems.push([
            'The favicon size is ' +
              util.formatBytes(asset.transferSize) +
              ". That's quite big, can you make it smaller? ",
            50
          ]);
        }
        if (asset.expires <= 0) {
          assetProblems.push(['The favicon has no cache time. ', 50]);
        }
        for (const [text, penalty] of assetProblems) {
          if (!problems.has(text)) {
            problems.set(text, penalty);
            total += penalty;
          }
        }
        if (assetProblems.length > 0 && !offending.includes(asset.url)) {
          offending.push(asset.url);
        }
      }
    }
    const advice = [...problems.keys()].join('');

    // If we miss out of the favicon ... well do not report it for now
    // it seems to be a bug in how we create the HAR in Chrome (or in PageXray)

    return {
      score: Math.max(0, 100 - total),
      offending: offending,
      advice: advice
    };
  }
};
