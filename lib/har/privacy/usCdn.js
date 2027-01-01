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

export default {
  id: 'usCdn',
  title: 'Know that a US company handles the traffic to your site',
  description:
    'A CDN or a bot protection in front of your server decrypts all traffic to the site, including cookies and what users write in forms. When that company is from the US, US law can require it to hand over data. If your users are in the EU, check that your agreement with the company covers this, for example with an EU-only option. This advice does not change the score.',
  weight: 0,
  severity: 'info',
  tags: ['privacy', 'server'],
  processPage: function (page) {
    // The last one, because Chrome adds its own HSTS redirect with the same URL
    const document = page.assets.findLast(
      (asset) => asset.url === page.finalUrl
    );
    const response = (document && document.headers.response) || {};
    const provider = providers.find((provider) =>
      Object.entries(provider.headers).some(([name, value]) =>
        (response[name] || []).some((header) => value.test(header))
      )
    );

    return {
      score: provider ? 99 : 100,
      offending: provider ? [document.url] : [],
      advice: provider
        ? 'The site is served through ' +
          provider.name +
          ', a US company. ' +
          provider.name +
          ' decrypts all traffic to the site, including cookies and forms, and US law can require it to hand over data. If your users are in the EU, check that your agreement covers this.'
        : ''
    };
  }
};
