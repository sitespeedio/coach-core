// The DOM rules that find trackers. Their offenders are "Service: URL".
const trackerRules = ['surveillance', 'sessionReplay'];

function joinNames(names) {
  return names.length > 1
    ? names.slice(0, -1).join(', ') + ' and ' + names.at(-1)
    : names[0];
}

export default {
  id: 'trackersBeforeConsent',
  title: 'Do not load trackers before the user agrees',
  description:
    'In the EU, a service that tracks the user must not run before the user agrees to it (the GDPR and the ePrivacy directive). This advice is only given when the test accepts or rejects the cookie consent (--browsertime.consent). When the test rejects the consent, the trackers must not run. When the test does not find a consent dialog, the trackers run without consent. It is also given when you tell that the site is under EU law (--eu in sitespeed.io) and the test does not use --browsertime.consent: then it checks the trackers that run before the user has made a choice.',
  weight: 10,
  severity: 'error',
  tags: ['privacy', 'consent'],
  processPage: function (page, domAdvice, options) {
    const result = { score: 100, offending: [], advice: '' };
    // consentGiven tells how the consent was given in this run, or '' if
    // the test gave no consent. Undefined means that it is not known.
    // Without --consent the test does not try to give a consent, so it
    // cannot tell if the site must ask for one.
    const given = options && options.consentGiven;
    // A site under EU law must ask before it tracks, so a test that gives
    // no consent shows what a new user gets before the choice
    const euWithoutConsent = options?.eu && !options.consent;
    if (
      (!options?.consent && !euWithoutConsent) ||
      given === undefined ||
      (given !== '' && options.consent !== 'reject')
    ) {
      return result;
    }
    const adviceList = domAdvice?.advice?.privacy?.adviceList || {};
    const offending = trackerRules.flatMap(
      (id) => adviceList[id]?.offending || []
    );
    if (offending.length === 0) {
      return result;
    }
    const names = [
      ...new Set(
        offending.map((line) => line.split(': ')[0].replace(/ \(.*\)$/, ''))
      )
    ];

    result.score = 0;
    result.offending = offending;
    result.advice =
      given === ''
        ? 'The page loads ' +
          joinNames(names) +
          ' without a consent from the user: the test did not find a consent dialog that it knows. If the page must ask for consent, start the trackers only after the user agrees.'
        : 'The page loads ' +
          joinNames(names) +
          ' even though the user rejected the cookie consent. Do not start the trackers when the user says no.';
    if (euWithoutConsent) {
      result.advice =
        'The page loads ' +
        joinNames(names) +
        ' before the user has made a choice in a consent dialog. A site under EU law must start the trackers only after the user agrees.';
    }
    return result;
  }
};
