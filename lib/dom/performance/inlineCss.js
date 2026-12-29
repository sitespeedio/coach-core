(function (util) {
  'use strict';

  const offending = [];
  const cssFilesInHead = util.getCSSFiles(document.head);
  const styles = Array.prototype.slice.call(
    globalThis.document.head.querySelectorAll('style')
  );
  let message = '';
  let score = 0;

  // With HTTP/2 and HTTP/3 a request costs little, so inline critical CSS
  // together with CSS requests is fine. CSS requests in head without inline
  // CSS still block the first render.
  if (util.isHTTP2() || util.isHTTP3()) {
    if (cssFilesInHead.length > 0 && styles.length === 0) {
      score += 5;
      message =
        'The page loads ' +
        util.plural(cssFilesInHead.length, 'CSS request') +
        ' in head, and the page does not render until they are downloaded. Inline the critical CSS, so the first render does not wait for a request, and load the rest so that it does not block rendering.';
      offending.push.apply(offending, cssFilesInHead);
    }
  }
  // If we have HTTP/1
  else {
    // and files served inside of head, inline them instead
    if (cssFilesInHead.length > 0 && styles.length === 0) {
      score += 10 * cssFilesInHead.length;
      message =
        'The page loads ' +
        util.plural(cssFilesInHead.length, 'CSS request') +
        ' in head, and the page does not render until they are downloaded. Inline the critical CSS, the CSS that the first view needs, and load the rest so that it does not block rendering.';
      offending.push.apply(offending, cssFilesInHead);
    }
    // If we inline CSS and request CSS files inside of head
    if (styles.length > 0 && cssFilesInHead.length > 0) {
      score += 10;
      message +=
        'The page has both inline styles as well as it is requesting ' +
        util.plural(cssFilesInHead.length, 'CSS file') +
        " inside of the head. Let's only inline CSS for really fast render.";
      offending.push.apply(offending, cssFilesInHead);
    }
  }

  return {
    id: 'inlineCss',
    title: 'Inline CSS for faster first render',
    description:
      'A CSS request in head blocks rendering: the browser paints nothing until the CSS is downloaded and parsed. Inline the critical CSS, the CSS that the first view needs, in a style element, and load the rest so that it does not block rendering and the browser can cache it. Inline CSS is not cached, so keep it small, and check that the page looks right before the rest of the CSS has loaded. With HTTP/2 and HTTP/3 a request costs less than with HTTP/1, but a CSS request still blocks rendering, and on a slow connection the server can send the HTML before the CSS. HTTP/2 server push, once a way to send the CSS early, is removed from the browsers: use a preload link or 103 Early Hints instead.',
    advice: message,
    score: Math.max(0, 100 - score),
    weight: 7,
    severity: 'warn',
    offending: offending,
    tags: ['performance', 'css']
  };
})(util);
