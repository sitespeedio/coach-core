import test from 'ava';
import har from '../../help/har.js';
import cacheHeaders from '../../../lib/har/performance/cacheHeaders.js';

test('Use cache headers / We should be able to know if we have failing cache headers', async (t) => {
  const result = await har.firstAdviceForTestFile('cacheHeaders.har');
  t.is(result.performance.adviceList.cacheHeaders.score, 60);
  // The ad and analytics responses with no-store and the third party
  // responses do not count
  t.is(result.performance.adviceList.cacheHeaders.offending.length, 4);
});

test('Use cache headers / We should be able to know if we the cache headers are OK', async (t) => {
  const result = await har.firstAdviceForTestFile('cacheHeaders2.har');
  t.is(result.performance.adviceList.cacheHeaders.score, 100);
  t.is(result.performance.adviceList.cacheHeaders.offending.length, 0);
});

test('Use cache headers / Redirects are skipped and the size is never NaN', (t) => {
  const asset = (url, status, transferSize) => ({
    url,
    status,
    transferSize,
    expires: 0,
    method: 'GET'
  });
  const result = cacheHeaders.processPage({
    finalUrl: 'https://www.example.com/',
    assets: [
      asset('http://example.com/', 307, -108),
      asset('https://example.com/', 301, -1),
      asset('https://www.example.com/', 200, 5000),
      asset('https://www.example.com/a.js', 200, 2000)
    ]
  });
  t.deepEqual(result.offending, ['https://www.example.com/a.js']);
  t.regex(result.advice, /It will save 2 kB the next access/);
});

test('Use cache headers / An error response and no-store are skipped', (t) => {
  const asset = (url, status, cacheControl) => ({
    url,
    status,
    transferSize: 1000,
    expires: 0,
    method: 'GET',
    headers: { response: cacheControl ? { 'cache-control': [cacheControl] } : {} }
  });
  const result = cacheHeaders.processPage({
    finalUrl: 'https://www.example.com/',
    assets: [
      asset('https://www.example.com/favicon.ico', 404),
      asset('https://www.example.com/tag.js', 200, 'no-cache, no-store'),
      asset('https://www.example.com/cart.json', 200)
    ]
  });
  t.deepEqual(result.offending, ['https://www.example.com/cart.json']);
});

test('Use cache headers / A response with an ETag costs a request, not the bytes', (t) => {
  const result = cacheHeaders.processPage({
    finalUrl: 'https://www.example.com/',
    assets: [
      {
        url: 'https://www.example.com/a.css',
        status: 200,
        transferSize: 9000,
        expires: 0,
        method: 'GET',
        headers: { response: { etag: ['"abc"'] } }
      }
    ]
  });
  t.deepEqual(result.offending, ['https://www.example.com/a.css']);
  t.notRegex(result.advice, /It will save/);
});

test('Use cache headers / A prefetch for another page does not count', (t) => {
  const asset = (url, request) => ({
    url,
    method: 'GET',
    status: 200,
    expires: 0,
    transferSize: 1000,
    headers: { request, response: {} }
  });
  const result = cacheHeaders.processPage({
    url: 'https://www.example.com/',
    finalUrl: 'https://www.example.com/',
    assets: [
      asset('https://www.example.com/about?_rsc=1', {
        'next-router-prefetch': ['1']
      }),
      asset('https://www.example.com/next.html', {
        'sec-purpose': ['prefetch']
      }),
      asset('https://www.example.com/data.json', {})
    ]
  });
  t.deepEqual(result.offending, ['https://www.example.com/data.json']);
});
