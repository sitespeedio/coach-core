// The DOM rule with the same id can only see a <meta name="referrer"> tag,
// so it gave 0 to a page that sends the Referrer-Policy header, which is the
// better way. When the header is there, this rule gives full score. Without
// it, the rule returns nothing and the DOM result is kept.
export default {
  id: 'referrerPolicy',
  title: 'Declare a referrer policy on the document',
  description:
    'The referrer is the address of the page that the user is on, and the browser sends it to other sites with requests and links. Browsers today send only your domain to other sites by default (strict-origin-when-cross-origin), but older browsers send the full URL, with query strings that can hold user data. Set a Referrer-Policy response header (preferred) or a <meta name="referrer"> tag to choose the policy yourself. https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Referrer-Policy',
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
