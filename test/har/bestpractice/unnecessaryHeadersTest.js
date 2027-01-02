import test from 'ava';
import har from '../../help/har.js';
import unnecessaryHeaders from '../../../lib/har/bestpractice/unnecessaryHeaders.js';

test('Investigate response headers for headers we do not need / We should find headers that we do not need', async (t) => {
  const result = await har.firstAdviceForTestFile('unnecessaryHeaders.har');
  // Only first party responses count, once for each header that they set
  t.is(
    result.bestpractice.adviceList.unnecessaryHeaders.offending.length,
    10,
    result.bestpractice.adviceList.unnecessaryHeaders.advice
  );
  t.is(
    result.bestpractice.adviceList.unnecessaryHeaders.score,
    60,
    result.bestpractice.adviceList.unnecessaryHeaders.advice
  );
});

test('Investigate response headers for headers we do not need / X-Frame-Options on HTML and the server header are fine', (t) => {
  const asset = (url, type, response) => ({
    url,
    type,
    headers: { response }
  });
  const result = unnecessaryHeaders.processPage({
    firstPartyRegEx: '(^|[.-])example([.-]|$)',
    assets: [
      asset('https://www.example.com/', 'html', {
        'x-frame-options': ['SAMEORIGIN'],
        server: ['nginx']
      }),
      asset('https://www.example.com/a.js', 'javascript', {
        'x-frame-options': ['SAMEORIGIN']
      }),
      asset('https://cdn.other.com/b.js', 'javascript', {
        server: ['cloudflare']
      })
    ]
  });
  t.deepEqual(result.offending, [
    'X-Frame-Options: https://www.example.com/a.js'
  ]);
  t.is(
    result.advice,
    '1 response is not HTML but sets X-Frame-Options. It only protects HTML pages, so send it only with HTML.'
  );
});

test('Investigate response headers for headers we do not need / Each kind of header costs the same, however many responses have it', (t) => {
  const page = (count) => ({
    assets: Array.from({ length: count }, (_, i) => ({
      url: `https://www.example.com/${i}.js`,
      type: 'javascript',
      headers: { response: { 'x-frame-options': ['DENY'] } }
    }))
  });
  t.is(unnecessaryHeaders.processPage(page(1)).score, 90);
  t.is(unnecessaryHeaders.processPage(page(100)).score, 90);
});
