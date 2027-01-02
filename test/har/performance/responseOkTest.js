import test from 'ava';
import har from '../../help/har.js';
import responseOk from '../../../lib/har/performance/responseOk.js';

test('Avoid 40X and 50X / We should be able to know if we have an error in one request', async (t) => {
  const result = await har.firstAdviceForTestFile('responseOk.har');
  t.is(result.performance.adviceList.responseOk.score, 90);
  t.is(result.performance.adviceList.responseOk.offending.length, 1);
});

test('Avoid 40X and 50X / We should be able to know if there are no errors', async (t) => {
  const result = await har.firstAdviceForTestFile('responseOk2.har');
  t.is(result.performance.adviceList.responseOk.score, 100);
  t.is(result.performance.adviceList.responseOk.offending.length, 0);
});

test('Avoid 40X and 50X / The advice names the URLs for each code', (t) => {
  const result = responseOk.processPage({
    assets: [
      { url: 'https://a.com/missing.css', status: 404 },
      { url: 'https://a.com/ok.css', status: 200 },
      { url: 'https://a.com/broken.js', status: 500 }
    ]
  });
  t.is(
    result.advice,
    'The page has 2 error responses: 1 with code 404 (https://a.com/missing.css), 1 with code 500 (https://a.com/broken.js).'
  );
});

test('Avoid 40X and 50X / The advice names the code once when all errors have the same code', (t) => {
  const result = responseOk.processPage({
    assets: [
      { url: 'https://a.com/photo.jpg', status: 404 },
      { url: 'https://a.com/font.woff2', status: 404 }
    ]
  });
  t.is(
    result.advice,
    'The page has 2 error responses with code 404: https://a.com/photo.jpg, https://a.com/font.woff2.'
  );
});
