import test from 'ava';
import har from '../../help/har.js';
import fewFonts from '../../../lib/har/performance/fewFonts.js';

test('Avoid multiple fonts on a page / We should be able to find multiple fonts on a page', async (t) => {
  const result = await har.firstAdviceForTestFile('fewFonts.har');
  t.is(result.performance.adviceList.fewFonts.offending.length, 11);
  t.true(result.performance.adviceList.fewFonts.score < 100);
});

test('Avoid multiple fonts on a page / We should be able to know if there are no or just one font on a page', async (t) => {
  const result = await har.firstAdviceForTestFile('fewFonts2.har');
  t.is(result.performance.adviceList.fewFonts.offending.length, 0);
  t.is(result.performance.adviceList.fewFonts.score, 100);
});

test('Avoid multiple fonts on a page / Four fonts are fine, the fifth costs score', (t) => {
  const page = (count) => ({
    assets: Array.from({ length: count }, (_, i) => ({
      type: 'font',
      url: `https://www.example.com/font${i}.woff2`
    }))
  });
  t.is(fewFonts.processPage(page(4)).score, 100);
  t.is(fewFonts.processPage(page(5)).score, 90);
});

test('Avoid multiple fonts on a page / Fonts over 150 kB cost score', (t) => {
  const page = {
    assets: [
      {
        type: 'font',
        url: 'https://www.example.com/regular.ttf',
        transferSize: 120_000
      },
      {
        type: 'font',
        url: 'https://www.example.com/bold.ttf',
        transferSize: 120_000
      }
    ]
  };
  const result = fewFonts.processPage(page);
  t.is(result.score, 82);
  t.is(
    result.advice,
    'The fonts are 240 kB, 90 kB over the limit of 150 kB. Subset each font to the characters that the page uses, and use WOFF2.'
  );
});
