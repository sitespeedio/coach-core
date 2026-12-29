import test from 'ava';
import har from '../../help/har.js';
import unnecessaryHeaders from '../../../lib/har/bestpractice/unnecessaryHeaders.js';

test('Investigate response headers for headers we do not need / We should find headers that we do not need', async (t) => {
  const result = await har.firstAdviceForTestFile('unnecessaryHeaders.har');
  t.is(
    result.bestpractice.adviceList.unnecessaryHeaders.offending.length,
    10,
    result.bestpractice.adviceList.unnecessaryHeaders.advice
  );
  t.is(
    result.bestpractice.adviceList.unnecessaryHeaders.score,
    80,
    result.bestpractice.adviceList.unnecessaryHeaders.advice
  );
});

test('Investigate response headers for headers we do not need / X-Frame-Options on HTML and a third party server header are fine', (t) => {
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
    'https://www.example.com/',
    'https://www.example.com/a.js'
  ]);
  t.is(
    result.advice,
    '1 response is not HTML but sets an x-frame-options header (it only protects HTML pages). 1 response sets a server header. '
  );
});
