(function (util) {
  'use strict';

  const minLimit = 100;
  const offending = [];
  const images = Array.prototype.slice.call(document.querySelectorAll('img'));
  let score = 0;
  let message = '';

  // A vector image has the same size at any width, so scaling it costs
  // nothing. Use a regular expression and not new URL(): an image without
  // a source has an empty currentSrc, and new URL('') throws (issue #134).
  const svgRe = /^data:image\/svg\+xml|\.svg(?:[?#]|$)/i;

  for (let i = 0, len = images.length; i < len; i++) {
    const img = images[i];

    // skip svg images and images that are 0 (carousel etc)
    if (
      !svgRe.test(img.currentSrc) &&
      img.clientWidth + minLimit < img.naturalWidth &&
      img.clientWidth > 0
    ) {
      // message = message + ' ' + util.getAbsoluteURL(img.currentSrc) + ' [browserWidth:' + img.clientWidth + ' naturalWidth: ' + img.naturalWidth +']';
      offending.push(util.getAbsoluteURL(img.currentSrc));
      score += 10;
    }
  }

  if (score > 0) {
    message = `The page has ${util.plural(
      score / 10,
      'image'
    )} that ${score === 10 ? 'is' : 'are'} scaled more than ${minLimit} pixels. Send ${score === 10 ? 'the image' : 'the images'} in the size that ${score === 10 ? 'it is' : 'they are'} shown, so the browser does not need to scale ${score === 10 ? 'it' : 'them'}.`;
  }

  return {
    id: 'avoidScalingImages',
    title: "Don't scale images in the browser",
    description:
      "It's easy to scale images in the browser and make sure they look good in different devices, however that is bad for performance! Scaling images in the browser takes extra CPU time and will hurt performance on mobile. And the user will download extra kilobytes (sometimes megabytes) of data that could be avoided. Don't do that, make sure you create multiple version of the same image server-side and serve the appropriate one.",
    advice: message,
    score: Math.max(0, 100 - score),
    weight: 5,
    severity: 'warn',
    offending: offending,
    tags: ['performance', 'image']
  };
})(util);
