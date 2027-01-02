// Response headers, and their values, that only these US companies set
const providers = [
  { name: 'Cloudflare', headers: { 'cf-ray': /./, server: /^cloudflare/i } },
  {
    name: 'Akamai',
    headers: {
      'akamai-grn': /./,
      'akamai-cache-status': /./,
      server: /^akamai/i
    }
  },
  {
    name: 'Fastly',
    headers: { 'x-fastly-request-id': /./, 'x-served-by': /^cache-/i }
  },
  { name: 'Amazon CloudFront', headers: { 'x-amz-cf-id': /./ } },
  { name: 'Microsoft Azure Front Door', headers: { 'x-azure-ref': /./ } },
  { name: 'Vercel', headers: { 'x-vercel-id': /./, server: /^vercel/i } },
  { name: 'Netlify', headers: { 'x-nf-request-id': /./, server: /^netlify/i } }
];

/**
 * The US company that served a response, from its headers.
 * @param {object} response The response headers, name to a list of values
 * @returns {string|undefined} The name of the company
 */
export function findUsProvider(response = {}) {
  const provider = providers.find((provider) =>
    Object.entries(provider.headers).some(([name, value]) =>
      (response[name] || []).some((header) => value.test(header))
    )
  );
  return provider && provider.name;
}

export default {
  id: 'usCdn',
  title: 'Know that a US company handles the traffic to your site',
  description:
    'A CDN or a bot protection in front of your server decrypts all traffic to the site, including cookies and what users write in forms. When that company is from the US, US law can require it to hand over data. If your users are in the EU, check that your agreement with the company covers this, for example with an EU-only option. This advice changes the score only when you tell that the site is under EU law (--eu in sitespeed.io).',
  weight: 0,
  severity: 'info',
  tags: ['privacy', 'server'],
  processPage: function (page, domAdvice, options) {
    // The last one, because Chrome adds its own HSTS redirect with the same URL
    const document = page.assets.findLast(
      (asset) => asset.url === page.finalUrl
    );
    const provider = findUsProvider(document && document.headers.response);

    if (!provider) {
      return { score: 100, offending: [], advice: '' };
    }

    const served =
      'The site is served through ' +
      provider +
      ', a US company' +
      (options && options.eu
        ? ' that decrypts all traffic to the site. '
        : '. ');
    return options && options.eu
      ? {
          score: 50,
          weight: 5,
          severity: 'warn',
          offending: [document.url],
          advice:
            served +
            'US law can require it to hand over data, and the transfer to the US rests on the EU-US Data Privacy Framework, which can be struck down like the two before it. Consider an EU company or an EU-only option.'
        }
      : {
          score: 99,
          offending: [document.url],
          advice:
            served +
            provider +
            ' decrypts all traffic to the site, including cookies and forms, and US law can require it to hand over data. If your users are in the EU, check that your agreement covers this.'
        };
  }
};
