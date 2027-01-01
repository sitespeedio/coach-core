import * as util from '../util.js';

const googleFontsHosts = new Set(['fonts.googleapis.com', 'fonts.gstatic.com']);

export default {
  id: 'googleFonts',
  title: 'Host your fonts yourself, not on Google Fonts',
  description:
    'When the page loads fonts from Google Fonts, the browser of each user sends its IP address and the page address to Google. In 2022 a German court found that this breaks the GDPR when the user has not agreed to it (LG München, 3 O 17493/20). Download the fonts and serve them from your own server. That is often faster too, because the browser does not need a connection to two more domains.',
  weight: 5,
  severity: 'warn',
  tags: ['privacy', 'font'],
  processPage: function (page) {
    const offending = page.assets
      .filter((asset) => googleFontsHosts.has(util.getHostname(asset.url)))
      .map((asset) => asset.url);
    const fontFiles = offending.filter((url) =>
      url.includes('fonts.gstatic.com')
    ).length;

    return {
      score: offending.length > 0 ? 0 : 100,
      offending,
      advice:
        offending.length > 0
          ? 'The page loads ' +
            (fontFiles > 0 ? util.plural(fontFiles, 'font file') : 'font CSS') +
            ' from Google Fonts, so Google gets the IP address of each user. Download the fonts and serve them from your own server.'
          : ''
    };
  }
};
