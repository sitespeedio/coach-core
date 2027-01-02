(function () {
  'use strict';
  // web.dev calls a DOM above 1400 elements excessive, so the warning
  // starts there. A warning at 800 elements also came on pages where the
  // DOM cost no time. The depth limit is 32.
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

  if (elementCount > 1400) {
    score = elementCount > 3000 ? 50 : 75;
    advice.push(
      'The page has ' +
        elementCount +
        ' DOM elements, more than ' +
        (elementCount > 3000 ? '3000' : '1400') +
        '. Each style recalculation and layout gets slower when the DOM is large, most on pages that change the DOM often. Remove markup that the user does not see, and add long lists and menus when the user needs them.'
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
      'A large DOM makes the browser spend more time and memory on style recalculation and layout, and each change to the page costs more. The coach warns when the page has more than 1400 elements, and more when it has more than 3000 elements or a depth of more than 32. https://web.dev/articles/dom-size-and-interactivity',
    advice: advice.join(' '),
    score: score,
    weight: 5,
    severity: 'warn',
    offending: [],
    tags: ['performance', 'dom']
  };
})();
