import * as util from '../util.js';

export default {
  id: 'fewFonts',
  title: 'Avoid too many fonts',
  description:
    'How many fonts do you need on a page for the user to get the message? Fonts can slow down the rendering of content, try to avoid loading too many of them because worst case it can make the text invisible until they are loaded (FOIT—flash of invisible text), best case they will flicker the text content when they arrive.',
  weight: 2,
  severity: 'info',
  tags: ['performance', 'font'],
  processPage: function (page) {
    const urls = page.assets
      .filter((asset) => asset.type === 'font')
      .map((asset) => asset.url);

    // Regular, italic, bold and bold italic is a normal set of fonts, so
    // each font after the fourth costs 10 points
    const allowed = 4;
    let score = Math.max(0, 100 - Math.max(0, urls.length - allowed) * 10);

    return {
      score: score,
      offending: urls,
      advice:
        score < 100
          ? 'The page has ' +
            util.plural(urls.length, 'font request') +
            '. Do you really need them? What value do the fonts give the user?'
          : ''
    };
  }
};
