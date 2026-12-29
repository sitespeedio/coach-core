import test from 'ava';
import har from '../../help/har.js';
import thirdParty from '../../../lib/har/bestpractice/thirdParty.js';

test('Avoid too many third party requests / scores 0 when third-party traffic dominates the page', async (t) => {
  // www.nytimes.com.har has more requests and bytes from third-party
  // domains than first-party. The rule deducts 50 for the request
  // imbalance and 50 again for the byte imbalance — clamped to 0.
  const result = await har.firstAdviceForTestFile('www.nytimes.com.har', {
    firstParty: 'nytimes\\.com'
  });
  const advice = result.bestpractice.adviceList.thirdParty;
  t.is(advice.score, 0);
  t.regex(advice.advice, /third party/i);
});

test('Avoid too many third party requests / does not flag a page where first-party traffic dominates', async (t) => {
  // referrerPolicy.har is a small sitespeed.io document where the
  // document itself is the bulk of traffic — the rule should not deduct.
  const result = await har.firstAdviceForTestFile('referrerPolicy.har');
  const advice = result.bestpractice.adviceList.thirdParty;
  t.is(advice.score, 100);
});

test('Avoid too many third party requests / does not say more bytes when the sizes look the same', (t) => {
  const result = thirdParty.processPage({
    firstPartyRegEx: 'example',
    firstParty: { requests: 10, transferSize: 2_200_000 },
    thirdParty: { requests: 1, transferSize: 2_210_000 }
  });
  t.is(result.score, 100);
  t.is(result.advice, '');
});

test('Avoid too many third party requests / a share of third party requests alone is fine', (t) => {
  const result = thirdParty.processPage({
    firstPartyRegEx: 'example',
    firstParty: { requests: 85, transferSize: 3_000_000 },
    thirdParty: { requests: 15, transferSize: 500_000 }
  });
  t.is(result.score, 100);
  t.is(result.advice, '');
});
