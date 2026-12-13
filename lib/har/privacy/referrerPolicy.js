// The DOM rule with the same id can only see a <meta name="referrer"> tag,
// so it gave 0 to a page that sends the Referrer-Policy header, which is the
// better way. When the header is there, this rule gives full score. Without
// it, the rule returns nothing and the DOM result is kept.
export default {
  id: 'referrerPolicy',
  title: 'Declare a referrer policy on the document',
  description:
    'Without an explicit referrer policy the browser falls back to the user-agent default and may leak the full URL of the previous page (including query strings) to every cross-origin request. Set a Referrer-Policy response header (preferred) or a <meta name="referrer"> tag in the document. https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Referrer-Policy',
  weight: 3,
  severity: 'warn',
  tags: ['privacy'],
  processPage: function (page) {
    for (const asset of page.assets) {
      if (
        asset.url === page.finalUrl &&
        asset.headers.response['referrer-policy']
      ) {
        return { score: 100, offending: [], advice: '' };
      }
    }
    return {};
  }
};
