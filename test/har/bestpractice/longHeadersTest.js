import test from 'ava';
import har from '../../help/har.js';
import longHeaders from '../../../lib/har/bestpractice/longHeaders.js';

test('Investigate long response headers / We should be able to know if headers are too long', async (t) => {
  const result = await har.firstAdviceForTestFile('longHeaders.har');
  t.is(result.bestpractice.adviceList.longHeaders.offending.length, 1);
  t.is(result.bestpractice.adviceList.longHeaders.score, 99);
});

test('Investigate long response headers / A policy or a Link header is long by design', (t) => {
  const long = 'x'.repeat(700);
  const result = longHeaders.processPage({
    assets: [
      {
        url: 'https://www.example.com/',
        headers: {
          response: {
            'content-security-policy': [long],
            link: [long],
            location: [long]
          }
        }
      }
    ]
  });
  t.deepEqual(result.offending, [
    'location (700 characters): https://www.example.com/'
  ]);
});
