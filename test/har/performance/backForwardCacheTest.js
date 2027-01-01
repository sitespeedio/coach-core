import test from 'ava';
import har from '../../help/har.js';

// A copy of the fixture where the main document has this Cache-Control
async function harWithCacheControl(value) {
  const base = await har.harFromTestFile('manyHeaders.har');
  const clone = JSON.parse(JSON.stringify(base));
  const headers = clone.log.entries[0].response.headers.filter(
    (header) => header.name.toLowerCase() !== 'cache-control'
  );
  headers.push({ name: 'cache-control', value });
  clone.log.entries[0].response.headers = headers;
  return clone;
}

test('Back/forward cache / accepts a document without no-store', async (t) => {
  const result = await har.firstAdviceForHar(
    await harWithCacheControl('private, max-age=0, must-revalidate')
  );
  const advice = result.performance.adviceList.backForwardCache;
  t.is(advice.score, 100);
  t.is(advice.offending.length, 0);
});

test('Back/forward cache / flags a document with no-store', async (t) => {
  const result = await har.firstAdviceForHar(
    await harWithCacheControl('no-cache, no-store, must-revalidate')
  );
  const advice = result.performance.adviceList.backForwardCache;
  t.is(advice.score, 0);
  t.is(advice.offending.length, 1);
});
