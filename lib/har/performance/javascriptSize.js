import * as util from '../util.js';

export default {
  id: 'javascriptSize',
  title: "Total JavaScript size shouldn't be too big",
  description:
    'A lot of JavaScript often means you are downloading more than you need. How complex is the page and what can the user do on the page? Do you use multiple JavaScript frameworks?',
  weight: 5,
  severity: 'warn',
  tags: ['performance', 'javascript'],

  processPage: function (page) {
    let jsAssets = page.assets.filter((asset) => asset.type === 'javascript');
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

    if (transferSize > transferLimit) {
      score -= 50;
    }

    if (contentSize > contentLimit) {
      score -= 50;
    }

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
            '. ' +
            (contentSize > 1_000_000
              ? 'That is a lot of JavaScript: the browser must parse and run all of it, which takes longest on slow phones. Check what each script does for the user.'
              : 'This is quite large.') +
            ''
          : ''
    };
  }
};
