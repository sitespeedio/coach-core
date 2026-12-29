import * as util from '../util.js';

export default {
  id: 'pageSize',
  title: "Total page size shouldn't be too big",
  description:
    'Avoid having pages that have a transfer size over the wire of more than 3 MB (desktop) and 2 MB (mobile) because heavy pages hurt performance and are expensive for users on metered connections. Reference: in December 2026 the median page of the top 100,000 sites in the HTTP Archive was 3.0 MB on desktop and 2.6 MB on mobile. The desktop limit is the median, and the mobile limit is lower than the median.',
  weight: 3,
  severity: 'warn',
  tags: ['performance', 'mobile'],
  processPage: function (page, domAdvice, options) {
    let sizeLimit = options.mobile ? 2_000_000 : 3_000_000;
    if (page.transferSize > sizeLimit) {
      const offending = [];
      for (const asset of page.assets) {
        offending.push({
          url: asset.url,
          transferSize: asset.transferSize,
          contentSize: asset.contentSize
        });
      }
      offending.sort((a, b) => b.transferSize - a.transferSize);
      return {
        score: 100 - util.sizePenalty(page.transferSize, sizeLimit, 100),
        offending,
        advice:
          'The page total transfer size is ' +
          util.formatBytes(page.transferSize) +
          ', which is more than the coach limit of ' +
          util.formatBytes(sizeLimit) +
          '. That is ' +
          (page.transferSize > 5_000_000 ? 'very large' : 'large') +
          ' and you need to make it smaller.'
      };
    }
    return {
      score: 100,
      offending: [],
      advice: ''
    };
  }
};
