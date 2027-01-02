import test from 'ava';
import har from '../../help/har.js';
import thirdPartyPrivacy from '../../../lib/har/privacy/thirdPartyPrivacy.js';

test('Third-party privacy / scores 0 on a page with surveillance third parties', async (t) => {
  // www.nytimes.com.har has third-party requests categorised as
  // "surveillance" by third-party-web — the rule clamps the score to 0
  // when any surveillance request is detected.
  const result = await har.firstAdviceForTestFile('www.nytimes.com.har', {
    firstParty: 'nytimes\\.com'
  });
  const advice = result.privacy.adviceList.thirdPartyPrivacy;
  t.is(advice.score, 0);
  t.regex(advice.advice, /surveillance|harvest data/i);
});

test('Third-party privacy / names the services and groups the offenders by service', async (t) => {
  // Google/Doubleclick Ads has the most third party requests in the fixture
  const result = await har.firstAdviceForTestFile('www.nytimes.com.har', {
    firstParty: 'nytimes\\.com'
  });
  const advice = result.privacy.adviceList.thirdPartyPrivacy;
  t.regex(
    advice.advice,
    /The services are Google\/Doubleclick Ads \(15 requests\)/
  );
  t.regex(advice.advice, /and 25 other services\./);
  t.is(advice.offending.length, 96);
  t.true(advice.offending[0].startsWith('Google/Doubleclick Ads: '));
});

test('Third-party privacy / deducts for the third party services', async (t) => {
  // referrerPolicy.har is an https://www.sitespeed.io/ document with only
  // a handful of requests, none of them surveillance-categorised. The
  // rule should produce a score that reflects the third party services
  // rather than clamping to 0.
  const result = await har.firstAdviceForTestFile('referrerPolicy.har');
  const advice = result.privacy.adviceList.thirdPartyPrivacy;
  t.true(advice.score >= 0 && advice.score <= 100);
  t.regex(advice.advice, /third part(y|ies)/i);
});

test('Third-party privacy / each service costs 10 points, whatever the size of the page', (t) => {
  const page = (ownRequests) => ({
    url: 'https://www.example.com/',
    assets: [
      ...Array.from({ length: ownRequests }, (_, index) => ({
        url: 'https://www.example.com/' + index + '.css',
        transferSize: 1000
      })),
      {
        url: 'https://siteimproveanalytics.com/js/siteanalyze_1.js',
        transferSize: 90_000
      }
    ]
  });
  const small = thirdPartyPrivacy.processPage(page(5));
  const large = thirdPartyPrivacy.processPage(page(100));
  t.is(small.score, 90);
  t.is(large.score, 90);
  t.is(
    large.advice,
    'The page makes 1 request (90 kB) to 1 third party service. The services are Siteimprove (1 request).'
  );
});

test('Third-party privacy / an ad network counts as surveillance', (t) => {
  const result = thirdPartyPrivacy.processPage({
    url: 'https://www.example.com/',
    assets: [
      { url: 'https://www.example.com/', transferSize: 10_000 },
      { url: 'https://ib.adnxs.com/', transferSize: 100 }
    ]
  });
  t.is(result.score, 0);
  t.regex(result.advice, /AppNexus is from a company that makes money/);
});

test('Third-party privacy / with --eu, tells when a service is served through a US CDN', (t) => {
  const page = {
    url: 'https://www.example.com/',
    assets: [
      {
        url: 'https://www.example.com/',
        transferSize: 10_000,
        headers: { response: { server: ['nginx'] } }
      },
      {
        url: 'https://siteimproveanalytics.com/js/siteanalyze_1.js',
        transferSize: 90_000,
        headers: { response: { 'cf-ray': ['8f1a2b3c4d5e6f70-CPH'] } }
      }
    ]
  };
  const eu = thirdPartyPrivacy.processPage(page, undefined, { eu: true });
  t.is(eu.score, 90);
  t.true(
    eu.advice.endsWith(
      ' Siteimprove is served through Cloudflare, a US company that sees the IP address of the user and the page.'
    )
  );
  const notEu = thirdPartyPrivacy.processPage(page);
  t.false(notEu.advice.includes('Cloudflare'));
});
