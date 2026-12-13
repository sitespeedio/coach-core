(function () {
  'use strict';
  // A page can also set its Content-Security-Policy in a meta tag. The HAR
  // rule for the header uses it when the response has no header.
  const meta = document.querySelector(
    'meta[http-equiv="Content-Security-Policy" i]'
  );
  return meta ? meta.getAttribute('content') || '' : '';
})();
