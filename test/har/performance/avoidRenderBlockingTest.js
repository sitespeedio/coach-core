import test from 'ava';
import har from '../../help/har.js';
import avoidRenderBlocking from '../../../lib/har/performance/avoidRenderBlocking.js';

test('Avoid render blocking (HAR) / produces no score when the browser is not Chrome/Edge', async (t) => {
  // The HAR-level rule only reports for Chrome/Edge runs because it
  // relies on the Chrome devtools renderBlocking metadata. Without a
  // browser option set, the rule short-circuits and the runner ends up
  // emitting only the advice metadata — no `score`, no `offending`.
  const result = await har.firstAdviceForTestFile('manyHeaders.har');
  const advice = result.performance.adviceList.avoidRenderBlocking;
  t.is(advice.score, undefined);
  t.is(advice.offending, undefined);
});

test('Avoid render blocking (HAR) / scores 100 on a Chrome HAR with no renderBlocking metadata', async (t) => {
  // Pass browser=chrome to opt into the rule. Without renderBlocking
  // metadata on the assets, the rule has nothing to flag and reports
  // a clean run.
  const result = await har.firstAdviceForTestFile('manyHeaders.har', {
    browser: 'chrome'
  });
  const advice = result.performance.adviceList.avoidRenderBlocking;
  t.is(advice.score, 100);
  t.is(advice.offending.length, 0);
});

test('Avoid render blocking (HAR) / a style sheet in head that the Link header preloads blocks the render', (t) => {
  const css = (name) => ({
    url: 'https://static.example.com/' + name,
    type: 'css',
    renderBlocking: 'non_blocking',
    headers: { response: {} }
  });
  const page = {
    finalUrl: 'https://www.example.com/',
    renderBlocking: { blocking: 0, potentiallyBlocking: 0 },
    assets: [
      {
        url: 'https://www.example.com/',
        type: 'html',
        headers: {
          response: {
            link: [
              '<https://static.example.com/main.css>; rel=preload; as="style", <https://static.example.com/font.woff2>; rel=preload; as="font"'
            ]
          }
        }
      },
      css('main.css'),
      // Preloaded in the HTML and made a style sheet by a script later
      css('async.css')
    ]
  };
  const domAdvice = {
    advice: {
      info: {
        head: {
          css: [
            'https://static.example.com/main.css',
            'https://static.example.com/async.css'
          ]
        }
      }
    }
  };
  const result = avoidRenderBlocking.processPage(page, domAdvice, {
    browser: 'chrome'
  });
  t.deepEqual(result.offending, ['https://static.example.com/main.css']);
  t.regex(result.advice, /1 CSS request blocks the first render/);
});
