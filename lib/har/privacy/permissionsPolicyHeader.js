export default {
  id: 'permissionsPolicyHeader',
  title:
    'Set a Permissions-Policy header to control which browser features the page can use.',
  description:
    'The Permissions-Policy header (it replaced Feature-Policy) decides which browser features the page and its iframes can use, for example the camera, the microphone, the location, payments and the clipboard. Turn off what the page does not use, so that a script or an iframe from another site cannot use it either. https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Permissions-Policy',
  weight: 4,
  severity: 'warn',
  tags: ['headers', 'privacy'],
  processPage: function (page) {
    const offending = [];
    let score = 0;
    let advice = '';
    const finalUrl = page.finalUrl;
    for (const asset of page.assets) {
      if (asset.url === finalUrl) {
        const headers = asset.headers.response;
        if (headers['permissions-policy'] || headers['feature-policy']) {
          score = 100;
        } else {
          offending.push(asset.url);
        }
      }
    }
    if (score === 0) {
      advice =
        'Set a Permissions-Policy header that turns off the features that the page does not use, for example camera=(), microphone=(), geolocation=().';
    }
    return {
      score: score,
      offending: offending,
      advice: advice
    };
  }
};
