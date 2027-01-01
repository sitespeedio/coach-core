(function (util) {
  'use strict';

  const offending = [];
  let score = 100;
  // The scripts and iframes that load Facebook
  const urls = Array.prototype.slice
    .call(document.querySelectorAll('script[src], iframe[src]'))
    .map((element) => element.src)
    .filter((url) =>
      /(^|\.)(facebook\.com|facebook\.net)$/.test(util.getHostname(url))
    );

  if (globalThis.FB) {
    score = 0;
    offending.push(...urls);
  }

  return {
    id: 'facebook',
    title: 'Avoid including Facebook',
    description:
      "You share share private user information with Facebook that your user hasn't agreed on sharing.",
    advice:
      score === 0
        ? 'The page gets content from Facebook. That means you share your users private information with Facebook.'
        : '',
    score: score,
    weight: 8,
    severity: 'warn',
    offending: offending,
    tags: ['privacy']
  };
})(util);
