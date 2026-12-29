(function () {
  'use strict';
  // Chat apps and social media build the preview of a shared link from the
  // Open Graph tags. Without them the preview has no image, and the title
  // and text are what the app guesses.
  function property(name) {
    const meta = document.querySelector(`meta[property="${name}" i][content]`);
    return meta ? meta.getAttribute('content').trim() : '';
  }

  const missing = ['og:title', 'og:description', 'og:image'].filter(
    (name) => property(name) === ''
  );
  const image = property('og:image');
  // Many apps cannot load a relative image URL in the preview
  const relativeImage = image !== '' && !/^https?:\/\//i.test(image);

  // Each missing tag costs a third, a relative image half of that
  const problems = missing.length + (relativeImage ? 0.5 : 0);
  const advice = [];
  if (missing.length > 0) {
    const guessed = [
      missing.includes('og:title') ? 'title' : '',
      missing.includes('og:description') ? 'text' : ''
    ].filter(Boolean);
    const preview = [
      missing.includes('og:image') ? 'without an image' : '',
      guessed.length > 0
        ? 'with a ' + guessed.join(' and ') + ' that the app guesses'
        : ''
    ].filter(Boolean);
    advice.push(
      'The page has no ' +
        missing.join(', ') +
        ', so a shared link to it gets a preview ' +
        preview.join(' and ') +
        '.'
    );
  }
  if (relativeImage) {
    advice.push(
      'The og:image is not a full URL (' +
        image +
        '). Use a full https:// URL, many apps cannot load a relative one.'
    );
  }

  return {
    id: 'linkPreview',
    title: 'Control how a shared link looks',
    description:
      'When someone shares a link to the page in a chat app such as Slack or Teams, or on social media, the preview is made from the Open Graph tags og:title, og:description and og:image. Without them the preview has no image, and the title and text are what the app guesses. https://ogp.me/',
    advice: advice.join(' '),
    score: Math.round(100 * (1 - problems / 3)),
    weight: 2,
    severity: 'info',
    offending: relativeImage ? [...missing, image] : missing,
    tags: ['bestpractice', 'seo']
  };
})();
