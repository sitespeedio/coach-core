import * as util from '../util.js';

// The style sheets that the page preloads in its Link response header
function getPreloadedStyleSheets(page) {
  const document = page.assets.find((asset) => asset.url === page.finalUrl);
  const urls = new Set();
  for (const value of document?.headers?.response?.link || []) {
    for (const [, href, parameters] of value.matchAll(/<([^>]+)>([^,]*)/g)) {
      if (/rel="?preload/i.test(parameters) && /as="?style/i.test(parameters)) {
        urls.add(new URL(href, page.finalUrl).href);
      }
    }
  }
  return urls;
}

export default {
  id: 'avoidRenderBlocking',
  title: 'Avoid slowing down the critical rendering path',
  description:
    'The critical rendering path is the work the browser must do before it can show the page. A CSS request in head blocks the first render until the CSS is downloaded and parsed. A script without async or defer stops the HTML parser until it is downloaded and run: in head it delays the first render, and in body it delays the content after it. Load scripts with defer or async, inline the critical CSS, and load the rest of the CSS so that it does not block rendering.',
  weight: 10,
  severity: 'warn',
  tags: ['performance'],
  processPage: function (page, domAdvice, options) {
    let score = 100;
    let advice = '';
    let blockingJS = 0;
    let blockingCSS = 0;
    let headJS = 0;
    let bodyJS = 0;
    const blockingResources = [];
    const potentiallyBlockingResources = [];
    // Chrome gives the status of the first request for a file. A style
    // sheet that the Link header preloads gets non_blocking, also when a
    // <link rel="stylesheet"> in head then blocks the render with it.
    const headStyleSheets = new Set(domAdvice?.advice?.info?.head?.css || []);
    const preloadedStyleSheets = getPreloadedStyleSheets(page);
    const blocksAsStyleSheetInHead = (asset) =>
      asset.type === 'css' &&
      asset.renderBlocking === 'non_blocking' &&
      headStyleSheets.has(asset.url) &&
      preloadedStyleSheets.has(asset.url);

    if (
      (options.browser && options.browser === 'chrome') ||
      options.browser === 'edge'
    ) {
      if (page.renderBlocking && Object.keys(page.renderBlocking).length > 0) {
        // we use Chrome(ium) and have render blocking info
        for (let asset of page.assets) {
          if (blocksAsStyleSheetInHead(asset)) {
            blockingCSS++;
            blockingResources.push(asset.url);
          } else if (
            (asset.renderBlocking && asset.renderBlocking === 'blocking') ||
            asset.renderBlocking === 'in_body_parser_blocking'
          ) {
            if (asset.type === 'javascript') {
              blockingJS++;
              if (asset.renderBlocking === 'blocking') {
                headJS++;
              } else {
                bodyJS++;
              }
              blockingResources.push(asset.url);
            } else if (asset.type === 'css') {
              blockingCSS++;
              blockingResources.push(asset.url);
            }
          } else if (
            asset.renderBlocking &&
            asset.renderBlocking === 'potentially_blocking'
          ) {
            potentiallyBlockingResources.push(asset.url);
          }
        }
        const parts = [];
        if (blockingCSS > 0) {
          parts.push(
            `${util.plural(blockingCSS, 'CSS request')} ${blockingCSS === 1 ? 'blocks' : 'block'} the first render until ${blockingCSS === 1 ? 'it is' : 'they are'} downloaded and parsed.`
          );
        }
        if (headJS > 0) {
          parts.push(
            `${util.plural(headJS, 'JavaScript request')} in head ${headJS === 1 ? 'blocks' : 'block'} the first render until ${headJS === 1 ? 'it is' : 'each one is'} downloaded and run. Use defer or async.`
          );
        }
        if (bodyJS > 0) {
          parts.push(
            `${util.plural(bodyJS, 'JavaScript request')} in body ${bodyJS === 1 ? 'stops' : 'stop'} the HTML parser until ${bodyJS === 1 ? 'it is' : 'each one is'} downloaded and run, so the content after ${bodyJS === 1 ? 'it' : 'them'} waits. Use defer or async.`
          );
        }
        advice =
          (parts.length > 0
            ? parts.join(' ')
            : 'There are no render blocking requests.') +
          (page.renderBlocking.potentiallyBlocking > 0
            ? ` Chrome could not tell if ${util.plural(
                page.renderBlocking.potentiallyBlocking,
                'request'
              )} ${
                page.renderBlocking.potentiallyBlocking > 1 ? 'block' : 'blocks'
              } rendering, check ${
                page.renderBlocking.potentiallyBlocking > 1 ? 'them' : 'it'
              } in the waterfall: ${potentiallyBlockingResources.join(' ')}`
            : '');

        score = Math.max(
          0,
          100 - (blockingJS * 10 + page.renderBlocking.potentiallyBlocking)
        );
      }
      if (advice === '' && blockingCSS === 0) {
        advice = 'There are no render blocking resources.';
      } else if (advice === '' && blockingCSS === 1) {
        advice =
          'There is one render blocking CSS request. Inlining the CSS can make the first view faster, but inline CSS is not cached for the next page.';
      } else if (advice === '' && blockingCSS > 1) {
        advice = `There are ${blockingCSS} render blocking CSS requests. Can you combine them?`;
      }
      return {
        score: score,
        offending: blockingResources,
        advice: advice
      };
    } else {
      return {};
    }
  }
};
