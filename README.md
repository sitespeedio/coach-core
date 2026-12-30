# The Coach - core

![Unit tests](https://github.com/sitespeedio/coach-core/workflows/Unit%20tests/badge.svg?branch=main)

[Documentation](https://www.sitespeed.io/documentation/coach/) | [Changelog](https://github.com/sitespeedio/coach-core/blob/main/CHANGELOG.md)

![The coach](img/coach.png)

The coach helps you find performance, best practice and privacy problems on your web page. *coach-core* holds the JavaScript functionality to analyse your page. To run the coach on your pages, use [sitespeed.io](https://www.sitespeed.io/): it runs the coach in every test and shows the advice in the result. Use *coach-core* directly when you build your own tool.

```js
import { readFile } from 'node:fs/promises';
import coach from 'coach-core';

// Get the JavaScript code that will analyse a page
const domAdviceJavaScript = await coach.getDomAdvice();
// Run the code in the page. Here page is a Puppeteer page. With Selenium use
// await driver.executeScript('return ' + domAdviceJavaScript)
const domResult = await page.evaluate(domAdviceJavaScript);

// The HAR from the browser, for example saved from Chrome DevTools
const har = JSON.parse(await readFile('./page.har', 'utf8'));

// If your HAR contains multiple pages (multiple runs etc) you can use the API
// to get the page that you want
const firstPageHar = coach.pickAPage(har, 0);

const harResult = await coach.analyseHar(firstPageHar);

// Merge the result from the browser (domResult) with the HAR result
const coachResult = coach.merge(domResult, harResult);
```

[travis-image]: https://img.shields.io/travis/sitespeedio/coach-core/master.svg?style=flat-square
[travis-url]: https://travis-ci.org/sitespeedio/coach-core