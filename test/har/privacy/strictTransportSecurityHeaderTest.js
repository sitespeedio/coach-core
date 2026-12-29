import test from 'ava';
import har from '../../help/har.js';
import strictTransportSecurityHeader from '../../../lib/har/privacy/strictTransportSecurityHeader.js';

test('Search for strict transport security header / We should be able to find strict transport security header', async (t) => {
  const result = await har.firstAdviceForTestFile(
    'strictTransportSecurityHeader.har'
  );
  t.is(
    result.privacy.adviceList.strictTransportSecurityHeader.offending.length,
    0
  );
  t.is(result.privacy.adviceList.strictTransportSecurityHeader.score, 70);
});

test('Search for strict transport security header / The directives are case-insensitive and in any order', (t) => {
  const check = (value) =>
    strictTransportSecurityHeader.processPage({
      finalUrl: 'https://www.example.com/',
      assets: [
        {
          url: 'https://www.example.com/',
          headers: { response: { 'strict-transport-security': [value] } }
        }
      ]
    });
  t.is(check('includeSubdomains; Max-Age=31536000').score, 100);
  t.is(check('max-age="31536000"; includesubdomains').score, 100);
  const short = check('max-age=300;includeSubdomains');
  t.is(short.score, 80);
  t.notRegex(short.advice, /no includeSubDomains/);
});
