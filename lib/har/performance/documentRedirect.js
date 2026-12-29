// The URL without the scheme, www and a slash at the end
function siteAndPath(url) {
  const { hostname, pathname, search } = new URL(url);
  return hostname.replace(/^www\./, '') + pathname.replace(/\/$/, '') + search;
}

export default {
  id: 'documentRedirect',
  title: 'Avoid redirecting the main document',
  description:
    "You should never ever redirect the main document, because it will make the page load slower for the user. Well, you should redirect the user if the user tries to use HTTP and there's an HTTPS version of the page. The coach checks for that. :)",
  weight: 9,
  severity: 'warn',
  tags: ['performance'],
  processPage: function (page) {
    let score = page.documentRedirects > 0 ? 0 : 100;
    let advice =
      page.documentRedirects > 0
        ? 'The main document gets redirected ' +
          page.documentRedirects +
          ' time(s). Remove those redirect and make the page faster!'
        : '';
    // if a HTTP redirects to HTTPS don't hurt that because that is
    // really nice :)
    if (
      page.documentRedirects === 1 &&
      page.url !== page.finalUrl && // do we redirect to an HTTP page?
      page.url.includes('http:') &&
      page.finalUrl.includes('https')
    ) {
      advice = "The page redirects from HTTP to HTTPS, that's good!";
      score = 100;
    } else if (
      page.documentRedirects > 0 &&
      siteAndPath(page.url) === siteAndPath(page.finalUrl)
    ) {
      // The tested URL only adds or removes www or changes to HTTPS. Many
      // users come from a link, so the links must go to the final URL.
      advice =
        'The tested URL ' +
        page.url +
        ' redirects to ' +
        page.finalUrl +
        '. Make sure that your links go directly to ' +
        page.finalUrl +
        ', and test that URL to measure the page without the redirect.';
      score = 70;
    }

    return {
      score: score,
      offending: page.redirectChain,
      advice: advice
    };
  }
};
