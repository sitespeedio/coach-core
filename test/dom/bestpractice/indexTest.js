import test from 'ava';
import { createTestRunner } from '../../help/browsertimeRunner.js';

const BROWSERS = ['chrome', 'firefox'];
const runners = new Map();

test.before(async () => {
  for (const browser of BROWSERS) {
    const runner = await createTestRunner(browser, 'bestpractice');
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
    `Best practice / browser: ${browser} / We should be able to check the title tag`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners.get(browser).run('pageTitle.js');
      t.is(result.score, 90);
    }
  );

  test.serial(
    `Best practice / browser: ${browser} / We should be able to check if the page is missing a description meta tag`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners
        .get(browser)
        .run('metaDescription.js', 'missingMetaDescription.html');
      t.is(result.score, 0);
    }
  );

  test.serial(
    `Best practice / browser: ${browser} / We should be able to check if the page has a description meta tag`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners.get(browser).run('metaDescription.js');
      t.is(result.score, 100);
    }
  );

  test.serial(
    `Best practice / browser: ${browser} / We should find meta description meta tag in upper case`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners
        .get(browser)
        .run('metaDescription.js', 'upperCaseMetaDescription.html');
      t.is(result.score, 100);
    }
  );

  test.serial(
    `Best practice / browser: ${browser} / We should be able to know if a page is missing the doctype`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners.get(browser).run('doctype.js');
      t.is(result.score, 0);
    }
  );

  test.serial(
    `Best practice / browser: ${browser} / We should be able to know if a page is using a non-HTML5 doctype`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners
        .get(browser)
        .run('doctype.js', 'doctype4.html');
      t.is(result.score, 25);
    }
  );

  test.serial(
    `Best practice / browser: ${browser} / We should be able to know if a page is using the HTML5 doctype`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners
        .get(browser)
        .run('doctype.js', 'doctype5.html');
      t.is(result.score, 100);
    }
  );

  test.serial(
    `Best practice / browser: ${browser} / We should be able to detect the character set of a page`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners.get(browser).run('charset.js');
      t.is(result.score, 100);
    }
  );

  test.serial(
    `Best practice / browser: ${browser} / We should be able to detect if a web page has set a language`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners.get(browser).run('language.js');
      t.is(result.score, 0);
    }
  );

  test.serial(
    `Best practice / browser: ${browser} / We should be able to detect URLs with jsessionid`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners
        .get(browser)
        .run('url.js', 'url.html?jsessionid=ecdeed');
      t.is(result.score, 0);
    }
  );

  test.serial(
    `Best practice / browser: ${browser} / We should find a session id in the path and in the query`,
    async (t) => {
      t.timeout(60_000);
      const inPath = await runners
        .get(browser)
        .run('url.js', 'url.html;jsessionid=ecdeed');
      t.is(inPath.score, 0, 'in the path ' + inPath.advice);
      const php = await runners
        .get(browser)
        .run('url.js', 'url.html?PHPSESSID=ecdeed');
      t.is(php.score, 0);
    }
  );

  test.serial(
    `Best practice / browser: ${browser} / Campaign parameters and the fragment do not count`,
    async (t) => {
      t.timeout(60_000);
      const long = 'thisisasuperlongurlthatyoureallyshouldavoidwhenyoucreateanewsitepleasedoitoritwillbreakyou';
      const result = await runners
        .get(browser)
        .run(
          'url.js',
          `url.html?utm_source=${long}&utm_medium=a&utm_campaign=b#${long}`
        );
      t.is(result.score, 100);
      t.is(result.advice, '');
    }
  );

  test.serial(
    `Best practice / browser: ${browser} / We should be able to know if we use more than 2 parameters on a page`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners
        .get(browser)
        .run('url.js', 'url.html?jleffe=ecdeed&hepp=hopp&left=right');
      t.is(result.score, 50);
    }
  );

  test.serial(
    `Best practice / browser: ${browser} / We should be able to know if a URL is too long`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners
        .get(browser)
        .run(
          'url.js',
          'url.html?long=thisisasuperlongurlthatyoureallyshouldavoidwhenyoucreateanewsitepleasedoitoritwillbreakyou'
        );
      t.is(result.score, 90);
    }
  );

  test.serial(
    `Best practice / browser: ${browser} / We should be able to know if a URL contains spaces`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners
        .get(browser)
        .run('url.js', 'url.html?left=right%20hepp');
      t.is(result.score, 90);
    }
  );

  test.serial(
    `Best practice / browser: ${browser} / We should find a noindex robots meta tag`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners.get(browser).run('noindex.js');
      t.is(result.score, 0);
      t.is(result.offending.length, 1);
    }
  );

  test.serial(
    `Best practice / browser: ${browser} / A page without noindex can be indexed`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners
        .get(browser)
        .run('noindex.js', 'pageTitle.html');
      t.is(result.score, 100);
      t.is(result.offending.length, 0);
    }
  );

  test.serial(
    `Best practice / browser: ${browser} / We should find structured data that cannot be used`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners.get(browser).run('structuredData.js');
      // Two of the four blocks are broken: invalid JSON and no @type
      t.is(result.score, 50);
      t.is(result.offending.length, 2);
    }
  );

  test.serial(
    `Best practice / browser: ${browser} / A page without structured data is fine`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners
        .get(browser)
        .run('structuredData.js', 'pageTitle.html');
      t.is(result.score, 100);
    }
  );

  test.serial(
    `Best practice / browser: ${browser} / We should find missing link preview tags`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners.get(browser).run('linkPreview.js');
      // og:description is missing and og:image is not a full URL
      t.is(result.score, 50);
      t.deepEqual(result.offending, ['og:description', '/img/preview.png']);
      t.true(
        result.advice.startsWith(
          'The page has no og:description, so a shared link to it gets a preview with a text that the app guesses.'
        )
      );
    }
  );

  test.serial(
    `Best practice / browser: ${browser} / A page with all link preview tags is fine`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners
        .get(browser)
        .run('linkPreview.js', 'linkPreviewAll.html');
      t.is(result.score, 100);
      t.is(result.offending.length, 0);
    }
  );

  test.serial(
    `Best practice / browser: ${browser} / A page without link preview tags gets 0`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners
        .get(browser)
        .run('linkPreview.js', 'pageTitle.html');
      t.is(result.score, 0);
      t.is(
        result.advice,
        'The page has no og:title, og:description, og:image, so a shared link to it gets a preview without an image and with a title and text that the app guesses.'
      );
    }
  );

  test.serial(
    `Best practice / browser: ${browser} / A fixed viewport width tells the width and how to ignore it`,
    async (t) => {
      t.timeout(60_000);
      const result = await runners
        .get(browser)
        .run('viewport.js', 'viewportFixedWidth.html');
      t.is(result.score, 50);
      t.true(result.advice.includes('fixed width of 1120 px'));
    }
  );
}

// Firefox does not support the Layout Instability API
test.serial(
  'Best practice / browser: firefox / A browser without layout shift support gets no penalty',
  async (t) => {
    t.timeout(60_000);
    const result = await runners
      .get('firefox')
      .run('cumulativeLayoutShift.js', 'pageTitle.html');
    t.is(result.score, 100);
  }
);
