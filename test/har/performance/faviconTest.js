import test from 'ava';
import har from '../../help/har.js';
import favicon from '../../../lib/har/performance/favicon.js';

test('Use favicon / We should be able to know if we have a favicon', async (t) => {
  const result = await har.firstAdviceForTestFile('favicon.har');
  t.is(result.performance.adviceList.favicon.score, 100);
});

test('Use favicon / Each problem and each favicon is reported once', (t) => {
  const asset = (url, expires) => ({
    url,
    type: 'favicon',
    status: 200,
    transferSize: 1000,
    expires
  });
  const result = favicon.processPage({
    assets: [
      asset('https://www.example.com/favicon.ico', 0),
      asset('https://www.example.com/favicon.ico', 0),
      asset('https://www.example.com/icon.png', 86_400)
    ]
  });
  t.is(result.advice, 'The favicon has no cache time. ');
  t.deepEqual(result.offending, ['https://www.example.com/favicon.ico']);
  t.is(result.score, 50);
});
