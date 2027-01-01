import * as util from '../util.js';

// Names that are often used for the session of a logged in user
const sessionCookie = /sess|^sid$|^auth|jsessionid/i;

function parseCookie(setCookie) {
  const [nameValue, ...attributes] = setCookie.split(';');
  const flags = new Set(
    attributes.map((attribute) => attribute.split('=')[0].trim().toLowerCase())
  );
  return { name: nameValue.split('=')[0].trim(), flags };
}

export default {
  id: 'cookieFlags',
  title: 'Set Secure, HttpOnly and SameSite on your cookies',
  description:
    'A cookie without Secure is also sent over HTTP, where others on the network can read it. A cookie without HttpOnly can be read by JavaScript, so a script that is injected into the page (XSS) can take the session of the user. Without SameSite, it depends on the browser if the cookie is sent with requests from other sites. Only the cookies that your own site sets are checked.',
  weight: 5,
  severity: 'warn',
  tags: ['cookies', 'privacy'],
  processPage: function (page) {
    const finalUrl = page.finalUrl || page.url || '';
    if (!finalUrl.startsWith('https://')) {
      return { score: 100, offending: [], advice: '' };
    }
    const firstParty = page.firstPartyRegEx
      ? new RegExp(page.firstPartyRegEx)
      : undefined;
    const pageHost = util.getHostname(finalUrl);

    // A cookie can be set in many responses: check it one time
    const cookies = new Map();
    for (const asset of page.assets) {
      const host = util.getHostname(asset.url);
      if (firstParty ? !firstParty.test(host) : host !== pageHost) {
        continue;
      }
      for (const header of asset.headers.response['set-cookie'] || []) {
        for (const line of header.split('\n')) {
          const cookie = parseCookie(line);
          if (cookie.name && !cookies.has(cookie.name)) {
            cookies.set(cookie.name, cookie);
          }
        }
      }
    }

    const noSecure = [];
    const noHttpOnly = [];
    const noSameSite = [];
    const offending = [];
    for (const { name, flags } of cookies.values()) {
      const missing = [];
      if (!flags.has('secure')) {
        noSecure.push(name);
        missing.push('Secure');
      }
      if (sessionCookie.test(name) && !flags.has('httponly')) {
        noHttpOnly.push(name);
        missing.push('HttpOnly');
      }
      if (!flags.has('samesite')) {
        noSameSite.push(name);
        missing.push('SameSite');
      }
      if (missing.length > 0) {
        offending.push(name + ': no ' + missing.join(', '));
      }
    }

    const advice = [];
    if (noSecure.length > 0) {
      advice.push(
        util.plural(noSecure.length, 'cookie') +
          ' can also be sent over HTTP because ' +
          (noSecure.length === 1 ? 'it has' : 'they have') +
          ' no Secure attribute: ' +
          noSecure.join(', ') +
          '.'
      );
    }
    if (noHttpOnly.length > 0) {
      advice.push(
        util.plural(noHttpOnly.length, 'session cookie') +
          ' can be read by JavaScript because ' +
          (noHttpOnly.length === 1 ? 'it has' : 'they have') +
          ' no HttpOnly attribute: ' +
          noHttpOnly.join(', ') +
          '.'
      );
    }
    if (noSameSite.length > 0) {
      advice.push(
        util.plural(noSameSite.length, 'cookie') +
          ' ' +
          (noSameSite.length === 1 ? 'has' : 'have') +
          ' no SameSite attribute, so the browser decides if ' +
          (noSameSite.length === 1 ? 'it is' : 'they are') +
          ' sent with requests from other sites: ' +
          noSameSite.join(', ') +
          '.'
      );
    }

    return {
      score: Math.max(
        0,
        100 -
          noSecure.length * 10 -
          noHttpOnly.length * 10 -
          noSameSite.length * 5
      ),
      offending,
      advice: advice.join(' ')
    };
  }
};
