import test from 'ava';
import googleFonts from '../../../lib/har/privacy/googleFonts.js';

test('Google Fonts / does not flag a page without Google Fonts', (t) => {
  const result = googleFonts.processPage({
    assets: [{ url: 'https://www.example.com/fonts/inter.woff2' }]
  });
  t.is(result.score, 100);
  t.is(result.offending.length, 0);
  t.is(result.advice, '');
});

test('Google Fonts / flags the CSS and the font files', (t) => {
  const result = googleFonts.processPage({
    assets: [
      { url: 'https://fonts.googleapis.com/css2?family=Inter' },
      { url: 'https://fonts.gstatic.com/s/inter/v13/a.woff2' },
      { url: 'https://fonts.gstatic.com/s/inter/v13/b.woff2' }
    ]
  });
  t.is(result.score, 0);
  t.is(result.offending.length, 3);
  t.is(
    result.advice,
    'The page loads 2 font files from Google Fonts, so Google gets the IP address of each user. Download the fonts and serve them from your own server.'
  );
});
