import * as util from '../util.js';

export default {
  id: 'cssSize',
  title: "Total CSS size shouldn't be too big",
  description:
    "Delivering a massive amount of CSS to the browser is not the best thing you can do, because it means more work for the browser when parsing the CSS against the HTML and that makes the rendering slower. Try to send only the CSS that is used on that page. And make sure to remove CSS rules when they aren't used anymore. The coach limit is 75 kB transfer size and 250 kB uncompressed. Reference: in December 2026 the median page of the top 100,000 sites in the HTTP Archive had 70 kB of CSS (transfer size) on desktop and 64 kB on mobile, so the transfer limit is about the median.",
  weight: 5,
  severity: 'warn',
  tags: ['performance', 'css'],

  processPage: function (page, domAdvice, options) {
    let cssAssets = page.assets.filter((asset) => asset.type === 'css');
    let transferSize = 0;
    let contentSize = 0;
    let transferLimit = 75_000;
    let contentLimit = 250_000;
    let score = 100;
    let advice = '';
    const offending = [];

    for (const asset of cssAssets) {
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

    if (score < 100) {
      advice =
        'The total CSS transfer size is ' +
        util.formatBytes(transferSize) +
        (contentSize > transferSize
          ? ' and uncompressed size is ' + util.formatBytes(contentSize)
          : '') +
        '. ';

      if (contentSize > 1_000_000 && options.mobile) {
        advice +=
          'That is a lot of CSS for a mobile device: the browser must parse all of it before it can render the page.';
      } else if (contentSize > 2_000_000) {
        advice +=
          'The page needs more than 2 MB of CSS to render. Remove the rules that the page does not use.';
      } else {
        advice +=
          'That is ' +
          (transferSize > transferLimit
            ? util.formatBytes(transferSize - transferLimit) +
              ' over the limit of ' +
              util.formatBytes(transferLimit) +
              ' transfer size'
            : util.formatBytes(contentSize - contentLimit) +
              ' over the limit of ' +
              util.formatBytes(contentLimit) +
              ' uncompressed') +
          '. Send only the CSS that the page uses.';
      }
    }

    return {
      score,
      offending: offending,
      advice
    };
  }
};
