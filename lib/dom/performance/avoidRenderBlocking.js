(function (util) {
  'use strict';

  const offending = [];
  const styles = util.getCSSFiles(document.head);
  const scripts = util.getSynchJSFiles(document.head);
  const docDomain = document.domain;
  const domains = [];
  // TODO does preconnect really matter when you are inside of head?
  const preconnects = util.getResourceHintsHrefs('preconnect');
  const preconnectDomains = preconnects.map(function (preconnect) {
    return util.getHostname(preconnect);
  });
  let blockingCSS = 0;
  let blockingJS = 0;
  let score = 0;

  function testByType(assetUrl) {
    const domain = util.getHostname(assetUrl);
    // if it is from different domain or not
    if (domain === docDomain) {
      offending.push(assetUrl);
      score += 5;
    } else {
      offending.push(assetUrl);
      // is this the first time this domain is used?
      if (!util.exists(domain, domains)) {
        // hurt depending on if it's preconnected or not
        score += util.exists(domain, preconnectDomains) ? 5 : 10;
        domains.push(domain);
      }
      score += 5;
    }
  }

  // TODO do we have a way to check if we different domains act as one for H2?
  // know we don't even check it
  if (util.isHTTP2()) {
    if (styles.length > 0) {
      // check the size
      for (const url of styles) {
        if (util.getTransferSize(url) > 14_500) {
          offending.push(url);
          score += 5;
          blockingCSS++;
        }
      }
    }
    if (scripts.length > 0) {
      score += scripts.length * 10;
      for (const url of scripts) {
        offending.push(url);
        blockingJS++;
      }
    }
  } else if (util.isHTTP3()) {
    // Recommendations for HTTP3 to come
  } else {
    // we are using HTTP/1
    for (const style of styles) {
      testByType(style);
    }
    blockingCSS = styles.length;
    for (const script of scripts) {
      testByType(script);
    }
    blockingJS = scripts.length;
  }

  const parts = [];
  if (blockingCSS > 0) {
    const one = blockingCSS === 1;
    parts.push(
      util.isHTTP2()
        ? `${util.plural(blockingCSS, 'CSS request')} in head ${one ? 'is' : 'are'} larger than 14.5 kB, the most that the server can send in the first round trip. The first render waits until ${one ? 'it is' : 'they are'} downloaded and parsed, so make the CSS smaller.`
        : `${util.plural(blockingCSS, 'CSS request')} in head ${one ? 'blocks' : 'block'} the first render until ${one ? 'it is' : 'they are'} downloaded and parsed.`
    );
  }
  if (blockingJS > 0) {
    parts.push(
      `${util.plural(blockingJS, 'JavaScript request')} in head ${blockingJS === 1 ? 'blocks' : 'block'} the first render until ${blockingJS === 1 ? 'it is' : 'each one is'} downloaded and run. Use defer or async.`
    );
  }
  const message = parts.join(' ');

  return {
    id: 'avoidRenderBlocking',
    title: 'Avoid slowing down the critical rendering path',
    description:
      'The critical rendering path is the work the browser must do before it can show the page. A CSS request in head blocks the first render until the CSS is downloaded and parsed. A script without async or defer stops the HTML parser until it is downloaded and run: in head it delays the first render, and in body it delays the content after it. Load scripts with defer or async, inline the critical CSS, and load the rest of the CSS so that it does not block rendering.',
    advice: message,
    score: Math.max(0, 100 - score),
    weight: 10,
    severity: 'warn',
    offending: offending,
    tags: ['performance']
  };
})(util);
