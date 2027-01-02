import * as util from '../util.js';

export default {
  id: 'javascriptSize',
  title: "Total JavaScript size shouldn't be too big",
  description:
    'A lot of JavaScript often means you are downloading more than you need. How complex is the page and what can the user do on the page? Do you use multiple JavaScript frameworks? The coach limit is 250 kB transfer size and 800 kB uncompressed. Reference: in December 2026 the median page of the top 100,000 sites in the HTTP Archive had 1.1 MB of JavaScript (transfer size) on desktop and 1.0 MB on mobile, so the median page is far over the limit.',
  weight: 5,
  severity: 'warn',
  tags: ['performance', 'javascript'],

  processPage: function (page) {
    // A prefetch for a later page is not a script for Chrome and has no
    // decoded body. This page does not parse or run it.
    let jsAssets = page.assets.filter(
      (asset) =>
        asset.type === 'javascript' &&
        !(asset.resourceType === 'other' && asset.contentSize === 0)
    );
    let transferSize = 0;
    let contentSize = 0;
    let transferLimit = 250_000;
    let contentLimit = 800_000;
    let score = 100;
    const offending = [];

    for (const asset of jsAssets) {
      transferSize += asset.transferSize;
      contentSize += asset.contentSize;
      offending.push({
        url: asset.url,
        transferSize: asset.transferSize,
        contentSize: asset.contentSize
      });
    }
    offending.sort((a, b) => b.transferSize - a.transferSize);

    score -= util.sizePenalty(transferSize, transferLimit, 50);
    score -= util.sizePenalty(contentSize, contentLimit, 50);

    // Tell how far over each limit the page is, so the user can see if a
    // small change is enough
    const overLimits = [];
    if (transferSize > transferLimit) {
      overLimits.push(
        util.formatBytes(transferSize - transferLimit) +
          ' over the limit of ' +
          util.formatBytes(transferLimit) +
          ' transfer size'
      );
    }
    if (contentSize > contentLimit) {
      overLimits.push(
        util.formatBytes(contentSize - contentLimit) +
          ' over the limit of ' +
          util.formatBytes(contentLimit) +
          ' uncompressed'
      );
    }
    const largest = offending[0];

    return {
      score: score,
      offending: score < 100 ? offending : [],
      advice:
        score < 100
          ? 'The total JavaScript transfer size is ' +
            util.formatBytes(transferSize) +
            (contentSize > transferSize
              ? ' and the uncompressed size is ' + util.formatBytes(contentSize)
              : '') +
            '. That is ' +
            overLimits.join(' and ') +
            '.' +
            (largest && transferSize > 0
              ? ' The largest script is ' +
                largest.url +
                ' (' +
                util.formatBytes(largest.transferSize) +
                ', ' +
                Math.round((largest.transferSize / transferSize) * 100) +
                '% of the transfer size).'
              : '') +
            (contentSize > 1_000_000
              ? ' That is a lot of JavaScript: the browser must parse and run all of it, which takes longest on slow phones. Check what each script does for the user.'
              : '')
          : ''
    };
  }
};
