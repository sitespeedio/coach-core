import test from 'ava';
import har from '../../help/har.js';
import assetsRedirects from '../../../lib/har/performance/assetsRedirects.js';

test('Avoid redirects for the assets / We should be able to find redirects on assets', async (t) => {
  const result = await har.firstAdviceForTestFile('assetsRedirects.har');
  t.is(result.performance.adviceList.assetsRedirects.offending.length, 26);
  t.true(result.performance.adviceList.assetsRedirects.score < 100);
});

test('Avoid redirects for the assets / We should be able to find if there are no redirects at all', async (t) => {
  const result = await har.firstAdviceForTestFile('assetsRedirects2.har');
  t.is(result.performance.adviceList.assetsRedirects.offending.length, 0);
  t.is(result.performance.adviceList.assetsRedirects.score, 100);
});

test('Avoid redirects for the assets / A redirect on a subdomain of the site is first party', (t) => {
  const result = assetsRedirects.processPage({
    url: 'https://www.example.com/',
    baseDomain: 'www.example.com',
    firstPartyRegEx: '(^|[.-])example([.-]|$)',
    assets: [
      { url: 'https://cdn.example.com/a.js', status: 302 },
      { url: 'https://other.com/b.js', status: 302 }
    ]
  });
  t.regex(result.advice, /1 redirect is from the base domain/);
  t.regex(result.advice, /1 redirect is from another domain/);
});
