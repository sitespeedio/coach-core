import test from 'ava';
import har from '../../help/har.js';
import javascriptSize from '../../../lib/har/performance/javascriptSize.js';

test("Don't send too many JavaScript files to the browser / We should be able to know if there are too many JavaScript files (javascriptSize)", async (t) => {
  const result = await har.firstAdviceForTestFile('javascriptSize.har');
  // 390.4 kB is over the limit of 250 kB, but not far over
  t.is(result.performance.adviceList.javascriptSize.score, 83);
});

test("Don't send too many JavaScript files to the browser / We should be able to know if there are too many JavaScript files (javascriptSize2)", async (t) => {
  const result = await har.firstAdviceForTestFile('javascriptSize2.har');
  t.is(result.performance.adviceList.javascriptSize.score, 100);
});

test("Don't send too many JavaScript files to the browser / A prefetch for a later page does not count", (t) => {
  const asset = (url, resourceType, contentSize) => ({
    type: 'javascript',
    url,
    resourceType,
    transferSize: 200_000,
    contentSize
  });
  const result = javascriptSize.processPage({
    assets: [
      asset('https://www.example.com/app.js', 'script', 900_000),
      asset('https://www.example.com/checkout.js', 'other', 0)
    ]
  });
  t.is(result.score, 88);
  t.deepEqual(
    result.offending.map((offender) => offender.url),
    ['https://www.example.com/app.js']
  );
});

test("Don't send too many JavaScript files to the browser / The advice tells how far over the limits the page is and the largest script", (t) => {
  const asset = (url, transferSize, contentSize) => ({
    type: 'javascript',
    url,
    resourceType: 'script',
    transferSize,
    contentSize
  });
  const result = javascriptSize.processPage({
    assets: [
      asset('https://www.example.com/app.js', 168_800, 551_000),
      asset('https://analytics.example.org/track.js', 90_000, 336_000)
    ]
  });
  t.is(
    result.advice,
    'The total JavaScript transfer size is 258.8 kB and the uncompressed size is 887 kB. That is 8.8 kB over the limit of 250 kB transfer size and 87 kB over the limit of 800 kB uncompressed. The largest script is https://www.example.com/app.js (168.8 kB, 65% of the transfer size).'
  );
});
