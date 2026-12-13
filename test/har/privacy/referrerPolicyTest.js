import test from 'ava';
import har from '../../help/har.js';
import * as api from '../../../lib/index.js';

// The result of the DOM rule for a page with or without the meta tag
function domAdvice(score) {
  return {
    advice: {
      privacy: {
        adviceList: {
          referrerPolicy: {
            id: 'referrerPolicy',
            score,
            weight: 3,
            advice: score === 0 ? 'No <meta name="referrer"> tag' : '',
            offending: []
          }
        }
      }
    }
  };
}

async function merged(fileName, domScore) {
  const harAdvice = await api.getHarAdvice();
  const harJson = await har.harFromTestFile(fileName);
  const dom = domAdvice(domScore);
  const result = await api.analyseHar(harJson, harAdvice, dom);
  return api.merge(dom, result).advice.privacy.adviceList.referrerPolicy;
}

test('Referrer policy / a page with the header gets full score without a meta tag', async (t) => {
  const advice = await merged('referrerPolicy.har', 0);
  t.is(advice.score, 100);
  t.is(advice.advice, '');
});

test('Referrer policy / a page without the header keeps the result of the meta tag check', async (t) => {
  t.is((await merged('manyHeaders.har', 0)).score, 0);
  t.is((await merged('manyHeaders.har', 100)).score, 100);
});
