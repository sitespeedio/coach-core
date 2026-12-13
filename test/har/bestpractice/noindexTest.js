import test from 'ava';
import har from '../../help/har.js';
import * as api from '../../../lib/index.js';

// A copy of the fixture where the main document has this X-Robots-Tag
async function harWithRobotsHeader(value) {
  const base = await har.harFromTestFile('manyHeaders.har');
  const clone = JSON.parse(JSON.stringify(base));
  clone.log.entries[0].response.headers.push({ name: 'X-Robots-Tag', value });
  return clone;
}

test('Noindex / accepts a page without noindex', async (t) => {
  const result = await har.firstAdviceForTestFile('manyHeaders.har');
  const advice = result.bestpractice.adviceList.noindex;
  t.is(advice.score, 100);
  t.is(advice.offending.length, 0);
});

test('Noindex / flags an X-Robots-Tag header with noindex', async (t) => {
  const result = await har.firstAdviceForHar(
    await harWithRobotsHeader('noindex, nofollow')
  );
  const advice = result.bestpractice.adviceList.noindex;
  t.is(advice.score, 0);
  t.deepEqual(advice.offending, ['X-Robots-Tag: noindex, nofollow']);
});

test('Noindex / accepts an X-Robots-Tag header without noindex', async (t) => {
  const result = await har.firstAdviceForHar(
    await harWithRobotsHeader('noarchive')
  );
  t.is(result.bestpractice.adviceList.noindex.score, 100);
});

test('Noindex / keeps a noindex meta tag that the DOM rule found', async (t) => {
  const meta = '<meta name="robots" content="noindex">';
  const domAdvice = {
    advice: {
      bestpractice: {
        adviceList: { noindex: { score: 0, offending: [meta] } }
      }
    }
  };
  const harAdvice = await api.getHarAdvice();
  const harJson = await har.harFromTestFile('manyHeaders.har');
  const result = await api.analyseHar(harJson, harAdvice, domAdvice);
  const advice = result[0].advice.bestpractice.adviceList.noindex;
  t.is(advice.score, 0);
  t.deepEqual(advice.offending, [meta]);
});
