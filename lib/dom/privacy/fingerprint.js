(function () {
  'use strict';

  const offending = [];
  let score = 100;
  // The scripts that can be FingerprintJS
  const urls = Array.prototype.slice
    .call(document.querySelectorAll('script[src], iframe[src]'))
    .map((element) => element.src)
    .filter((url) => /fingerprint|fpjs|fpcdn|openfpcdn/i.test(url));

  if (globalThis.FingerprintJS || globalThis.Fingerprint2) {
    score = 0;
    offending.push(...urls);
  }

  return {
    id: 'fingerprint',
    title: 'Do not fingerprint your user.',
    description:
      'Fingerprinting consists of collecting different kinds of information about the user with the goal of building a unique "fingerprint" for them. Different types of fingerprinting are used on the web by trackers. Browser fingerprinting use characteristics specific to the browser of the user, relying on the fact that the chance of another user having the exact same browser set-up is fairly small if there are a large enough number of variables to track',
    advice:
      score === 0
        ? 'The page uses https://fingerprintjs.com to fingerprint the user.'
        : '',
    score: score,
    weight: 8,
    severity: 'warn',
    offending: offending,
    tags: ['privacy']
  };
})();
