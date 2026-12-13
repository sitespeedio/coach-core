(function () {
  'use strict';
  // Search engines and AI systems read JSON-LD without running the page.
  // A block that is not valid JSON, or has no @context or @type, is
  // ignored in full, and nothing on the page shows it. This is not a
  // full schema.org check, only the errors that make the data useless.
  const offending = [];
  const broken = new Set();
  const blocks = document.querySelectorAll(
    'script[type="application/ld+json" i]'
  );

  // The items to check: the block itself, each item in a top-level array,
  // or each item in @graph. An item can get its @context from the top.
  function items(data) {
    if (Array.isArray(data)) {
      return data.map((item) => ({ item, context: item && item['@context'] }));
    }
    if (data && Array.isArray(data['@graph'])) {
      return data['@graph'].map((item) => ({
        item,
        context: (item && item['@context']) || data['@context']
      }));
    }
    return [{ item: data, context: data && data['@context'] }];
  }

  for (const [i, block] of blocks.entries()) {
    const name = 'Block ' + (i + 1);
    let data;
    try {
      data = JSON.parse(block.textContent);
    } catch (error) {
      offending.push(name + ' is not valid JSON: ' + error.message);
      broken.add(i);
      continue;
    }
    for (const { item, context } of items(data)) {
      let problem;
      if (!item || typeof item !== 'object') {
        problem = ' has an item that is not an object';
      } else if (!context) {
        problem = ' has no @context';
      } else if (!item['@type']) {
        problem = ' has an item without @type';
      }
      if (problem) {
        offending.push(name + problem);
        broken.add(i);
      }
    }
  }

  const score =
    blocks.length > 0
      ? Math.round(100 * (1 - broken.size / blocks.length))
      : 100;

  return {
    id: 'structuredData',
    title: 'Make the structured data readable',
    description:
      'Structured data in a <script type="application/ld+json"> block tells search engines and AI systems what the page is about, for example an article, a product or an event, without running the page. A block that is not valid JSON, or that has no @context or @type, is ignored in full. Use the Rich Results Test or the Schema Markup Validator for a full check. https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data',
    advice:
      offending.length > 0
        ? 'The page has structured data that search engines cannot use: ' +
          offending.join('. ') +
          '.'
        : '',
    score: score,
    weight: 3,
    severity: 'warn',
    offending: offending,
    tags: ['bestpractice', 'seo']
  };
})();
