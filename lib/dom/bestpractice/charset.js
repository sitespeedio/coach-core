(function () {
  'use strict';

  let score = 100;
  let message = '';
  const charSet = document.characterSet;

  if (charSet === null) {
    message =
      'The page is missing a character set. If you use Chrome/Firefox we know you are missing it, if you use another browser, it could be an implementation problem.';
    score = 0;
    // eslint-disable-next-line unicorn/text-encoding-identifier-case
  } else if (charSet !== 'UTF-8') {
    message =
      'The page uses the character set ' +
      charSet +
      ', not UTF-8. Characters that the character set does not have, for example in names and in user content, can show wrong.';
    score = 50;
  }

  return {
    id: 'charset',
    title: 'Declare a charset in your document',
    description:
      'The Unicode Standard (UTF-8) covers (almost) all the characters, punctuations, and symbols in the world. Please use that.',
    advice: message,
    score: score,
    weight: 2,
    severity: 'info',
    offending: [],
    tags: ['bestpractice']
  };
})();
