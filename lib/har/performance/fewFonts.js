import * as util from '../util.js';

export default {
  id: 'fewFonts',
  title: 'Avoid too many fonts',
  description:
    'How many fonts do you need on a page for the user to get the message? Fonts can slow down the rendering of content, try to avoid loading too many of them because worst case it can make the text invisible until they are loaded (FOIT—flash of invisible text), best case they will flicker the text content when they arrive. The coach limit is 4 font files and 150 kB. Reference: in December 2026 the median page of the top 100,000 sites in the HTTP Archive had 4 font files, and 148 kB of fonts on desktop and 135 kB on mobile, so the limits are about the median.',
  weight: 2,
  severity: 'info',
  tags: ['performance', 'font'],
  processPage: function (page) {
    const fonts = page.assets.filter((asset) => asset.type === 'font');
    const urls = fonts.map((asset) => asset.url);
    const size = fonts.reduce((sum, font) => sum + (font.transferSize || 0), 0);

    // Regular, italic, bold and bold italic is a normal set of fonts, so
    // each font after the fourth costs 10 points
    const allowed = 4;
    const sizeLimit = 150_000;
    const score = Math.max(
      0,
      100 -
        Math.max(0, urls.length - allowed) * 10 -
        util.sizePenalty(size, sizeLimit, 50)
    );

    let advice = '';
    if (urls.length > allowed) {
      advice +=
        'The page has ' +
        util.plural(urls.length, 'font request') +
        '. Do you really need them? What value do the fonts give the user?';
    }
    if (size > sizeLimit) {
      advice +=
        (advice ? ' ' : '') +
        'The fonts are ' +
        util.formatBytes(size) +
        ', ' +
        util.formatBytes(size - sizeLimit) +
        ' over the limit of ' +
        util.formatBytes(sizeLimit) +
        '. Subset each font to the characters that the page uses, and use WOFF2.';
    }

    return {
      score: score,
      offending: urls,
      advice: advice
    };
  }
};
