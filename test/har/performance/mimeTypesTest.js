import test from 'ava';
import har from '../../help/har.js';
import mimeTypes from '../../../lib/har/performance/mimeTypes.js';

const harfileCorrect = 'mimeTypesCorrect.har';
const harfileIncorrect = 'mimeTypesIncorrect.har';

// In the harfileIncorrect file, the mimeType for the following resources were
// changed to 'blah': https://run.sitespeed.io/img/logos/logoBig2.svg

test('Avoid incorrectly configured mime types / We should be able to know incorrect mime types', async (t) => {
  const result = await har.firstAdviceForTestFile(harfileIncorrect);
  t.is(result.performance.adviceList.mimeTypes.score, 99);
});

test('Avoid incorrectly configured mime types / We should be able to know correct mime types', async (t) => {
  const result = await har.firstAdviceForTestFile(harfileCorrect);
  t.is(result.performance.adviceList.mimeTypes.score, 100);
  t.is(result.performance.adviceList.mimeTypes.offending.length, 0);
});

test('Avoid incorrectly configured mime types / Subtitles with text/vtt are correct', (t) => {
  const result = mimeTypes.processPage({
    assets: [
      {
        url: 'https://www.example.com/subtitles.vtt',
        type: 'other',
        status: 200,
        resourceType: 'texttrack',
        headers: { response: { 'content-type': ['text/vtt; charset=utf-8'] } }
      }
    ]
  });
  t.is(result.score, 100);
});

test('Avoid incorrectly configured mime types / The response to a beacon does not count', (t) => {
  const result = mimeTypes.processPage({
    assets: [
      {
        url: 'https://collect.example.org/events',
        type: 'other',
        status: 200,
        resourceType: 'ping',
        headers: {
          response: { 'content-type': ['application/octet-stream'] }
        }
      }
    ]
  });
  t.is(result.score, 100);
});

test('Avoid incorrectly configured mime types / A third party response does not count', (t) => {
  const asset = (url) => ({
    url,
    type: 'other',
    status: 200,
    resourceType: 'script',
    headers: { response: { 'content-type': ['application/octet-stream'] } }
  });
  const result = mimeTypes.processPage({
    firstPartyRegEx: '(^|[.-])example(-[^.]*)?(\\.(co|com|org|net|ac|gov))?\\.[^.]+$',
    assets: [
      asset('https://static.example.com/app.js'),
      asset('https://cdn.adnetwork.com/creative.js')
    ]
  });
  t.deepEqual(result.offending, ['https://static.example.com/app.js']);
});

test('Avoid incorrectly configured mime types / The advice names the content types', (t) => {
  const asset = (url, type) => ({
    url,
    type: 'other',
    status: 200,
    resourceType: 'script',
    headers: { response: type ? { 'content-type': [type] } : {} }
  });
  const result = mimeTypes.processPage({
    assets: [
      asset('https://a.com/app.js', 'text/plain'),
      asset('https://a.com/b.js', 'text/plain'),
      asset('https://a.com/c.js')
    ]
  });
  t.is(
    result.advice,
    'The page has 3 responses with a wrong or unknown content type: text/plain (2), no content type (1).'
  );
});
