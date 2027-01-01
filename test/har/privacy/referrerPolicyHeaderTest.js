import test from 'ava';
import har from '../../help/har.js';
import referrerPolicyHeader from '../../../lib/har/privacy/referrerPolicyHeader.js';
import referrerPolicy from '../../../lib/har/privacy/referrerPolicy.js';

test('Search for referrer policy header / We should be able to find if we do not have a referrer policy header', async (t) => {
  const result = await har.firstAdviceForTestFile('manyHeaders.har');
  t.is(result.privacy.adviceList.referrerPolicyHeader.offending.length, 1);
  t.is(result.privacy.adviceList.referrerPolicyHeader.score, 0);
});

test('Search for referrer policy header / We should be able to find a referrer policy header', async (t) => {
  const result = await har.firstAdviceForTestFile('referrerPolicy.har');
  t.is(result.privacy.adviceList.referrerPolicyHeader.offending.length, 0);
  t.is(result.privacy.adviceList.referrerPolicyHeader.score, 100);
});

test('Search for referrer policy header / A policy that sends the full URL is flagged', (t) => {
  const page = (value) => ({
    finalUrl: 'https://www.example.com/',
    assets: [
      {
        url: 'https://www.example.com/',
        headers: { response: { 'referrer-policy': [value] } }
      }
    ]
  });
  const weak = referrerPolicyHeader.processPage(page('unsafe-url'));
  t.is(weak.score, 0);
  t.is(weak.offending.length, 1);
  t.true(weak.advice.startsWith('The Referrer-Policy header is unsafe-url'));
  // The browser uses the last policy in the list
  t.is(
    referrerPolicyHeader.processPage(
      page('no-referrer-when-downgrade, strict-origin-when-cross-origin')
    ).score,
    100
  );
  t.is(
    referrerPolicyHeader.processPage(page('no-referrer, unsafe-url')).score,
    0
  );
});

test('Search for referrer policy header / A weak meta tag from the DOM rule is kept', (t) => {
  const dom = {
    score: 0,
    offending: ['<meta name="referrer" content="unsafe-url">'],
    advice: 'The meta tag sets the referrer policy unsafe-url'
  };
  const result = referrerPolicy.processPage(
    {},
    { advice: { privacy: { adviceList: { referrerPolicy: dom } } } }
  );
  t.is(result.score, 0);
  t.is(result.offending.length, 1);
  t.is(referrerPolicy.processPage({}, {}).score, 100);
});
