import test from 'ava';
import har from '../../help/har.js';

test('Use cache headers / We should be able to know if cache times are too short', async (t) => {
  const result = await har.firstAdviceForTestFile('cacheHeaders.har');
  t.is(result.performance.adviceList.cacheHeadersLong.score, 84);
  // 16 first party assets have a cache time shorter than 30 days. A third
  // party is not counted.
  t.is(result.performance.adviceList.cacheHeadersLong.offending.length, 16);
});

test('Use cache headers / We should be able to know if cache times are OK', async (t) => {
  const result = await har.firstAdviceForTestFile('cacheHeaders2.har');
  t.is(result.performance.adviceList.cacheHeadersLong.score, 100);
  t.is(result.performance.adviceList.cacheHeadersLong.offending.length, 0);
});
