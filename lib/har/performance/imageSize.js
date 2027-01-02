import * as util from '../util.js';

export default {
  id: 'imageSize',
  title: "Total image size shouldn't be too big",
  description:
    'Avoid having too many large images on the page. Images use bandwidth, which costs users on metered connections. When the largest element on the screen is an image, a large image also makes the Largest Contentful Paint later. The coach limit is 800 kB (desktop) and 600 kB (mobile). Reference: in December 2026 the median page of the top 100,000 sites in the HTTP Archive had 774 kB of images on desktop and 593 kB on mobile, so the limits are about the median.',
  weight: 5,
  severity: 'warn',
  tags: ['performance', 'image'],

  processPage: function (page, domAdvice, options) {
    let images = page.assets.filter(
      (asset) => asset.type === 'image' || asset.type === 'svg'
    );
    let contentSize = 0;
    let contentLimit = options && options.mobile ? 600_000 : 800_000;
    let score = 100;
    const offending = [];

    // A page can load the same file more than once, for example an SVG
    // sprite with and without a #fragment
    const seen = new Set();
    for (const image of images) {
      const file = image.url.split('#')[0];
      if (seen.has(file)) {
        continue;
      }
      seen.add(file);
      contentSize += image.contentSize;
      offending.push({
        url: image.url,
        transferSize: image.transferSize,
        contentSize: image.contentSize
      });
    }
    offending.sort((a, b) => b.contentSize - a.contentSize);

    score -= util.sizePenalty(contentSize, contentLimit, 100);

    return {
      score: score,
      offending: score < 100 ? offending : [],
      advice:
        score < 100
          ? 'The page total image size is ' +
            util.formatBytes(contentSize) +
            ', which is more than the coach limit of ' +
            util.formatBytes(contentLimit) +
            '. Start with the largest images: use a modern format like AVIF or WebP, give each image the size it is shown in, compress it more (for example with https://imageoptim.com/), and lazy load the images that are not on the first screen.'
          : ''
    };
  }
};
