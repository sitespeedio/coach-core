import test from "ava";
import usCdn from "../../../lib/har/privacy/usCdn.js";

function page(response) {
  return {
    finalUrl: "https://www.example.com/",
    assets: [
      {
        url: "https://www.example.com/",
        status: 307,
        headers: { response: { "cf-ray": ["hsts"] } },
      },
      { url: "https://www.example.com/", status: 200, headers: { response } },
      {
        url: "https://cdn.example.net/a.js",
        headers: { response: { server: ["cloudflare"] } },
      },
    ],
  };
}

test("US CDN / does not flag a document from your own server", (t) => {
  const result = usCdn.processPage(page({ server: ["nginx"] }));
  t.is(result.score, 100);
  t.is(result.offending.length, 0);
  t.is(result.advice, "");
});

test("US CDN / names Cloudflare from the cf-ray header", (t) => {
  const result = usCdn.processPage(
    page({ "cf-ray": ["a7320671786fc29d-VIE"] }),
  );
  t.is(result.score, 99);
  t.deepEqual(result.offending, ["https://www.example.com/"]);
  t.is(
    result.advice,
    "The site is served through Cloudflare, a US company. Cloudflare decrypts all traffic to the site, including cookies and forms, and US law can require it to hand over data. If your users are in the EU, check that your agreement covers this.",
  );
});

test("US CDN / names Akamai from the Server header", (t) => {
  const result = usCdn.processPage(page({ server: ["AkamaiGHost"] }));
  t.true(result.advice.startsWith("The site is served through Akamai,"));
});

test("US CDN / names Fastly from the X-Served-By header", (t) => {
  const result = usCdn.processPage(
    page({ "x-served-by": ["cache-lhr-egll1980070-LHR"] }),
  );
  t.true(result.advice.startsWith("The site is served through Fastly,"));
});
