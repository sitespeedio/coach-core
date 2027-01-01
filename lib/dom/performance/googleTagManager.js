(function () {
  'use strict';
  var score = 100;
  // The container ids are the keys that start with GTM-
  const containers = globalThis.google_tag_manager
    ? Object.keys(globalThis.google_tag_manager).filter((key) =>
        key.startsWith('GTM-')
      )
    : [];

  if (globalThis.google_tag_manager) {
    score = 0;
  }

  return {
    id: 'googleTagManager',
    title: 'Avoid using Google Tag Manager.',
    description:
      'Google Tag Manager makes it possible for non tech users to add scripts to your page that will downgrade performance.',
    advice:
      score === 0
        ? 'The page is using Google Tag Manager' +
          (containers.length > 0 ? ' (' + containers.join(', ') + ')' : '') +
          ', this is a performance risk since non-tech users can add JavaScript to your page.'
        : '',
    score: score,
    weight: 5,
    severity: 'warn',
    offending: containers,
    tags: ['performance', 'js']
  };
})();
