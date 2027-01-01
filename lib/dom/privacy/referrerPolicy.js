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
  // Policies that send the full URL, with the query string, to other sites
  const weak = ['unsafe-url', 'no-referrer-when-downgrade'].includes(
    metaContent.toLowerCase()
  );
  const score = hasMeta && !weak ? 100 : 0;
  let advice = '';
  if (weak) {
    advice =
      'The meta tag sets the referrer policy ' +
      metaContent +
      ', so the browser sends the full URL of the page, with the query string, to other sites. Use strict-origin-when-cross-origin or a stricter policy.';
  } else if (score === 0) {
    advice =
      'The page has no referrer policy. Set a Referrer-Policy response header (preferred) or add a meta tag, for example <meta name="referrer" content="strict-origin-when-cross-origin">.';
  }

  return {
    id: 'referrerPolicy',
    title: 'Declare a referrer policy on the document',
    description:
      'The referrer is the address of the page that the user is on, and the browser sends it to other sites with requests and links. Browsers today send only your domain to other sites by default (strict-origin-when-cross-origin), but older browsers send the full URL, with query strings that can hold user data. Set a Referrer-Policy response header (preferred) or a <meta name="referrer"> tag to choose the policy yourself. https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Referrer-Policy',
    advice: advice,
    score: score,
    weight: 3,
    severity: 'warn',
    offending: weak
      ? ['<meta name="referrer" content="' + metaContent + '">']
      : [],
    tags: ['privacy']
  };
})();
