(function (util) {
  'use strict';
  // The browser finds a CSS file from @import only after it has downloaded
  // and parsed the CSS that imports it, so each level of @import adds a
  // round trip before the first render.
  const offending = [];

  function findImports(sheet, depth) {
    let rules;
    try {
      rules = sheet.cssRules;
    } catch {
      // The browser does not let the page read CSS from another domain
      // without CORS
      return;
    }
    for (const rule of rules || []) {
      if (rule.type === CSSRule.IMPORT_RULE) {
        offending.push(util.getAbsoluteURL(rule.href));
        // A file that imports another file adds one more round trip
        if (rule.styleSheet && depth < 5) {
          findImports(rule.styleSheet, depth + 1);
        }
      }
    }
  }

  for (const sheet of document.styleSheets) {
    findImports(sheet, 1);
  }

  return {
    id: 'cssImport',
    title: 'Avoid @import in CSS',
    description:
      'The browser finds a CSS file that is loaded with @import only after it has downloaded and parsed the CSS that imports it. So the files load one after the other instead of at the same time, and the first render waits longer. Load each CSS file with a <link rel="stylesheet"> in the HTML instead, or combine the files when you build the site. The coach cannot read CSS from another domain without CORS, so it cannot see @import there.',
    advice:
      offending.length > 0
        ? 'The page loads ' +
          util.plural(offending.length, 'CSS file') +
          ' with @import, so ' +
          (offending.length === 1 ? 'it loads' : 'they load') +
          ' after the CSS that imports ' +
          (offending.length === 1 ? 'it' : 'them') +
          '. Load ' +
          (offending.length === 1 ? 'it' : 'them') +
          ' with <link rel="stylesheet"> in the HTML instead.'
        : '',
    score: Math.max(0, 100 - offending.length * 10),
    weight: 4,
    severity: 'warn',
    offending: offending,
    tags: ['performance', 'css']
  };
})(util);
