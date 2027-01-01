import test from 'ava';
import cookieFlags from '../../../lib/har/privacy/cookieFlags.js';

function page(assets, finalUrl = 'https://www.example.com/') {
  return {
    finalUrl,
    assets: assets.map(([url, setCookie]) => ({
      url,
      headers: { response: setCookie ? { 'set-cookie': setCookie } : {} }
    }))
  };
}

test('Cookie flags / a cookie with all flags is OK', (t) => {
  const result = cookieFlags.processPage(
    page([
      [
        'https://www.example.com/',
        ['JSESSIONID=[REMOVED]; Path=/; Secure; HttpOnly; SameSite=Lax']
      ]
    ])
  );
  t.is(result.score, 100);
  t.is(result.advice, '');
});

test('Cookie flags / missing flags are named per cookie', (t) => {
  const result = cookieFlags.processPage(
    page([
      [
        'https://www.example.com/',
        ['JSESSIONID=1; Path=/\nconsent=yes; Secure; SameSite=Lax']
      ],
      ['https://www.example.com/app.js', ['JSESSIONID=2; Path=/']],
      ['https://tracker.example.org/pixel', ['uid=3; Path=/']]
    ])
  );
  t.deepEqual(result.offending, ['JSESSIONID: no Secure, HttpOnly, SameSite']);
  t.is(result.score, 75);
  t.is(
    result.advice,
    '1 cookie can also be sent over HTTP because it has no Secure attribute: JSESSIONID. 1 session cookie can be read by JavaScript because it has no HttpOnly attribute: JSESSIONID. 1 cookie has no SameSite attribute, so the browser decides if it is sent with requests from other sites: JSESSIONID.'
  );
});

test('Cookie flags / a page on HTTP is not checked', (t) => {
  const result = cookieFlags.processPage(
    page([['http://www.example.com/', ['a=1']]], 'http://www.example.com/')
  );
  t.is(result.score, 100);
});
