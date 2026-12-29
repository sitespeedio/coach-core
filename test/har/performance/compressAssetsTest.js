import test from 'ava';
import har from '../../help/har.js';
import compressAssets from '../../../lib/har/performance/compressAssets.js';

test('Always compress text content / We should be able to know that all content is compressed', async (t) => {
  const result = await har.firstAdviceForTestFile('compressAssets.har');
  t.is(result.performance.adviceList.compressAssets.offending.length, 0);
  t.is(result.performance.adviceList.compressAssets.score, 100);
});

test('Always compress text content / We should be able to find content that is not compressed', async (t) => {
  const result = await har.firstAdviceForTestFile('compressAssets2.har');
  t.true(result.performance.adviceList.compressAssets.score < 100);
});

test('Always compress text content / A third party response does not count', (t) => {
  const asset = (url) => ({
    url,
    type: 'javascript',
    contentSize: 10_000,
    headers: { response: {} }
  });
  const result = compressAssets.processPage({
    url: 'https://www.example.com/',
    firstPartyRegEx: '(^|[.-])example([.-]|$)',
    assets: [
      asset('https://static.example.com/a.js'),
      asset('https://ads.other.com/b.js')
    ]
  });
  t.is(result.score, 90);
  t.deepEqual(
    result.offending.map((o) => o.url),
    ['https://static.example.com/a.js']
  );
});
