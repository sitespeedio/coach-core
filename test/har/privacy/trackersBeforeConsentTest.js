import test from 'ava';
import rule from '../../../lib/har/privacy/trackersBeforeConsent.js';

const dom = {
  advice: {
    privacy: {
      adviceList: {
        surveillance: {
          offending: [
            'Google Analytics (G-ABC): https://www.googletagmanager.com/gtag/js?id=G-ABC',
            'Google Analytics: https://region1.google-analytics.com/g/collect',
            'Meta: https://connect.facebook.net/en_US/fbevents.js'
          ]
        },
        sessionReplay: { offending: ['Hotjar: https://static.hotjar.com/c/hotjar-1.js'] }
      }
    }
  }
};

test('Trackers before consent / nothing is said when the consent is not known', (t) => {
  t.is(rule.processPage({}, dom, {}).score, 100);
  t.is(rule.processPage({}, dom, undefined).score, 100);
  // Without --consent the test does not try to give a consent
  t.is(rule.processPage({}, dom, { consentGiven: '' }).score, 100);
});

test('Trackers before consent / trackers without a consent dialog are flagged', (t) => {
  const result = rule.processPage({}, dom, {
    consent: 'accept',
    consentGiven: ''
  });
  t.is(result.score, 0);
  t.is(result.offending.length, 4);
  t.is(
    result.advice,
    'The page loads Google Analytics, Meta and Hotjar without a consent from the user: the test did not find a consent dialog that it knows. If the page must ask for consent, start the trackers only after the user agrees.'
  );
});

test('Trackers before consent / trackers after accept are OK', (t) => {
  const result = rule.processPage({}, dom, {
    consent: 'accept',
    consentGiven: 'OneTrust API'
  });
  t.is(result.score, 100);
});

test('Trackers before consent / trackers after reject are flagged', (t) => {
  const result = rule.processPage({}, dom, {
    consent: 'reject',
    consentGiven: 'OneTrust API'
  });
  t.is(result.score, 0);
  t.true(result.advice.includes('even though the user rejected'));
});

test('Trackers before consent / a page without trackers is OK', (t) => {
  t.is(
    rule.processPage({}, { advice: {} }, { consent: 'reject', consentGiven: '' })
      .score,
    100
  );
});

test('Trackers before consent / trackers for EU sites without --consent are flagged', (t) => {
  const result = rule.processPage({}, dom, { eu: true, consentGiven: '' });
  t.is(result.score, 0);
  t.is(
    result.advice,
    'The page loads Google Analytics, Meta and Hotjar before the user has made a choice in a consent dialog. A site under EU law must start the trackers only after the user agrees.'
  );
});

test('Trackers before consent / trackers for EU sites after accept are OK', (t) => {
  const result = rule.processPage({}, dom, {
    eu: true,
    consent: 'accept',
    consentGiven: 'OneTrust API'
  });
  t.is(result.score, 100);
});

test('Trackers before consent / trackers for EU sites in scripts are not known', (t) => {
  t.is(rule.processPage({}, dom, { eu: true }).score, 100);
});
