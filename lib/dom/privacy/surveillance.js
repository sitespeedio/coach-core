(function (util) {
  'use strict';

  // Hostnames whose business model is surveillance capitalism. The list
  // covers ad-tech, conversion-tracking pixels and behavioural-analytics
  // tags from the major social, search and ad networks. Session-replay
  // tools (Hotjar, FullStory, Microsoft Clarity etc.) are intentionally
  // not included here — they are a different product category and deserve
  // their own rule with their own advice ("configure redaction, get
  // consent" rather than "stop using this").
  //
  // We match by exact host or by suffix (e.g. www.google-analytics.com is
  // a suffix-match for google-analytics.com), never by raw substring, so
  // mygoogle.com / facebook-clone.com don't false-match.
  const surveillanceServices = [
    // Google ad / analytics
    {
      company: 'Google',
      service: 'Google Analytics',
      domains: ['google-analytics.com']
    },
    {
      company: 'Google',
      service: 'Google Tag Manager',
      domains: ['googletagmanager.com']
    },
    {
      company: 'Google',
      service: 'Google ads (DoubleClick)',
      domains: ['doubleclick.net']
    },
    {
      company: 'Google',
      service: 'Google AdSense',
      domains: ['googlesyndication.com']
    },
    {
      company: 'Google',
      service: 'Google Ads',
      domains: ['googleadservices.com']
    },
    {
      company: 'Google',
      service: 'Google Ad Manager',
      domains: ['googletagservices.com']
    },
    // The embedded map is an iframe from www.google.com/maps, so it also
    // matches by URL
    {
      company: 'Google',
      service: 'Google Maps',
      domains: ['maps.googleapis.com', 'maps.google.com'],
      urlPattern: /^https?:\/\/(www\.)?google\.[a-z.]+\/maps\b/i
    },
    // Meta
    { company: 'Meta', domains: ['facebook.com', 'facebook.net', 'fbcdn.net'] },
    // YouTube (Google) — embed traffic is tracked
    { company: 'Google', service: 'YouTube', domains: ['youtube.com'] },
    // X / Twitter
    {
      company: 'X (Twitter)',
      domains: ['twitter.com', 'twimg.com', 't.co', 'ads-twitter.com']
    },
    // LinkedIn (Insight Tag)
    { company: 'LinkedIn', domains: ['linkedin.com', 'licdn.com'] },
    // TikTok (pixel + CDN + parent)
    {
      company: 'TikTok',
      domains: ['tiktok.com', 'tiktokcdn.com', 'tiktokv.com', 'bytedance.com']
    },
    // Snapchat
    { company: 'Snap', domains: ['snapchat.com', 'snap.com', 'sc-static.net'] },
    // Pinterest
    { company: 'Pinterest', domains: ['pinterest.com', 'pinimg.com'] },
    // Reddit
    { company: 'Reddit', domains: ['reddit.com', 'redditstatic.com'] },
    // Microsoft (Bing Ads / UET)
    {
      company: 'Microsoft',
      service: 'Microsoft Advertising',
      domains: ['bat.bing.com']
    },
    // Microsoft (Xandr, formerly AppNexus)
    {
      company: 'Microsoft',
      service: 'Xandr',
      domains: ['adnxs.com', 'adnxs-simple.com', 'adsdk.microsoft.com']
    },
    // Amazon Ads
    {
      company: 'Amazon',
      service: 'Amazon Ads',
      domains: ['amazon-adsystem.com']
    },
    // Ad verification, measurement and ad exchanges
    { company: 'DoubleVerify', domains: ['doubleverify.com'] },
    { company: 'Integral Ad Science', domains: ['adsafeprotected.com'] },
    { company: 'Comscore', domains: ['scorecardresearch.com'] },
    { company: 'Criteo', domains: ['criteo.com', 'criteo.net'] },
    { company: 'The Trade Desk', domains: ['adsrvr.org'] },
    { company: 'PubMatic', domains: ['pubmatic.com'] },
    { company: 'Magnite', domains: ['rubiconproject.com'] },
    { company: 'OpenX', domains: ['openx.net'] },
    { company: 'Taboola', domains: ['taboola.com'] },
    { company: 'Outbrain', domains: ['outbrain.com'] },
    // Yandex Metrica
    {
      company: 'Yandex',
      service: 'Yandex Metrica',
      domains: ['mc.yandex.ru', 'mc.yandex.com']
    },
    // Baidu Tongji
    { company: 'Baidu', service: 'Baidu Tongji', domains: ['hm.baidu.com'] }
  ];

  // The Google tag loads many products from googletagmanager.com: the
  // prefix of the ID tells which one.
  const googleTagPrefixes = {
    'GTM-': 'Google Tag Manager',
    'G-': 'Google Analytics',
    'UA-': 'Google Analytics',
    'AW-': 'Google Ads',
    'DC-': 'Google Floodlight'
  };

  function surveillanceService(url) {
    if (!url) {
      return;
    }
    const host = util.getHostname(url).toLowerCase();
    if (!host) {
      return;
    }
    for (const entry of surveillanceServices) {
      for (const d of entry.domains) {
        if (host === d || host.endsWith('.' + d)) {
          return entry;
        }
      }
      if (entry.urlPattern && entry.urlPattern.test(url)) {
        return entry;
      }
    }
  }

  function googleTagService(url) {
    const id = new URL(url).searchParams.get('id') || '';
    for (const [prefix, service] of Object.entries(googleTagPrefixes)) {
      if (id.startsWith(prefix)) {
        return service + ' (' + id + ')';
      }
    }
  }

  function joinNames(names) {
    return names.length > 1
      ? names.slice(0, -1).join(', ') + ' and ' + names.at(-1)
      : names[0];
  }

  const offending = [];
  // Company name to the names of its services on the page
  const companies = {};

  // A tag can send data with a request that is not a script or an iframe,
  // for example a Google Analytics hit, so also use the requests.
  const urls = new Set(
    [...document.querySelectorAll('script, iframe')]
      .filter((element) => element.src)
      .map((element) => util.getAbsoluteURL(element.src))
  );
  for (const resource of globalThis.performance.getEntriesByType('resource')) {
    urls.add(resource.name);
  }

  for (const url of urls) {
    const entry = surveillanceService(url);
    if (entry) {
      const service =
        (entry.service === 'Google Tag Manager' && googleTagService(url)) ||
        entry.service;
      offending.push((service || entry.company) + ': ' + url);
      companies[entry.company] = companies[entry.company] || [];
      const serviceName = service && service.replace(/ \(.*\)$/, '');
      if (serviceName && !companies[entry.company].includes(serviceName)) {
        companies[entry.company].push(serviceName);
      }
    }
  }

  const score = offending.length > 0 ? 0 : 100;
  const companyNames = Object.entries(companies).map(([company, services]) =>
    services.length > 0 ? company + ' (' + joinNames(services) + ')' : company
  );

  return {
    id: 'surveillance',
    title: 'Avoid services from companies that make money from tracking users',
    description:
      'Scripts, iframes and other requests to companies whose business is to collect data about people (surveillance capitalism), such as Google and Meta, get data about your users on every page view, often before the user has agreed to it. See https://en.wikipedia.org/wiki/Surveillance_capitalism. Use services that respect privacy where you can, for example analytics that do not set cookies or that you host yourself.',
    advice:
      score === 0
        ? 'The page loads services from ' +
          (companyNames.length === 1
            ? companyNames[0] +
              ', a company that makes money from tracking users.'
            : companyNames.length +
              ' companies that make money from tracking users: ' +
              joinNames(companyNames) +
              '.') +
          ' Look for alternatives that respect privacy.'
        : '',
    score: score,
    weight: 10,
    severity: 'warn',
    offending: offending,
    tags: ['privacy']
  };
})(util);
