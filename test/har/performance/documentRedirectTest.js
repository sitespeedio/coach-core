import test from 'ava';
import har from '../../help/har.js';
import documentRedirect from '../../../lib/har/performance/documentRedirect.js';

test("Never do redirects on the main document / We should be able to find out if page don't do a redirect", async (t) => {
  const result = await har.firstAdviceForTestFile('documentRedirect.har');
  t.is(result.performance.adviceList.documentRedirect.score, 100);
});

test('Never do redirects on the main document / We should be able to find redirects on a the main document', async (t) => {
  const result = await har.firstAdviceForTestFile('documentRedirect2.har');
  // The HAR redirects from aftonbladet.se to www.aftonbladet.se
  t.is(result.performance.adviceList.documentRedirect.score, 70);
});

test('Never do redirects on the main document / A redirect that only adds www comes from the tested URL', (t) => {
  const result = documentRedirect.processPage({
    url: 'https://example.com/shop',
    finalUrl: 'https://www.example.com/shop/',
    documentRedirects: 1,
    redirectChain: ['https://example.com/shop']
  });
  t.is(result.score, 70);
  t.regex(result.advice, /links go directly to https:\/\/www\.example\.com\/shop\//);
});

test('Never do redirects on the main document / A redirect to another page gives score 0', (t) => {
  const result = documentRedirect.processPage({
    url: 'https://www.example.com/',
    finalUrl: 'https://www.example.com/start',
    documentRedirects: 1,
    redirectChain: ['https://www.example.com/']
  });
  t.is(result.score, 0);
});
