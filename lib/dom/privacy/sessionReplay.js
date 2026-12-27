(function (util) {
  'use strict';

  // Session-replay tools record what the user does on the page — mouse
  // movements, scrolls, clicks, sometimes form input. Unlike the ad-tech
  // pixels handled by surveillance.js, these are typically deployed
  // intentionally for UX research, debugging or conversion analysis, and
  // they can be configured to redact sensitive fields. The privacy
  // concern is real but the remediation is different:
  //
  //   * configure input redaction so passwords, credit cards and PII are
  //     masked before transmission;
  //   * confirm the user has consented (GDPR Art. 6/7, CCPA, similar)
  //     before recording starts;
  //   * verify where the recordings are stored and for how long.
  //
  // The advice text reflects that — we are not telling sites to stop
  // using these tools, only that they should be configured carefully.
  //
  // Suffix matching, never substring (so myhotjar.com / clarity-clone.ms
  // don't false-match).
  const sessionReplayTools = {
    // Hotjar
    Hotjar: ['hotjar.com'],
    // FullStory
    FullStory: ['fullstory.com'],
    // Microsoft Clarity
    'Microsoft Clarity': ['clarity.ms'],
    // Smartlook
    Smartlook: ['smartlook.com', 'smartlook.cloud'],
    // LogRocket (multiple sharded CDNs)
    LogRocket: [
      'logrocket.com',
      'logrocket.io',
      'lr-ingest.io',
      'lr-in.com',
      'lrkt-in.com'
    ],
    // Mouseflow
    Mouseflow: ['mouseflow.com'],
    // Quantum Metric
    'Quantum Metric': ['quantummetric.com'],
    // Inspectlet
    Inspectlet: ['inspectlet.com'],
    // Lucky Orange
    'Lucky Orange': ['luckyorange.com', 'luckyorange.net'],
    // Crazy Egg
    'Crazy Egg': ['crazyegg.com']
  };

  // The project ID is in the URL of the loader for some tools. Two IDs
  // for one tool means that the page records to two projects.
  const projectIdPatterns = {
    Hotjar: /hotjar-(\d+)\.js/,
    'Microsoft Clarity': /clarity\.ms\/tag\/([\da-z]+)/i
  };

  function sessionReplayTool(url) {
    if (!url) {
      return;
    }
    const host = util.getHostname(url).toLowerCase();
    if (!host) {
      return;
    }
    for (const [tool, domains] of Object.entries(sessionReplayTools)) {
      for (const d of domains) {
        if (host === d || host.endsWith('.' + d)) {
          return tool;
        }
      }
    }
  }

  function joinNames(names) {
    return names.length > 1
      ? names.slice(0, -1).join(', ') + ' and ' + names.at(-1)
      : names[0];
  }

  const offending = [];
  const tools = [];
  const projectIds = {};

  for (const element of document.querySelectorAll('script, iframe')) {
    const tool = element.src && sessionReplayTool(element.src);
    if (tool) {
      const url = util.getAbsoluteURL(element.src);
      offending.push(tool + ': ' + url);
      if (!tools.includes(tool)) {
        tools.push(tool);
      }
      const match =
        projectIdPatterns[tool] && url.match(projectIdPatterns[tool]);
      if (match) {
        projectIds[tool] = projectIds[tool] || [];
        if (!projectIds[tool].includes(match[1])) {
          projectIds[tool].push(match[1]);
        }
      }
    }
  }

  const score = offending.length > 0 ? 0 : 100;
  let advice = '';
  if (score === 0) {
    advice =
      'The page loads ' +
      (tools.length === 1
        ? tools[0] + ', a session replay tool'
        : tools.length + ' session replay tools: ' + joinNames(tools)) +
      '. Make sure that ' +
      (tools.length === 1 ? 'it hides' : 'they hide') +
      ' what users type, that users agree before the recording starts, and that you keep the recordings only as long as your privacy policy says.';
    for (const [tool, ids] of Object.entries(projectIds)) {
      if (ids.length > 1) {
        advice +=
          ' ' +
          tool +
          ' is loaded with ' +
          ids.length +
          ' project IDs (' +
          ids.join(', ') +
          '), so the page records each visit to ' +
          ids.length +
          ' projects. Remove the one that you do not use.';
      }
    }
  }

  return {
    id: 'sessionReplay',
    title: 'Configure session replay tools carefully if you use them',
    description:
      'Session replay tools (Hotjar, FullStory, Microsoft Clarity, LogRocket, Smartlook, Mouseflow and similar) record what users do on the page: mouse movements, clicks, scrolling and sometimes what they type. Researchers found that these tools can collect personal data, such as what users type in forms, when they are not set up to hide it. If you use one, make sure that it hides what users type, that users agree before the recording starts (GDPR, CCPA and similar laws), and that you know where the recordings are kept and for how long. https://freedom-to-tinker.com/2017/11/15/no-boundaries-exfiltration-of-personal-data-by-session-replay-scripts/',
    advice,
    score: score,
    weight: 5,
    severity: 'warn',
    offending: offending,
    tags: ['privacy']
  };
})(util);
