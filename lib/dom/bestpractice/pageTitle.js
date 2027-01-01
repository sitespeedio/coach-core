(function () {
  'use strict';

  const max = 60;
  const title = document.title;
  let score = 100;
  let message = '';

  if (title.length === 0) {
    message = 'The page is missing a title.';
    score = 0;
  } else if (title.length > max) {
    message =
      'The title "' +
      title +
      '" has ' +
      title.length +
      ' characters. Search results often cut titles after about ' +
      max +
      ' characters, so put the most important words first.';
    score = 90;
  }

  return {
    id: 'pageTitle',
    title: 'Page title',
    description:
      'Every page needs a title. The browser shows it in the tab and in bookmarks, screen readers read it first, and search engines show it in their results.',
    advice: message,
    score: score,
    weight: 5,
    severity: 'warn',
    offending: [],
    tags: ['bestpractice']
  };
})();
