import test from 'ava';
import har from '../../help/har.js';
import imageSize from '../../../lib/har/performance/imageSize.js';

test("Don't send too large images to the browser / We should be able to know if there are too much image data", async (t) => {
  const result = await har.firstAdviceForTestFile('imageSize.har');
  // 743.5 kB is just over the limit of 700 kB
  t.is(result.performance.adviceList.imageSize.score, 88);
  const offending = result.performance.adviceList.imageSize.offending;
  t.true(offending.length > 0);
  t.true(offending[0].contentSize >= offending.at(-1).contentSize);
});

test("Don't send too large images to the browser / We should be able to know if the amount of image data is OK", async (t) => {
  const result = await har.firstAdviceForTestFile('imageSize2.har');
  t.is(result.performance.adviceList.imageSize.score, 100);
});

test("Don't send too large images to the browser / The same file is counted once", (t) => {
  const sprite = (url) => ({
    url,
    type: 'svg',
    transferSize: 0,
    contentSize: 500_000
  });
  const result = imageSize.processPage({
    assets: [
      sprite('https://www.example.com/sprite.svg#icon'),
      sprite('https://www.example.com/sprite.svg')
    ]
  });
  t.is(result.score, 100);
});
