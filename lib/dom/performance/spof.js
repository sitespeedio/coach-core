(function (util) {
  'use strict';

  const offending = [];
  const offendingDomains = [];
  // simplify and only look for css & js spof
  const docDomain = document.domain;
  // A file from a subdomain of the site, like a CDN host, is from the site.
  // Keep three parts for a country domain like example.co.uk.
  const getSite = (hostname) => {
    if (/^[\d.]+$/.test(hostname) || hostname.startsWith('[')) {
      return hostname;
    }
    const parts = hostname.split('.');
    const size = /^(co|com|org|net|ac|gov)\.[a-z]{2}$/.test(
      parts.slice(-2).join('.')
    )
      ? 3
      : 2;
    return parts.slice(-size).join('.');
  };
  const docSite = getSite(docDomain);
  // A file that is loaded without blocking the render, for example a style
  // sheet that a script adds, cannot stop the page
  const isNonBlocking = (url) =>
    performance
      .getEntriesByName(url)
      .some((entry) => entry.renderBlockingStatus === 'non-blocking');
  // do we have any CSS loaded inside of head from a different domain?
  const styles = util.getCSSFiles(document.head);
  let score = 0;

  for (const style of styles) {
    const styleDomain = util.getHostname(style);
    if (getSite(styleDomain) !== docSite && !isNonBlocking(style)) {
      offending.push(style);
      if (!offendingDomains.includes(styleDomain)) {
        offendingDomains.push(styleDomain);
        score += 10;
      }
    }
  }

  // do we have any JS loaded inside of head from a different domain?
  const scripts = util.getSynchJSFiles(document.head);

  for (const script of scripts) {
    const scriptDomain = util.getHostname(script);
    if (getSite(scriptDomain) !== docSite && !isNonBlocking(script)) {
      offending.push(script);
      if (!offendingDomains.includes(scriptDomain)) {
        offendingDomains.push(scriptDomain);
        score += 10;
      }
    }
  }

  return {
    id: 'spof',
    title: 'Avoid Frontend single point of failures',
    description:
      "A page can be stopped from loading in the browser if a single JavaScript, CSS, and in some cases a font, couldn't be fetched or is loading really slowly (the white screen of death). That is a scenario you really want to avoid. Never load 3rd-party components synchronously inside of the head tag.",
    advice:
      offending.length > 0
        ? 'The page has ' +
          util.plural(offending.length, 'request') +
          ' inside of the head that can cause a SPOF (single point of failure). Load them asynchronously or move them outside of the document head.'
        : '',
    score: Math.max(0, 100 - score),
    weight: 7,
    severity: 'error',
    offending: offending,
    tags: ['performance', 'css', 'js']
  };
})(util);
