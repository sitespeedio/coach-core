(function () {
  'use strict';
  // The limits are the Lighthouse DOM size limits: a warning above 800
  // elements, an error above 1400, and a depth above 32.
  const elements = document.querySelectorAll('*');
  const elementCount = elements.length;

  // Count the depth as the domDepth info does, so the two agree.
  let maxDepth = 0;
  for (const element of elements) {
    let depth = 0;
    let node = element;
    while ((node = node.parentNode)) {
      depth++;
    }
    if (depth > maxDepth) {
      maxDepth = depth;
    }
  }

  let score = 100;
  const advice = [];

  if (elementCount > 800) {
    if (elementCount > 3000) {
      score = 25;
    } else if (elementCount > 1400) {
      score = 50;
    } else {
      score = 75;
    }
    advice.push(
      'The page has ' +
        elementCount +
        ' DOM elements, more than ' +
        (elementCount > 1400 ? '1400' : '800') +
        '. Each style recalculation and layout gets slower when the DOM is large. Remove markup that the user does not see, and add long lists and menus when the user needs them.'
    );
  }

  if (maxDepth > 32) {
    score = Math.max(0, score - 25);
    advice.push(
      'The deepest element is ' +
        maxDepth +
        ' levels down, more than 32. Deep trees make style recalculation slower: remove wrapper elements that only add structure.'
    );
  }

  return {
    id: 'domSize',
    title: 'Keep the DOM small',
    description:
      'A large DOM makes the browser spend more time and memory on style recalculation and layout, and each change to the page costs more. Lighthouse warns when the page has more than 800 elements, and flags more than 1400 elements or a depth of more than 32. https://developer.chrome.com/docs/lighthouse/performance/dom-size',
    advice: advice.join(' '),
    score: score,
    weight: 5,
    severity: 'warn',
    offending: [],
    tags: ['performance', 'dom']
  };
})();
