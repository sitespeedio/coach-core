import * as util from '../util.js';

// Each render-blocking CSS file delays first paint until it has
// downloaded, parsed and applied. Smaller is faster, and a single CSS
// response above ~25 KB is usually a sign of mixed critical and
// non-critical styles being shipped together — split out the critical
// rules and lazy-load the rest.
const TRANSFER_LIMIT = 25_000;

export default {
  id: 'optimalCssSize',
  title: 'Make each CSS response small',
  description:
    'Render-blocking CSS holds up the first paint until it has fully downloaded, parsed and applied, so smaller CSS files mean a faster start. Split your CSS into a small critical bundle inlined or eagerly loaded, with the rest lazy-loaded. When the browser tells which CSS blocks rendering (Chrome and Edge), only that CSS is checked.',
  weight: 3,
  severity: 'info',
  tags: ['performance', 'css'],

  processPage: function (page) {
    // CSS that does not block rendering, for example for print, does not
    // delay the first paint
    const knowsBlocking = page.assets.some((asset) => asset.renderBlocking);
    let cssAssets = page.assets.filter(
      (asset) =>
        asset.type === 'css' &&
        (!knowsBlocking ||
          asset.renderBlocking === 'blocking' ||
          asset.renderBlocking === 'in_body_parser_blocking')
    );
    let score = 100;
    let advice = '';
    let offending = [];

    for (const asset of cssAssets) {
      if (asset.transferSize > TRANSFER_LIMIT) {
        score -= 10;
        offending.push({
          url: asset.url,
          transferSize: asset.transferSize,
          contentSize: asset.contentSize
        });
        advice +=
          util.shortURL(asset.url) +
          ' has a transfer size of ' +
          util.formatBytes(asset.transferSize) +
          '. ';
      }
    }

    if (score < 100) {
      advice +=
        'Try to keep each render blocking CSS response under ' +
        util.formatBytes(TRANSFER_LIMIT) +
        '.';
    }

    if (score < 0) {
      score = 0;
    }

    return {
      score,
      offending,
      advice
    };
  }
};
