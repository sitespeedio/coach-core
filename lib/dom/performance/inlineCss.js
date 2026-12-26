(function (util) {
  'use strict';

  const offending = [];
  const cssFilesInHead = util.getCSSFiles(document.head);
  const styles = Array.prototype.slice.call(
    globalThis.document.head.querySelectorAll('style')
  );
  let message = '';
  let score = 0;

  // If we use HTTP/2, do CSS request in head and inline CSS
  if (util.isHTTP2() && cssFilesInHead.length > 0 && styles.length > 0) {
    score += 5;
    message =
      'The page has both inline CSS and CSS requests even though it uses a HTTP/2-ish connection. If you have many users on slow connections, it can be better to only inline the CSS. Run your own tests and check the waterfall graph to see what happens.';
  } else if (
    util.isHTTP2() &&
    styles.length > 0 &&
    cssFilesInHead.length === 0
  ) {
    // If we got inline styles with HTTP/2
    message +=
      'The page has inline CSS and uses HTTP/2. Do you have a lot of users with slow connections on the site? It is good to inline CSS when using HTTP/2.';
  } else if (util.isHTTP2() && cssFilesInHead.length > 0) {
    // we have HTTP/2 and do CSS requests in HEAD.
    message +=
      'The page loads CSS requests in head, and the page does not render until they are downloaded. Inline the critical CSS, so the first render does not wait for a request.';
  }

  if (util.isHTTP3()) {
    if (cssFilesInHead.length > 0 && styles.length === 0) {
      score += 5;
      message =
        'The page uses HTTP/3 and loads ' +
        util.plural(cssFilesInHead.length, 'CSS request') +
        ' in head. Inline the critical CSS to avoid render-blocking on the first byte and lazy load the rest.';
      offending.push.apply(offending, cssFilesInHead);
    } else if (cssFilesInHead.length > 0 && styles.length > 0) {
      message =
        'The page uses HTTP/3 with both inline CSS and CSS requests in head. That is fine if the inline CSS is the critical path; otherwise drop the external request.';
    }
  }
  // If we have HTTP/1
  else if (!util.isHTTP2()) {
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
