import test from 'ava';
import har from '../../help/har.js';
import * as api from '../../../lib/index.js';

// Run the HAR rules with a DOM result that has this policy in a meta tag
async function adviceWithMetaPolicy(fileName, metaPolicy) {
  const harAdvice = await api.getHarAdvice();
  const harJson = await har.harFromTestFile(fileName);
  const domAdvice = {
    advice: { info: { contentSecurityPolicyMeta: metaPolicy } }
  };
  const result = await api.analyseHar(harJson, harAdvice, domAdvice);
  return result[0].advice.privacy.adviceList.contentSecurityPolicyHeader;
}

test('Score the Content-Security-Policy header / flags a CSP that allows unsafe-inline', async (t) => {
  // manyHeaders.har has:
  //   default-src 'self'; style-src 'self' 'unsafe-inline'; img-src ...
  // — so the rule should deduct for unsafe-inline but not give a 0,
  // and the offending list should be empty (the header is present).
  const result = await har.firstAdviceForTestFile('manyHeaders.har');
  const advice = result.privacy.adviceList.contentSecurityPolicyHeader;
  t.is(advice.offending.length, 0);
  t.true(
    advice.score < 100 && advice.score > 0,
    `expected unsafe-inline deduction, got score ${advice.score}`
  );
  t.regex(
    advice.advice,
    /unsafe-inline/,
    `expected advice to mention unsafe-inline, got: ${advice.advice}`
  );
});

test('Score the Content-Security-Policy header / scores 0 when no Content-Security-Policy header is present', async (t) => {
  const result = await har.firstAdviceForTestFile('referrerPolicy.har');
  const advice = result.privacy.adviceList.contentSecurityPolicyHeader;
  t.is(advice.score, 0);
  t.is(advice.offending.length, 1);
});

test('Score the Content-Security-Policy header / uses a policy in a meta tag when there is no header', async (t) => {
  const advice = await adviceWithMetaPolicy(
    'referrerPolicy.har',
    "default-src 'self'; object-src 'none'"
  );
  t.is(advice.score, 100);
  t.is(advice.offending.length, 0);
  t.regex(advice.advice, /meta tag/);
});

test('Score the Content-Security-Policy header / scores the header when there is also a meta tag', async (t) => {
  // The header in manyHeaders.har allows unsafe-inline, the meta tag does not
  const advice = await adviceWithMetaPolicy(
    'manyHeaders.har',
    "default-src 'self'; object-src 'none'"
  );
  t.true(advice.score < 100);
  t.regex(advice.advice, /unsafe-inline/);
  t.notRegex(advice.advice, /meta tag/);
});

// A copy of the fixture where the main document has this policy
async function adviceForPolicy(policy) {
  const base = await har.harFromTestFile('manyHeaders.har');
  const clone = JSON.parse(JSON.stringify(base));
  const headers = clone.log.entries[0].response.headers.filter(
    (header) => header.name.toLowerCase() !== 'content-security-policy'
  );
  headers.push({ name: 'content-security-policy', value: policy });
  clone.log.entries[0].response.headers = headers;
  const result = await har.firstAdviceForHar(clone);
  return result.privacy.adviceList.contentSecurityPolicyHeader;
}

test('Score the Content-Security-Policy header / inline styles cost less than inline scripts', async (t) => {
  const styles = await adviceForPolicy(
    "default-src 'self'; object-src 'none'; style-src 'self' 'unsafe-inline'"
  );
  t.is(styles.score, 90);
  t.regex(styles.advice, /for styles/);
  t.notRegex(styles.advice, /inline scripts/);

  const scripts = await adviceForPolicy(
    "default-src 'self'; object-src 'none'; script-src 'self' 'unsafe-inline'"
  );
  t.is(scripts.score, 60);
  t.regex(scripts.advice, /for scripts/);
});

test('Score the Content-Security-Policy header / unsafe-inline in default-src counts for scripts and styles', async (t) => {
  const advice = await adviceForPolicy(
    "default-src 'self' 'unsafe-inline'; object-src 'none'"
  );
  t.is(advice.score, 50);
});

test('Score the Content-Security-Policy header / a strict script policy is not flagged for inline scripts', async (t) => {
  const advice = await adviceForPolicy(
    "default-src 'self'; object-src 'none'; script-src 'nonce-abc123' 'strict-dynamic' 'unsafe-inline'"
  );
  t.is(advice.score, 100);
});

