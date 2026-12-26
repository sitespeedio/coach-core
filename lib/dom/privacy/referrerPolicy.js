(function () {
  'use strict';

  // Detect a referrer policy declared in the document itself via
  // <meta name="referrer" content="..."> Note: a Referrer-Policy response
  // header is preferred and is checked separately by the HAR rule. This DOM
  // rule is the fallback signal for runs without a HAR.
  let metaContent = '';
  const metas = document.querySelectorAll('meta');
  for (let i = 0, len = metas.length; i < len; i++) {
    const name = metas[i].getAttribute('name');
    if (name && name.toLowerCase() === 'referrer') {
      metaContent = (metas[i].getAttribute('content') || '').trim();
      break;
    }
  }

  // The default (no-referrer-when-downgrade in older specs, strict-origin-when-cross-origin
  // since 2020) leaks the full URL on same-origin navigations. Anything explicit
  // is better; flag a missing or empty meta.
  const hasMeta = metaContent.length > 0;
  const score = hasMeta ? 100 : 0;

  return {
    id: 'referrerPolicy',
    title: 'Declare a referrer policy on the document',
    description:
      'The referrer is the address of the page that the user is on, and the browser sends it to other sites with requests and links. Browsers today send only your domain to other sites by default (strict-origin-when-cross-origin), but older browsers send the full URL, with query strings that can hold user data. Set a Referrer-Policy response header (preferred) or a <meta name="referrer"> tag to choose the policy yourself. https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Referrer-Policy',
    advice:
      score === 0
        ? 'The page has no referrer policy. Set a Referrer-Policy response header (preferred) or add a meta tag, for example <meta name="referrer" content="strict-origin-when-cross-origin">.'
        : '',
    score: score,
    weight: 3,
    severity: 'warn',
    offending: [],
    tags: ['privacy']
  };
})();
