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
