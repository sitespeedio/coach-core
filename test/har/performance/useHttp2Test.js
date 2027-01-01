import test from 'ava';
import useHttp2 from '../../../lib/har/performance/useHttp2.js';

function page(assets, firstPartyRegEx) {
  return {
    finalUrl: 'https://www.example.com/',
    firstPartyRegEx,
    assets: assets.map(([url, httpVersion]) => ({ url, httpVersion }))
  };
}

test('Use HTTP/2 / HTTP/2 and HTTP/3 are OK', (t) => {
  const result = useHttp2.processPage(
    page([
      ['https://www.example.com/', 'HTTP/2.0'],
      ['https://www.example.com/app.js', 'HTTP/3']
    ])
  );
  t.is(result.score, 100);
  t.is(result.advice, '');
});

test('Use HTTP/2 / HTTP/1.1 on your own domains is flagged per host', (t) => {
  const result = useHttp2.processPage(
    page(
      [
        ['https://www.example.com/', 'HTTP/1.1'],
        ['https://www.example.com/app.js', 'HTTP/1.1'],
        ['https://static.example.com/logo.png', 'HTTP/1.1'],
        ['https://cdn.thirdparty.net/lib.js', 'HTTP/1.1']
      ],
      String.raw`(^|\.)example\.com$`
    )
  );
  t.is(result.score, 20);
  t.is(result.offending.length, 3);
  t.is(
    result.advice,
    '3 requests to your own domains use HTTP/1.1: www.example.com (2 requests), static.example.com (1 request). Turn on HTTP/2 or HTTP/3 on those servers, so the requests do not wait in line.'
  );
});

test('Use HTTP/2 / HTTP and unknown versions are not counted', (t) => {
  const result = useHttp2.processPage(
    page([
      ['http://www.example.com/old.js', 'HTTP/1.1'],
      ['https://www.example.com/cached.js', '?']
    ])
  );
  t.is(result.score, 100);
});
