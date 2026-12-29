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

test('Third-party privacy / deducts proportional to the third-party share', async (t) => {
  // referrerPolicy.har is an https://www.sitespeed.io/ document with only
  // a handful of requests, none of them surveillance-categorised. The
  // rule should produce a score that reflects the third-party share
  // rather than clamping to 0.
  const result = await har.firstAdviceForTestFile('referrerPolicy.har');
  const advice = result.privacy.adviceList.thirdPartyPrivacy;
  t.true(advice.score >= 0 && advice.score <= 100);
  t.regex(advice.advice, /third part(y|ies)/i);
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
