(function () {
  'use strict';

  const url = new URL(document.URL);
  // Campaign parameters come from links to the page, not from the site
  const query = url.search
    .slice(1)
    .split('&')
    .filter((part) => part && !part.toLowerCase().startsWith('utm_'))
    .join('&');
  const parameters = query
    ? query.split('&').map((part) => part.split('=')[0])
    : [];
  // The host and the fragment do not count: the site cannot make them
  // shorter in each URL
  const pathAndQuery = url.pathname + (query ? '?' + query : '');
  let score = 100;
  let message = '';

  // ok all Java lovers, please do not use the sessionid in your URLs
  // Java adds it to the path (;jsessionid=), other platforms to the query
  if (
    /[;?&](jsessionid|phpsessid|sessionid|sid)=/i.test(
      url.pathname + url.search
    )
  ) {
    score = 0;
    message =
      'The URL has the session id of the user. Anyone who gets the link can take over the session, so keep the session id only in a cookie. ';
  }

  if (parameters.length > 2) {
    score -= 50;
    message +=
      'The URL has ' +
      parameters.length +
      ' request parameters (' +
      parameters.join(', ') +
      '). You should really rethink and try to minimize the number of parameters. ';
  }

  if (pathAndQuery.length > 100) {
    score -= 10;
    message +=
      'The path and query of the URL are ' +
      pathAndQuery.length +
      ' characters long: ' +
      pathAndQuery +
      '. Try to make them less than 100 characters, so that the URL is easy to read and share. ';
  }

  if (pathAndQuery.includes(' ') || pathAndQuery.includes('%20')) {
    score -= 10;
    message +=
      'The URL has spaces (%20). Use hyphens instead, so that the URL is easy to read and copy. ';
  }

  return {
    id: 'url',
    title: 'Have a good URL format',
    description:
      'A clean URL is good for the user and for SEO. Make them human readable, avoid too long URLs, spaces in the URL, too many request parameters, and never ever have the session id in your URL.',
    advice: message,
    score: Math.max(score, 0),
    weight: 2,
    severity: 'info',
    offending: [],
    tags: ['bestpractice']
  };
})();
