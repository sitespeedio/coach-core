import test from 'ava';
import { createTestRunner } from '../../help/browsertimeRunner.js';

const BROWSERS = ['chrome', 'firefox'];
const runners = new Map();

test.before(async () => {
  for (const browser of BROWSERS) {
    const runner = await createTestRunner(browser, 'performance');
    await runner.start();
    runners.set(browser, runner);
  }
});

test.after.always(async () => {
  for (const runner of runners.values()) {
    try {
      await runner.stop();
    } catch {
      // ignore
    }
  }
});

for (const browser of BROWSERS) {
  test.serial(
    `Performance advice HTTP/1 / browser: ${browser} / We should find out if an image is scaled`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners.get(browser).run('avoidScalingImages.js');
      // Only the PNG: the two scaled SVG images do not count
      t.is(result.offending.length, 1);
    }
  );

  test.serial(
    `Performance advice HTTP/1 / browser: ${browser} / We should find out if we load a print CSS`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners.get(browser).run('cssPrint.js');
      t.is(result.offending.length, 1);
    }
  );

  test.serial(
    `Performance advice HTTP/1 / browser: ${browser} / We should find out if can have SPOF`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners.get(browser).run('spof.js');
      // The module script is deferred, so it is not a SPOF
      t.is(result.offending.length, 2);
      t.false(result.offending.some((url) => url.endsWith('app.mjs')));
      // A browser with module support does not load a nomodule script
      t.false(result.offending.some((url) => url.endsWith('legacy.js')));
      // The style sheet that a script loads without blocking is not a SPOF
      t.false(result.offending.some((url) => url.endsWith('extras.css')));
    }
  );

  test.serial(
    `Performance advice HTTP/1 / browser: ${browser} / Multiple jQuery versions that exist on the same page should be reported`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners.get(browser).run('jquery.js');
      t.is(result.offending.length, 2);
    }
  );

  test.serial(
    `Performance advice HTTP/1 / browser: ${browser} / A global jQuery function without fn should not give an error`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners
        .get(browser)
        .run('jquery.js', 'jqueryWithoutFn.html');
      t.is(result.score, 100);
      t.is(result.offending.length, 0);
    }
  );

  test.serial(
    `Performance advice HTTP/1 / browser: ${browser} / The long task score follows the blocking time`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners.get(browser).run('longTasks.js');
      // About 250 ms blocking time is between good (200 ms) and poor (600 ms)
      t.true(result.score > 70 && result.score < 90, String(result.score));
    }
  );

  test.serial(
    `Performance advice HTTP/1 / browser: ${browser} / A large and deep DOM should give a low score`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners.get(browser).run('domSize.js');
      t.is(result.score, 50);
      t.true(result.advice.includes('1506 DOM elements'));
      t.true(result.advice.includes('42 levels down'));
    }
  );

  test.serial(
    `Performance advice HTTP/1 / browser: ${browser} / A file from a subdomain of the site is not a SPOF`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners
        .get(browser)
        .run('spof.js', 'spofSubdomain.html');
      t.deepEqual(result.offending, ['http://www.google.com/css/main.css']);
    }
  );

  test.serial(
    `Performance advice HTTP/1 / browser: ${browser} / A DOM with 1030 elements should not give advice`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners
        .get(browser)
        .run('domSize.js', 'domSizeMedium.html');
      t.is(result.score, 100);
      t.is(result.advice, '');
    }
  );

  test.serial(
    `Performance advice HTTP/1 / browser: ${browser} / A small DOM should not give advice`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners
        .get(browser)
        .run('domSize.js', 'spof.html');
      t.is(result.score, 100);
      t.is(result.advice, '');
    }
  );

  test.serial(
    `Performance advice HTTP/1 / browser: ${browser} / An inline image below the fold does not need loading="lazy"`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners
        .get(browser)
        .run('lazyLoadingImages.js', 'lazyLoadingImages.html');
      t.is(result.offending.length, 1);
      t.true(result.offending[0].endsWith('img/pirate.png'));
    }
  );
}
