# CHANGELOG - coach-core

## 9.10.0 - 2027-01-02
### Added
* The font advice also checks the size of the fonts. Fonts over 150 kB lower the score, and the advice tells you to subset the fonts and use WOFF2 [#291](https://github.com/sitespeedio/coach-core/pull/291).
* When the site is under EU law (`options.eu`, `--eu` in sitespeed.io), the third party privacy advice names each third party service that comes through a US CDN, for example Siteimprove through Cloudflare. The score does not change [#287](https://github.com/sitespeedio/coach-core/pull/287).

### Changed
* The image size, CSS size and font limits are based on the December 2026 HTTP Archive median for the top 100,000 sites. Images: 800 kB on desktop and 600 kB on mobile (was 700 kB). CSS: 75 kB transfer size and 250 kB uncompressed (was 150 kB and 500 kB), so many more pages get the CSS advice [#289](https://github.com/sitespeedio/coach-core/pull/289) [#290](https://github.com/sitespeedio/coach-core/pull/290) [#291](https://github.com/sitespeedio/coach-core/pull/291).
* The DOM size advice warns from 1400 elements, not 800, as web.dev calls a DOM excessive above 1400 elements. More than 3000 elements gives a lower score [#286](https://github.com/sitespeedio/coach-core/pull/286).
* The third party privacy score counts the third party services, 10 points each, not the share of requests. The same tracker now gives the same score on a small page and on a large page [#287](https://github.com/sitespeedio/coach-core/pull/287).
* The unnecessary headers advice costs 10 points for each kind of header, not 1 point for each response, tells why each header is unnecessary and how to fix it, and each offender names its header [#293](https://github.com/sitespeedio/coach-core/pull/293).
* The JavaScript size advice tells how far over the limits the page is and which script is the largest [#285](https://github.com/sitespeedio/coach-core/pull/285).

### Fixed
* The URL advice finds the session id in the path (`;jsessionid=`, as Java adds it) and other session ids (`PHPSESSID`, `sessionid`, `sid`). The length counts only the path and the query without `utm_` parameters, so a readable URL on a long domain does not get the advice, and the advice shows what to shorten [#292](https://github.com/sitespeedio/coach-core/pull/292).
* The error response advice no longer says that error responses are never cached, and it names the number of errors only once [#288](https://github.com/sitespeedio/coach-core/pull/288).

## 9.9.0 - 2027-01-01
### Added
* New privacy advice that tells when the site is served through a US company: Cloudflare, Akamai, Fastly, Amazon CloudFront, Microsoft Azure Front Door, Vercel or Netlify. The company decrypts all traffic to the site, including cookies and forms, and US law can require it to hand over data. By default the advice is information only and does not change the score. When you tell that the site is under EU law (`options.eu`, `--eu` in sitespeed.io), it is a warning that lowers the privacy score [#283](https://github.com/sitespeedio/coach-core/pull/283).
* The advice for trackers before consent also checks sites under EU law that are tested without a consent (`options.eu` without `options.consent`). The test then gets what a new user gets before they make a choice in the consent dialog, and each tracker that runs is an error [#284](https://github.com/sitespeedio/coach-core/pull/284).
* A HAR advice can set its own weight and severity in its result, so the same advice can be information for one test and a warning for another [#283](https://github.com/sitespeedio/coach-core/pull/283).

## 9.8.0 - 2027-01-01
### Added
* New privacy advice for fonts from Google Fonts. Each font request sends the IP address of the user to Google, and in 2022 a German court found that this breaks the GDPR without consent. The advice tells you to host the fonts yourself. Google Maps, also as an embedded map, is now one of the Google services in the surveillance advice [#275](https://github.com/sitespeedio/coach-core/pull/275).
* New privacy advice for the cookies that your own site sets without `Secure`, `HttpOnly` (for session cookies) or `SameSite`. The advice names each cookie and what it is missing [#276](https://github.com/sitespeedio/coach-core/pull/276).
* New privacy advice for trackers that run without the consent of the user. When sitespeed.io tests with `--browsertime.consent`, it tells the coach if the consent was given. The advice then tells you when the page loads trackers even though the test rejected the consent, or when the test found no consent dialog. Tests without `--browsertime.consent` do not get the advice. It needs a sitespeed.io version that passes the consent to the coach [#278](https://github.com/sitespeedio/coach-core/pull/278).
* New best practice advice for the canonical link. It tells you when the page has no canonical link, has more than one that point to different URLs, or has one that is relative or uses HTTP [#279](https://github.com/sitespeedio/coach-core/pull/279).
* New performance advice for pages that cannot use the back/forward cache, because the main document has `Cache-Control: no-store`. Then the page loads again each time the user goes back or forward [#280](https://github.com/sitespeedio/coach-core/pull/280).
* New performance advice for your own domains that still use HTTP/1.1. It lists each domain with the number of requests. Third party domains are not checked [#281](https://github.com/sitespeedio/coach-core/pull/281).
* New performance advice for CSS that is loaded with `@import`. The browser finds such a file only after it has downloaded and parsed the CSS that imports it, so the first render waits longer [#282](https://github.com/sitespeedio/coach-core/pull/282).

The new advice can make the score of a page lower.

### Fixed
* The scaled images advice said "1 image that are scaled" and "the browser don't need". In Firefox, the render blocking advice used an older text that repeated each large CSS URL with "the magic number TCP window size". It now has the same short text as in Chrome [#272](https://github.com/sitespeedio/coach-core/pull/272).
* The title advice shows the title, so you can see which words to move or remove [#273](https://github.com/sitespeedio/coach-core/pull/273).
* More advice says what is wrong: the too long meta description is shown, each error code lists its URLs, the wrong content types are named, the Google Tag Manager advice shows the container IDs, the YouTube, Facebook and fingerprint advice list the scripts and iframes, and a high layout shift lists the elements that moved [#274](https://github.com/sitespeedio/coach-core/pull/274).
* The referrer advice gave full score to `unsafe-url` and `no-referrer-when-downgrade`, which send the full URL with the query string to other sites. Now both the header and the meta tag are checked, and the last policy in a header list is used, as browsers do [#277](https://github.com/sitespeedio/coach-core/pull/277).

## 9.7.3 - 2026-12-30
### Fixed
* The favicon advice does not count a redirect to the favicon as a broken favicon. A site that redirected the favicon to a versioned URL got "The favicon returned 301. The favicon has no cache time.", although the favicon after the redirect was fine and cached for a year. The redirect advice already counts the redirect [#270](https://github.com/sitespeedio/coach-core/pull/270).
* The example in the README runs: it uses `import`, reads the HAR from a file and shows how to run the DOM advice with Puppeteer or Selenium. Thank you [@M-arcus](https://github.com/M-arcus) for the first fixes in [#130](https://github.com/sitespeedio/coach-core/pull/130) [#271](https://github.com/sitespeedio/coach-core/pull/271).

## 9.7.2 - 2026-12-30
### Fixed
* The long cache advice tells you about cache times shorter than 30 days, not shorter than one year. A site that cached its versioned files for 360 days with `immutable` was told that hundreds of files had a short cache time. The browser removes most files from its cache before a month, so a longer time seldom helps. The advice still recommends one year with `immutable` for versioned files [#266](https://github.com/sitespeedio/coach-core/pull/266).
* The keep-alive advice counts only first party responses. On pages with ads it listed only the ad servers that sync cookies, and you cannot change how a third party handles its connections [#267](https://github.com/sitespeedio/coach-core/pull/267).
* The charset advice names the character set that the page uses, for example windows-1252, and says what can go wrong. Before, it only asked "You are not using charset UTF-8?" [#269](https://github.com/sitespeedio/coach-core/pull/269).
* Fixed the grammar in the mixed content advice [#268](https://github.com/sitespeedio/coach-core/pull/268).

## 9.7.1 - 2026-12-30
### Fixed
* The content type advice counts only first party responses, because you cannot change the headers of a third party [#261](https://github.com/sitespeedio/coach-core/pull/261).
* The mixed content advice does not count the HSTS upgrades that Chrome does itself. Chrome changes the request to HTTPS before it is sent, and the HAR shows it as a 307 response on HTTP. The advice also says when the HTTP responses come from third parties [#262](https://github.com/sitespeedio/coach-core/pull/262).
* The favicon advice says each problem once and lists each favicon with a problem once. A page that requested the same favicon twice got the text and the penalty twice [#263](https://github.com/sitespeedio/coach-core/pull/263).
* The LCP image hints advice lists the LCP image once when it is lazy loaded and also has no `fetchpriority` [#264](https://github.com/sitespeedio/coach-core/pull/264).
* The image size advice counts each file once. A page that loaded an SVG sprite with and without a `#fragment` got the size of the sprite twice [#265](https://github.com/sitespeedio/coach-core/pull/265).

## 9.7.0 - 2026-12-29
### Added
* Ad networks count as companies that make money from data about users. The third party privacy advice used only the name of the service (Google, Facebook, AMP and YouTube), so Google Fonts gave a score of 0 while AppNexus, Amazon Ads and DoubleVerify on the same page did not count. Now all services in the ad category of third-party-web count, and the surveillance advice knows the largest ad tech domains (Xandr/AppNexus, Amazon Ads, DoubleVerify, Integral Ad Science, Comscore, Criteo, The Trade Desk, PubMatic, Magnite, OpenX, Taboola and Outbrain). The privacy score is lower for many pages with ads [#245](https://github.com/sitespeedio/coach-core/pull/245).

### Fixed
* Scripts with `type="module"` or `nomodule` are no longer counted as synchronous scripts in head. A module script is deferred by default, and a browser that supports modules does not load a `nomodule` script. They gave a SPOF error and counted in the DOM render blocking advice [#244](https://github.com/sitespeedio/coach-core/pull/244) [#259](https://github.com/sitespeedio/coach-core/pull/259).
* The SPOF advice does not count a file that Chrome loaded without blocking the render, for example a style sheet that a script adds after a preload, and it does not count files from a subdomain of the site, like a CDN host on the same domain [#249](https://github.com/sitespeedio/coach-core/pull/249) [#253](https://github.com/sitespeedio/coach-core/pull/253).
* The render blocking advice counts a style sheet in head as blocking when the page also preloads it in its `Link` response header. Chrome reports that request as not blocking, so a page with blocking style sheets got "There are no render blocking requests" [#260](https://github.com/sitespeedio/coach-core/pull/260).
* The cache headers, unnecessary headers and compression advice count only first party responses, because you cannot change the headers of a third party. The redirect advice counts a redirect on a subdomain of the site as the site's own [#247](https://github.com/sitespeedio/coach-core/pull/247) [#248](https://github.com/sitespeedio/coach-core/pull/248) [#252](https://github.com/sitespeedio/coach-core/pull/252).
* The cache headers advice skips prefetches for other pages: link prefetches and the prefetches of the Next.js router [#257](https://github.com/sitespeedio/coach-core/pull/257).
* A redirect of the main document that only adds or removes www, or changes to HTTPS, now gets a score of 70 and advice to link to the final URL, instead of a score of 0 [#256](https://github.com/sitespeedio/coach-core/pull/256).
* The long headers advice does not count `Content-Security-Policy`, `Permissions-Policy` and `Link`, which are long by design and are compressed by HTTP/2 and HTTP/3 [#243](https://github.com/sitespeedio/coach-core/pull/243).
* The Strict-Transport-Security advice reads the directives in any case and order, so `includeSubdomains` and a `max-age` after another directive are found [#246](https://github.com/sitespeedio/coach-core/pull/246).
* The lazy loading advice does not count inline images (`data:` URLs), which have nothing to download [#250](https://github.com/sitespeedio/coach-core/pull/250).
* The content type advice accepts `text/vtt` for subtitles and does not check the responses to beacons, which the browser does not read [#251](https://github.com/sitespeedio/coach-core/pull/251) [#254](https://github.com/sitespeedio/coach-core/pull/254).
* The DOM size advice describes its limits as the coach limits [#255](https://github.com/sitespeedio/coach-core/pull/255).
* Updated PageXray to 5.2.1. The default first party no longer matches the name of the site in a subdomain of another site, for example a tracker at se-svt-endpoint.2cnt.net on svt.se [#258](https://github.com/sitespeedio/coach-core/pull/258).

## 9.6.0 - 2026-12-29
### Changed
* Removed the NEL, Reporting-Endpoints, Cross-Origin-Embedder-Policy and Cross-Origin-Resource-Policy advice (`nelHeader`, `reportingEndpointsHeader`, `crossOriginEmbedderPolicyHeader` and `crossOriginResourcePolicyHeader`). They were in the privacy advice on almost every page, but none of them protects the privacy of the user, and most pages do not need COEP or CORP. If you have a budget or a dashboard for these advice, remove it [#240](https://github.com/sitespeedio/coach-core/pull/240).
* Removed the decoding async advice (`decodingAsync`). It fired on almost every page, but browsers already decode most images off the main thread, so it gave little to act on [#238](https://github.com/sitespeedio/coach-core/pull/238).

### Fixed
* The long task advice scores the total blocking time after the first contentful paint, with the Lighthouse limits: up to 200 ms is good and more than 600 ms is poor. Before, each long task cost 20 points whatever its length, so one task of 64 ms gave a warning [#241](https://github.com/sitespeedio/coach-core/pull/241).
* The inline CSS advice accepts inline CSS together with CSS requests on HTTP/2, the same as on HTTP/3: inline the critical CSS and load the rest. Only CSS requests in head without inline CSS cost score [#234](https://github.com/sitespeedio/coach-core/pull/234).
* The third party advice only tells when third parties send more requests or bytes than the site itself. The share of third party requests is in the third party privacy advice, and the two advice showed different percentages [#235](https://github.com/sitespeedio/coach-core/pull/235).
* The font advice allows four fonts (for example regular, italic, bold and bold italic) before it costs score. Before, two fonts gave the advice [#236](https://github.com/sitespeedio/coach-core/pull/236).
* The unnecessary headers advice no longer flags the `server` header, which nearly every response has [#237](https://github.com/sitespeedio/coach-core/pull/237).
* The long cache time advice counts only first party responses, because you cannot change the cache time of a third party [#239](https://github.com/sitespeedio/coach-core/pull/239).
* The referrer policy header advice is info with a lower weight. Browsers today default to `strict-origin-when-cross-origin`, so a page without the header leaks little [#242](https://github.com/sitespeedio/coach-core/pull/242).

## 9.5.0 - 2026-12-29
### Added
* A new performance advice for a large or deep DOM. It uses the Lighthouse limits: it warns above 800 elements, takes more score above 1400 and 3000 elements, and flags a depth of more than 32. Before, the number of DOM elements and the depth were only info, so a page with 4000 elements got no advice [#220](https://github.com/sitespeedio/coach-core/pull/220).

### Fixed
* The JavaScript, CSS, image and page size advice take score step by step. Before, a page just over the limit got the same score as a page far over it: 290 kB of JavaScript scored the same as 2.2 MB, and 766 kB of images the same as 30 MB. Now being over a limit costs 10 points, and the cost grows to the most at four times the limit, so the size scores change for most pages [#228](https://github.com/sitespeedio/coach-core/pull/228).
* The JavaScript size advice does not count scripts that the page prefetches for a later page, for example the checkout scripts in Shopify. The page does not run them [#223](https://github.com/sitespeedio/coach-core/pull/223).
* The Google Analytics advice finds GA4 when a Google tag in Google Tag Manager sends the hits and the measurement ID is not in `google_tag_manager` or in the dataLayer. The advice now reads the ID from the hits [#221](https://github.com/sitespeedio/coach-core/pull/221).
* The surveillance advice also uses the requests of the page, not only scripts and iframes, so it finds services that send data with other requests, for example Google Analytics hits [#222](https://github.com/sitespeedio/coach-core/pull/222).
* The cache headers advice skips responses with `Cache-Control: no-store`, because the server chose not to cache them, and error responses, because the response OK advice reports them. The saved size counts only responses without an `ETag` or `Last-Modified` header: with one of them the browser gets a 304 without the body. Before, the advice could say that the page saves 8.9 MB when it saved a few kB [#225](https://github.com/sitespeedio/coach-core/pull/225) [#229](https://github.com/sitespeedio/coach-core/pull/229).
* The unnecessary headers advice no longer tells you to remove `X-Frame-Options` from HTML pages, where it protects against clickjacking. It flags the header only on responses that are not HTML. It no longer counts the `server` header of third parties, which you cannot change, and it lists each response once [#224](https://github.com/sitespeedio/coach-core/pull/224).
* A page without a referrer policy gets one warning, from the referrer policy header advice. Before, it got two warnings and lost score two times [#226](https://github.com/sitespeedio/coach-core/pull/226).
* The Cross-Origin-Embedder-Policy and Cross-Origin-Resource-Policy advice no longer cost privacy score. They do not protect the privacy of the user, and most pages do not need them. The advice is still there [#231](https://github.com/sitespeedio/coach-core/pull/231).
* The decoding async advice does not count the LCP image, which is the most critical image on the page [#232](https://github.com/sitespeedio/coach-core/pull/232).
* The third party advice no longer says that more bytes come from third parties when the two sizes look the same, for example 2.2 MB and 2.2 MB [#230](https://github.com/sitespeedio/coach-core/pull/230).
* The link preview advice names only the parts that are missing. Before, it always said that the preview had no title and text that you chose [#233](https://github.com/sitespeedio/coach-core/pull/233).
* Fixed the text of the redirect, favicon, many headers and unnecessary headers advice, for example "1 of the redirects are" and "15.1 kB bytes" [#227](https://github.com/sitespeedio/coach-core/pull/227) [#224](https://github.com/sitespeedio/coach-core/pull/224).

## 9.4.8 - 2026-12-27
### Fixed
* The MIME type advice no longer flags binary data that a script loads with `fetch()` when the HAR from Chrome does not have the `Sec-Fetch-Dest` request header. The advice now uses the resource type from Chrome too. The advice and the description tell you to send the right `Content-Type`, and what `X-Content-Type-Options: nosniff` does [#218](https://github.com/sitespeedio/coach-core/pull/218).
* The Google Analytics advice finds GA4 that Google Tag Manager loads, and names the measurement ID, for example G-FVS0NPHWBY. The text no longer says that the page always shares data that the user did not agree to; it tells what Google gets and that you need consent in the EU [#218](https://github.com/sitespeedio/coach-core/pull/218).
* Updated to PageXray 5.2.0 [#219](https://github.com/sitespeedio/coach-core/pull/219):
  * The default first party matches the domain name only as a whole part of the host name. A short domain like di.se made unrelated hosts like doubleclick.net first party, so the third party advice missed them. If you do not set the first party, the third party advice and cookie numbers can change.
  * A cookie without a `Domain` attribute that a third party sets is now a third party cookie.

## 9.4.7 - 2026-12-27
### Fixed
* The third party privacy advice names the services and their number of requests, and tells which of them make the score 0. Before, it counted requests by category with internal names like "utility", and the categories added up to more than the requests, because the Google services were counted twice. The offenders are grouped by service [#217](https://github.com/sitespeedio/coach-core/pull/217).
* The session replay advice names the tool, for example Microsoft Clarity, instead of counting scripts, and tells you when the page loads Microsoft Clarity or Hotjar with two project IDs, so each visit is recorded two times. The text uses plain words, and the link to the research works again [#216](https://github.com/sitespeedio/coach-core/pull/216).
* The surveillance advice names the company and the Google product, for example Google Ads, Google Analytics and Google Tag Manager, instead of listing bare googletagmanager.com URLs [#216](https://github.com/sitespeedio/coach-core/pull/216).

## 9.4.6 - 2026-12-27
### Fixed
* The image size advice lists the images, largest first. Before, it said that the images were too large but showed no offenders. The advice now gives the coach limit and says what to do, starting with the largest images. The description no longer says that images do not affect the first paint: a large image is often the Largest Contentful Paint element [#215](https://github.com/sitespeedio/coach-core/pull/215).
* The page size offenders are sorted by transfer size, largest first, the same as the JavaScript and CSS size offenders [#214](https://github.com/sitespeedio/coach-core/pull/214).

## 9.4.5 - 2026-12-27
### Fixed
* The long task advice lists the script behind each long task, with the duration, the start time, the script URL, the function and what called it, from the Long Animation Frame data in Chrome. Before, the offenders were only "self" or "cross-origin-descendant", which did not help to find the cause. A task in an iframe from another site is named as that, because Chrome gives no script data for it [#210](https://github.com/sitespeedio/coach-core/pull/210).
* The third party cookie advice counts each cookie one time. Before, a cookie that was set again in many responses was counted for each response, so the advice gave too many cookies, listed the same domain again and again and gave a too low score. The offenders now also show the cookie name [#208](https://github.com/sitespeedio/coach-core/pull/208).
* The page title advice gives the score 90 instead of 50 for a title longer than 60 characters. Search engines have no maximum title length, they only cut a long title in the results, so the advice now tells you to put the important words first. The description also says that browsers and screen readers use the title [#212](https://github.com/sitespeedio/coach-core/pull/212).
* The long headers advice is a short summary: how many headers are too long, how many are from third parties and which one is the longest. Before, it had one sentence for each header, which was a wall of text on pages with many ad redirects. The offenders show the header name and length, longest first, and the description says why long headers matter [#213](https://github.com/sitespeedio/coach-core/pull/213).
* The JavaScript and CSS size offenders are sorted by transfer size, largest first [#211](https://github.com/sitespeedio/coach-core/pull/211).
* The page size and JavaScript size advice use the December 2026 median from the HTTP Archive. Before, the page size advice used 2024 numbers and said that the rule fires above the median, which was not true for mobile [#209](https://github.com/sitespeedio/coach-core/pull/209).

## 9.4.4 - 2026-12-26
### Fixed
* The private header advice now checks only first party responses. Before, `Cache-Control: private` from Google Fonts, Google Tag Manager, image CDNs and ad pixels cost 10 points each, so many pages got 0 for headers that they cannot change. The advice also explains that `private` stops a CDN from caching the response, not the browser [#206](https://github.com/sitespeedio/coach-core/pull/206).
* The MIME type advice no longer flags responses that a script loads with `fetch()` or XMLHttpRequest, for example JSON on S3 that is served as `binary/octet-stream`, and no longer flags JSON types such as `application/manifest+json`. The browser does not guess the type of a response that a script reads, so these had no effect [#205](https://github.com/sitespeedio/coach-core/pull/205).
* The CSS size advice checks only the CSS that blocks rendering, when the browser tells which CSS that is (Chrome and Edge). Before, it also flagged CSS that does not delay the first paint, such as CSS for print, while the advice said that it is about render blocking CSS [#204](https://github.com/sitespeedio/coach-core/pull/204).
* The render blocking advice tells in plain words what each request blocks: CSS and scripts in head block the first render, and scripts in body stop the HTML parser. It lists the CSS files too, not only the scripts, and says which requests Chrome could not classify. Before, it said "in body parser blocking", which is Chrome's internal name. The score is the same [#204](https://github.com/sitespeedio/coach-core/pull/204) and [#207](https://github.com/sitespeedio/coach-core/pull/207).
* The `decoding="async"` advice no longer asks for the hint on inline `data:` images and SVG images, such as placeholders and logos. They have no large bitmap to decode, so the hint does nothing for them [#203](https://github.com/sitespeedio/coach-core/pull/203).
* The inline CSS advice no longer suggests HTTP/2 server push, which the browsers have removed, and no longer says that inlining is always faster: inline CSS is not cached for the next page. It now points to a preload link or 103 Early Hints [#202](https://github.com/sitespeedio/coach-core/pull/202).
* The privacy and third party advice is easier to understand, with plain words instead of jargon, an example value for each missing header, and fixed grammar. Some facts were out of date: browsers no longer send the full URL to other sites by default, and Firefox does not block third party cookies [#206](https://github.com/sitespeedio/coach-core/pull/206).
* The JavaScript, CSS and page size advice no longer calls a page "totally crazy" or "insane", and says what the size costs instead [#201](https://github.com/sitespeedio/coach-core/pull/201).

## 9.4.3 - 2026-12-26
### Fixed
* The long task advice now tells long tasks before the first contentful paint from the ones after it. Before, every long task was described as a task that locks the page so the user cannot interact, and cost 20 points. Before the first paint there is nothing to interact with: those tasks make the page stay blank longer, and the first contentful paint advice already scores that delay. A page with heavy work before the first paint got a low score and advice that said the total blocking time was 0 ms. A long task before the first contentful paint now costs 10 points and has its own advice. A task that starts exactly at the first contentful paint is now counted in the total blocking time [#200](https://github.com/sitespeedio/coach-core/pull/200).
* The cache advice no longer counts redirects, such as the redirects before the page and Chrome's internal HSTS redirect, as requests without a cache time. A redirect has no content to cache, and its negative size in the HAR gave the advice "It will save NaN undefined the next access" and a lower score [#198](https://github.com/sitespeedio/coach-core/pull/198).
* The modern image formats advice no longer asks you to convert favicons and touch icons to AVIF or WebP. Icons must stay ICO, PNG or SVG: Safari shows no AVIF or WebP favicon, and iOS needs a PNG touch icon. The advice skips the usual icon paths, because the HAR cannot tell an icon from an image in every browser [#199](https://github.com/sitespeedio/coach-core/pull/199).

## 9.4.2 - 2026-12-19
### Fixed
* The viewport advice no longer says that the browser may use a desktop-width fallback for a page with a fixed viewport width, such as `width=1120` on desktop Wikipedia. The browser uses the width that the page asks for. The advice now gives the width and what it does on a phone, and says that you can ignore it if phones get another page. The score is the same [#195](https://github.com/sitespeedio/coach-core/pull/195).
* The advice texts use the right singular and plural forms. A page with one uncached request got "1 request that are missing a cache time", and a count of 0 gave "0 request". The same fix is in the advice for short cache times, uncompressed requests, requests per domain and third party requests, which also said "requests" after any count [#196](https://github.com/sitespeedio/coach-core/pull/196) and [#197](https://github.com/sitespeedio/coach-core/pull/197).

## 9.4.1 - 2026-12-14
### Fixed
* The referrer policy advice now accepts a `Referrer-Policy` response header. Before, it only looked for a `<meta name="referrer">` tag in the document, so a page that sent the header, which is the better way, got 0 and the advice to add a policy it already had. With a HAR, the header now gives full score. Without the header or a HAR, the advice checks the meta tag as before [#194](https://github.com/sitespeedio/coach-core/pull/194).
* The Content-Security-Policy advice now scores `'unsafe-inline'` for scripts and for styles separately. Before, `'unsafe-inline'` anywhere in the policy, also only in `style-src`, cost 40 points and the advice said that inline scripts can run. Inline scripts are the XSS risk and still cost 40. Inline styles are a smaller risk (injected CSS can change or read parts of the page) and now cost 10, with their own advice. A directive without its own value is checked through `default-src`. A policy that allows both now loses 50 points instead of 40 [#194](https://github.com/sitespeedio/coach-core/pull/194).

## 9.4.0 - 2026-12-13
### Added
* A new best practice rule finds a page that tells search engines to not index it, with `noindex` (or `none`) in a robots meta tag or an `X-Robots-Tag` header. That is right for pages such as a login, but a `noindex` that comes from a test server to production hides the page, or the whole site, from search, and nothing else in a test shows it. The meta tag is checked in every browser, the header when there is a HAR [#191](https://github.com/sitespeedio/coach-core/pull/191).
* A new best practice rule finds JSON-LD structured data that search engines and AI systems cannot use: a block that is not valid JSON, or an item without `@context` or `@type`. Such a block is ignored in full, and nothing on the page shows it. It is not a full schema.org check, and a page without structured data is fine [#192](https://github.com/sitespeedio/coach-core/pull/192).
* A new best practice rule checks the Open Graph tags (`og:title`, `og:description` and `og:image`) that chat apps such as Slack and Teams, and social media, use for the preview of a shared link. Without them the preview has no image and shows what the app guesses. An `og:image` that is not a full URL also counts, because many apps cannot load a relative image [#193](https://github.com/sitespeedio/coach-core/pull/193).
* Updated the technology data from enthec/webappanalyzer to the version from December 10, 2026: 211 new technologies, 123 updated and a new Artificial Intelligence category [#186](https://github.com/sitespeedio/coach-core/pull/186).

### Fixed
* Firefox and Safari no longer get an error for Cumulative Layout Shift. They do not support the Layout Instability API, and the rule then gave a score of 0 with error severity, so every Firefox and Safari test had "Cumulative Layout Shift" at the top of what to fix first and a lower best practice score, for something the page may not even do. The rule now gives full score when the browser cannot measure it, like the Largest Contentful Paint and long task rules already do. The best practice and overall scores for Firefox and Safari go up after the update [#183](https://github.com/sitespeedio/coach-core/pull/183).
* The modern image formats advice now checks the `Content-Type` that the server sent, not the file extension in the URL. An image service that answers a `.jpg` URL with WebP, AVIF or JPEG XL when the browser accepts it was flagged as JPEG: the Guardian and Wikipedia got 0 while they serve modern formats. It also finds images from CSS, such as background images. The rule now needs a HAR, so a test without a HAR (for example Safari) does not get this advice. Thank you [Marcus Müller](https://github.com/M-arcus) for PR [#180](https://github.com/sitespeedio/coach-core/pull/180), and [#185](https://github.com/sitespeedio/coach-core/pull/185).
* A Content-Security-Policy in a `<meta http-equiv>` tag now counts. Before, the rule only read the response header, so a page with a policy in a meta tag got 0 and the advice to add a policy. When there is no header the meta policy is scored the same way, and the advice tells that a header is better, because a meta tag cannot use `frame-ancestors`, `report-uri` or `sandbox`. Fixes [#1](https://github.com/sitespeedio/coach-core/issues/1) [#189](https://github.com/sitespeedio/coach-core/pull/189).
* The jQuery advice gave the error "window.jQuery.fn is undefined" on a page with a global `jQuery` function that is not jQuery, and on a page where `$` is another library, the Coach replaced the page's `jQuery` with that library when it was done. Fixes [#86](https://github.com/sitespeedio/coach-core/issues/86) [#188](https://github.com/sitespeedio/coach-core/pull/188).
* Scaled SVG images are no longer flagged by the "Don't scale images in the browser" advice: a vector image has the same file size at any width. The rule checks for SVG without `new URL()`, which made an earlier fix throw for images without a source. Fixes [#134](https://github.com/sitespeedio/coach-core/issues/134) [#190](https://github.com/sitespeedio/coach-core/pull/190).

## 9.3.0 - 2026-12-04
### Added
* Updated to PageXray 5.1.0 and third-party-web 0.30.0 [#182](https://github.com/sitespeedio/coach-core/pull/182). With the new PageXray, the first and third party advice is more correct: on Wikipedia every request was first party, and in a HAR with pages on different sites every request on the other sites was third party. PageXray also no longer gives negative header sizes for Chrome and counts the cache time from `Expires` from the `Date` header of the response.

### Fixed
* The test web server now listens on 127.0.0.1, because Firefox does not accept 0.0.0.0, and the DOM tests check more of the result, thank you [Marcus Müller](https://github.com/M-arcus) for PR [#181](https://github.com/sitespeedio/coach-core/pull/181).

## 9.2.1 - 2026-05-18
### Fixed
* 9.2.0 generated JS was broken, fixed in [#177](https://github.com/sitespeedio/coach-core/pull/177).

## 9.2.0 - 2026-05-17
### Added
* Vendor the Wappalyzer engine in `lib/technologies/wappalyzer.js` and drop the deprecated `wappalyzer-core` npm package. The upstream package is unmaintained on npm, ships with a `Proprietary` license tag, and prints a deprecation warning on every install even though it is a few hundred lines of zero-dependency pattern matching. The port keeps the same public surface (`setTechnologies`, `setCategories`, `analyze`, `resolve`), the same pattern parsing, and the same implies/excludes resolution — behaviour is unchanged on the existing technology tests (real WordPress HAR fixture, plus the CSP-leak and third-party-headers safety checks). `getWappalyzerCoreVersion()` now reports coach-core's own version, which is the thing that actually changes when the engine changes; the data version stays separately available via `getTechnologiesVersion()` [#169](https://github.com/sitespeedio/coach-core/pull/169).

### Fixed
* Shrink the runtime dependency footprint from eight packages to two. `lodash.sortby`, `json-stable-stringify` and the dev-only `bookmarkletify` were declared but referenced nowhere; `lodash.merge`, `lodash.groupby`, `filter-files` and the dev-only `mkdirp` were one-call helpers replaced with small inline equivalents (the new `lib/support/objectMerge.js` is ported from the same helper sitespeed.io uses in place of `lodash.merge`, where it was verified against the original across 23 edge cases). `dependencies` is now just `pagexray`, `third-party-web` and the vendored Wappalyzer engine [#165](https://github.com/sitespeedio/coach-core/pull/165), [#166](https://github.com/sitespeedio/coach-core/pull/166), [#167](https://github.com/sitespeedio/coach-core/pull/167), [#168](https://github.com/sitespeedio/coach-core/pull/168).
* Drop `connect` and `serve-static` from the test fixture web server in favour of a small native `http` / `http2` handler. The fixture only needed to map a request path to a file under `test/http-server` and stream it back, optionally over http2 with the test certs — a Connect middleware pipeline plus `serve-static` was overkill, and was the last reason to depend on a Connect middleware stack at all [#170](https://github.com/sitespeedio/coach-core/pull/170).
* Migrate the test suite from `mocha` + `chai` + `chai-as-promised` to `ava`, the framework sitespeed.io and browsertime already use. All 45 test files are converted: nested `describe` / `it` is flattened into ava's flat `test('Suite / Case', t => ...)` form so the old grouping stays visible in test names; chai's `should` / `expect` assertions are mapped onto the corresponding `t.is`, `t.deepEqual`, `t.truthy`, `t.regex`, `t.true` / `t.false`. Browser-driven tests keep their per-browser runner setup, but as a single module-level `Map` populated in `test.before` and torn down in `test.after.always`, with `test.serial` + `t.timeout(60_000)` per case [#171](https://github.com/sitespeedio/coach-core/pull/171).
* Bump `third-party-web` to 0.29.2 [#174](https://github.com/sitespeedio/coach-core/pull/174).
* Update to ESLint 10 and align with the sitespeed.io ESLint stack: `eslint` 9.17 → 10.4, `eslint-config-prettier` 9.1 → 10.1.8, `eslint-plugin-prettier` 5.2 → 5.5.5. `@eslint/js` and `globals` were silently transitive under v9 and are now declared explicitly. Drop `FlatCompat` in favour of the flat-config shape ESLint 10 expects natively. Six new `eslint:recommended` findings (`no-useless-assignment` and `preserve-caught-error`) are fixed in place: five `let foo = ''` initializers where every code path reassigned before reading become `let foo;`, and a rethrow in the wappalyzer engine grows a `{ cause: error }` so the original error chains through [#175](https://github.com/sitespeedio/coach-core/pull/175).
* Adopt `eslint-plugin-unicorn` 64, the same major sitespeed.io and browsertime are on. The eslint config moves from `.cjs` to `.js` (ESM) on the way — `eslint-plugin-unicorn` v64 is ESM-only and the package was already `type: module`. The unicorn rule set surfaced 354 findings, 276 of them auto-fixed: a sweep toward modern array methods (`for…of` over `.forEach`, `flatMap` over `map().flat()`, `some` over `findIndex` truthy checks), node-native helpers (`Number.parseInt`, `String.fromCodePoint`, `structuredClone`, `String#slice`, `String#replaceAll`, `String.raw`, `includes`), and tidier conditionals (explicit length checks, no nested ternaries, no useless `undefined`). The remaining hand-fixes are small. The config disables the same six unicorn rules sitespeed.io disables, plus three more that don't fit coach-core's situation: `no-null` (the vendored wappalyzer engine deliberately uses `null` to match the upstream data format), `import-style` (destructured `node:*` imports are clearer than forcing default imports), and `prefer-module` scoped to `lib/dom/**` (those files are not modules — they are IIFE fragments that get concatenated into `dist/coach.min.js` and evaluated in the browser via WebDriver `executeScript`) [#176](https://github.com/sitespeedio/coach-core/pull/176).
* The `terser` build script was running with `--compresss` (three s's). Terser silently treated the typo as an unknown flag and skipped compression entirely, so the shipped `coach.min.js` was mangled-only. Correcting it to `--compress` shrinks the bundle from 54,739 to 52,739 bytes — a ~2 KB win on every release with zero behaviour change [#173](https://github.com/sitespeedio/coach-core/pull/173).
* Drop the unrunnable `eslint-check` npm script. It piped `eslint --print-config .eslintrc.js` (the file is now `eslint.config.cjs`) into `eslint-config-prettier-check`, a binary modern `eslint-config-prettier` no longer ships — the script could not run, and removing it removes confusion [#173](https://github.com/sitespeedio/coach-core/pull/173).
* Backfill HAR tests for fourteen previously untested rules: the eleven HAR privacy rules without coverage (`crossOriginEmbedderPolicyHeader`, `crossOriginOpenerPolicyHeader`, `crossOriginResourcePolicyHeader`, `googleReCaptcha`, `mixedContent`, `nelHeader`, `permissionsPolicyHeader`, `reportingEndpointsHeader`, `thirdPartyCookies`, `thirdPartyPrivacy`, `xContentTypeOptionsHeader`), the HAR-level `avoidRenderBlocking`, and the third-party rules in `bestpractice/thirdParty` and `info/thirdParty`. Header-based rules use a clone-and-inject-header pattern; the third-party rules lean on the existing `www.nytimes.com.har` fixture with `firstParty: 'nytimes\\.com'` set so pagexray classifies off-domain assets correctly. Test count rises from 67 to 101 [#172](https://github.com/sitespeedio/coach-core/pull/172).

## 9.1.0 - 2026-05-14
### Added
* Updated to PageXraty 5.0.0 [#164](https://github.com/sitespeedio/coach-core/pull/164).

## 9.0.1 - 2026-05-07

### Fixed
* The `mimeTypes` HAR performance check no longer flags `204 No Content` responses as missing a recognised content type. A 204 response has no body, so there is nothing to attribute a MIME type to and the rule should not subtract score for it. Thank you [Nate Spector](https://github.com/nspector) for PR [#161](https://github.com/sitespeedio/coach-core/pull/161).
* The `nelHeader` and `reportingEndpointsHeader` HAR privacy rules are now weight 0 so they no longer pull on the aggregate score. Both rules are tagged `severity: 'info'` and describe genuinely opt-in observability headers — most sites have no Reporting-API endpoint to point them at and should not be docked privacy score for that. The advice still surfaces as informational, matching the established pattern in `mimeTypes` [#162](https://github.com/sitespeedio/coach-core/pull/162).

## 9.0.0 - 2026-05-05

### Breaking
* Migrate the package to ECMAScript Modules. `coach-core` is now ESM-only — CommonJS consumers need to switch to `import` (or dynamic `import()`). The minimum supported Node version is bumped from 18 to 20 to match the rest of the sitespeed.io family. Internal CJS conventions (`require`, `module.exports`, `__dirname`) are replaced with ESM equivalents; the public API surface and result shape are unchanged [#146](https://github.com/sitespeedio/coach-core/pull/146).
* The misspelled `survelliance` third-party category key is now spelled `surveillance` — small but visible behaviour change for any consumer that hard-coded the typo [#137](https://github.com/sitespeedio/coach-core/pull/137).

### Added
* New `severity` field on every rule result, with three tiers (`error` / `warn` / `info`) modelled on Lighthouse and axe. Severity is orthogonal to weight: weight controls how strongly a rule pulls on the aggregate score, severity tells a consumer how loudly to surface a finding. Existing `score` and `weight` are unchanged [#143](https://github.com/sitespeedio/coach-core/pull/143).
* New `interactionToNextPaint` DOM performance rule. INP replaced First Input Delay as a Core Web Vital in March 2026, but coach-core had rules for every other Web Vital (LCP, FCP, CLS) and was silently behind on the one Google now ranks against. The rule observes buffered `event` entries via PerformanceObserver, groups them by `interactionId` so a single user interaction's three events (pointerdown, pointerup, click) count as one, and reports the slowest. Thresholds match Google's published p75 cutoffs: ≤200ms good, 200–500ms needs improvement, >500ms poor. Synthetic tests rarely fire interactions, so the rule explicitly handles the no-measurement case rather than scoring zero — INP is best measured with real-user monitoring and the advice text says so [#155](https://github.com/sitespeedio/coach-core/pull/155).
* Four new DOM performance rules covering modern image best practices: `decodingAsync` flags `<img>` elements without a `decoding` hint so non-LCP image decode doesn't block the main thread; `lazyLoadingImages` flags below-the-fold images that aren't `loading="lazy"` (the threshold deliberately overshoots — more than two viewport heights below the current scroll position — so images just out of view aren't penalised); `modernImageFormats` flags `<img>` that ships a JPEG/PNG/GIF without an AVIF or WebP alternative through `<picture>` or its own `srcset`; `lcpImageHints` scores priority hints on the LCP image (`fetchpriority="high"` recommended, `loading="lazy"` forbidden) [#157](https://github.com/sitespeedio/coach-core/pull/157).
* Modern privacy / security header rules on the HAR side: `permissionsPolicyHeader`, `xContentTypeOptionsHeader` [#138](https://github.com/sitespeedio/coach-core/pull/138), and the cross-origin isolation trio `crossOriginOpenerPolicyHeader`, `crossOriginEmbedderPolicyHeader`, `crossOriginResourcePolicyHeader` [#139](https://github.com/sitespeedio/coach-core/pull/139).
* Two DOM privacy rules that the HAR side cannot see: `iframeSandbox` (flags cross-origin iframes without a sandbox attribute) and `referrerPolicy` (flags pages with no `<meta name="referrer">`) [#139](https://github.com/sitespeedio/coach-core/pull/139).
* New `sessionReplay` DOM privacy rule that flags pages embedding session-recording tools (Hotjar, FullStory, Microsoft Clarity, LogRocket, Smartlook, Mouseflow, Quantum Metric, Inspectlet, Lucky Orange, Crazy Egg). Kept separate from the surveillance rule because the remediation is different — these tools have legitimate uses but the privacy concern is real, so the advice is "configure input redaction, get explicit consent, know where the recordings live" rather than "stop using them" [#153](https://github.com/sitespeedio/coach-core/pull/153).
* New `nelHeader` and `reportingEndpointsHeader` HAR privacy rules — thin presence checks for the Network Error Logging and Reporting-API headers. Severity `info` because these are observability headers, not security baselines [#150](https://github.com/sitespeedio/coach-core/pull/150).
* Two DOM bestpractice rules: `viewport` (flags missing viewport meta, missing `width=device-width`, and the patterns that disable pinch-to-zoom) and `imageAltText` (flags `<img>` without an `alt` attribute, accepting `alt=""`, `role="presentation" / "none"` and `aria-hidden="true"` as valid markers for decorative images) [#140](https://github.com/sitespeedio/coach-core/pull/140).
* `lib/technologies/VERSION.json` records source URL, upstream SHA and sync date for the bundled fingerprint catalogue, exposed via a new `coach.getTechnologiesVersion()` accessor next to `getWappalyzerCoreVersion()` and `getThirdPartyWebVersion()` [#144](https://github.com/sitespeedio/coach-core/pull/144).

### Changed
* Score the Content-Security-Policy header on its directives instead of its byte length. The previous heuristic (deduct 50 if the header value was longer than 150 chars) didn't reflect any real-world property and the comparison was reading `.length` on the array of header values rather than on the value string, so the deduction never actually fired. The new rule deducts for `'unsafe-inline'` and `'unsafe-eval'`, for missing `default-src` / `script-src`, and for missing `object-src 'none'`; the `'unsafe-inline'` deduction is suppressed when `'strict-dynamic'` is paired with a nonce or hash, which is the modern strict-CSP shape [#151](https://github.com/sitespeedio/coach-core/pull/151).
* The `largestContentfulPaint` rule no longer scores `fetchpriority` and `loading` hints on the LCP image. Those checks moved into the new `lcpImageHints` rule above so a consumer can tell "the hero image is slow" apart from "the hero image's hints are wrong" — different remediations, separate scores [#157](https://github.com/sitespeedio/coach-core/pull/157).
* Modernise the rule set: delete `dom/bestpractice/spdy.js` (SPDY no longer in browsers since 2016); rewrite `dom/privacy/surveillance.js` to scan `<script src>` and `<iframe src>` for known surveillance hostnames using exact-suffix host matching (no more `document.domain`, no more substring matches); update `dom/privacy/ga.js` to also detect GA4 (`gtag` + `dataLayer` config with `G-…` measurement id); replace the "HTTP/3 is new" placeholder in `dom/performance/inlineCss.js` with real advice; reweight `amp` (10 → 1) and `jquery` (4 → 1); drop SPDY from `isHTTP2` [#138](https://github.com/sitespeedio/coach-core/pull/138).
* Refresh stale rule thresholds across the rule set: `metaDescription` 155 → 160 chars (matches Google's modern search-results display); `cacheHeadersLong` floor 30 days → 1 year (modern best practice for content-hashed URLs with `immutable`); `strictTransportSecurityHeader` max-age floor 6 months → 1 year (HSTS preload list minimum); `cacheHeaders` weight 30 → 6 (in line with the rest of the rule set, which sits at 1–10); `pageSize` 1 / 2 MB → 2 / 3 MB mobile / desktop (HTTP Archive 2024 medians); `cssSize` 120 / 400 KB → 150 / 500 KB; `javascriptSize` 120 / 500 KB → 250 / 800 KB; `optimalCssSize` 14.5 → 25 KB with the dated "magic number TCP window" framing dropped. Several rule descriptions and advice strings were rewritten to drop dated framings and to point at the modern reference [#154](https://github.com/sitespeedio/coach-core/pull/154).
* Extend the surveillance hostname list from 10 entries to 32, grouped and commented by company (X / Twitter, LinkedIn, TikTok, Snapchat, Pinterest, Reddit, Bing Ads, Yandex Metrica, Baidu Tongji on top of the existing Google / Meta / YouTube set). Session-replay tools deliberately stay out of this list and have their own rule [#152](https://github.com/sitespeedio/coach-core/pull/152).
* Tune severity on four rules that needed editorial intent rather than the weight-derived default: `thirdPartyPrivacy` (sharing user data with third parties) `info` → `warn`; `thirdParty` (too many third-party requests) `info` → `warn`; `spof` (frontend single point of failure) `info` → `error`; `googleTagManager` `info` → `warn` [#158](https://github.com/sitespeedio/coach-core/pull/158).
* Declare an explicit `severity` on the seven 9.0 rules that still leaned on the `severity.fromWeight()` fallback, so each value reflects editorial intent: `viewport` `warn`; `imageAltText` `info`; `iframeSandbox` `info`; `referrerPolicy` `warn`; `crossOriginOpenerPolicyHeader` `warn`; `crossOriginEmbedderPolicyHeader` `info`; `crossOriginResourcePolicyHeader` `info` [#159](https://github.com/sitespeedio/coach-core/pull/159).
* Sync the bundled technology catalogue (`lib/technologies/*.json`, `categories.json`, `groups.json`) from `enthec/webappanalyzer@c2855b46` (2026-04-17). About sixteen months of upstream churn since the previous sync, net ~36 000 lines of new fingerprints [#144](https://github.com/sitespeedio/coach-core/pull/144).
* Bump `third-party-web` to 0.29.0 [#145](https://github.com/sitespeedio/coach-core/pull/145).
* Drop `bluebird` from runtime dependencies — native promises cover everything coach-core needs and the package was effectively unused [#156](https://github.com/sitespeedio/coach-core/pull/156).
* Modernise the GitHub Actions workflow: bump `actions/checkout` to v6.0.2, `actions/setup-node` to v6.4.0 (with npm cache enabled), replace the deprecated apt-key Chrome install with a one-liner, replace the unmaintained third-party `xvfb-action` with `xvfb-run`, expand the Node matrix to 20 / 22 / 24, drop test/dom and test/api/domTest.js from `npm test` (test runner needs a separate rewrite — see #147 if you want them back). New `dependabot.yml` keeps SHA pins current going forward [#141](https://github.com/sitespeedio/coach-core/pull/141).
* Bump browsertime devDep to 27.0.0 (no runtime impact — coach-core has no runtime browsertime dep, only the dev test runner used to).

### Fixed
* HSTS rule no longer scores 100 silently on an HTTPS page that is missing the Strict-Transport-Security header. Several other rules had small typos and dead branches that masked their advice text or scoring: dangling template literals in the FCP / LCP "good" branches (advice was being built and discarded), an off-by-one in `fullyLoaded.js` that skipped the first resource, an operator-precedence bug in `unnecessaryHeaders.js` that silently broke the cache-control + expires check, an assignment instead of `-=` in `thirdPartyCookies.js` that flattened the score regardless of cookie count, plus dead `score;` and `if (score === undefined)` blocks in HSTS [#137](https://github.com/sitespeedio/coach-core/pull/137).
* Wappalyzer no longer attributes technologies named in a page's Content-Security-Policy header to the page itself. Wappalyzer regex-matches patterns like `s3[^ ]*amazonaws.com` against header values, so a benign CSP allowlist (Wikipedia's CSP names an S3 bucket to permit embedded photos) was getting attributed as "uses S3". The technology detector now strips `content-security-policy*` headers before handing the asset response to Wappalyzer, and pins the URL and HTML body to the document itself rather than letting them drift to a later asset in the loop [#149](https://github.com/sitespeedio/coach-core/pull/149).
* `lib/har/thirdParty.js` no longer mutates the imported `third-party-web` entity object's `categories` array — side-effects could leak across pages and across consumers [#137](https://github.com/sitespeedio/coach-core/pull/137).
* LCP "poor" advice text said "slower than 4.5 seconds" but the threshold is 4 seconds; text now matches the threshold [#137](https://github.com/sitespeedio/coach-core/pull/137).
* Restore the DOM-rule test infrastructure that had been silently dead since the browsertime 23 upgrade. The old runner called `loadAndWait` and `runScript` on a `BrowsertimeEngine` instance; those methods only exist on the internal `SeleniumRunner` class and were never on the public engine, so the tests blew up the moment they tried to register. The runner is now a thin wrapper around `selenium-webdriver` (drivers managed by Selenium Manager — no path config required), and the broken async-`describe` pattern in every DOM test file is replaced with the standard async `before` / `after` hooks. `npm test` continues to run the no-browser suites; `npm run test:browser` now actually drives a browser instead of silently no-op-ing [#148](https://github.com/sitespeedio/coach-core/pull/148).

## 8.1.3 - 2025-08-04
### Fixed
* Reverted svg images in avoidScalingImages check released in 8.1.2 since it was causing errors. Lets work on a fir for it later and revert it for now [#135](https://github.com/sitespeedio/coach-core/pull/135).

## 8.1.2 - 2025-08-01
### Fixed
* Don't check svg images in avoidScalingImages check, thank you [Marcus Müller](https://github.com/M-arcus) for PR [#129](https://github.com/sitespeedio/coach-core/pull/129).
* Add zstd to encoding check, thank you [Marcus Müller](https://github.com/M-arcus) for PR [#128](https://github.com/sitespeedio/coach-core/pull/128).
* Make sure we use wappalyzer that is MIT [#133](https://github.com/sitespeedio/coach-core/pull/133).

## 8.1.1 - 2024-12-28
### Fixed
* Fix broken minified release.

## 8.1.0 - 2024-12-28
### Added
* Use latest data from https://github.com/enthec/webappanalyzer [#114](https://github.com/sitespeedio/coach-core/pull/114).
* Use third part web 0.26.2 [#113](https://github.com/sitespeedio/coach-core/pull/113)

### Fixed
* Update dev dependencies  [#115](https://github.com/sitespeedio/coach-core/pull/115),  [#116](https://github.com/sitespeedio/coach-core/pull/116) and [#117](https://github.com/sitespeedio/coach-core/pull/117).

## 8.0.2 - 2023-08-31
### Fixed
* Another update to PageXray with a safer HTTP header check.

## 8.0.1 - 2023-08-31
### Fixed
* Updated PageXray.

## 8.0.0 - 2023-08-30
### Added
* Expose third party web and wappalyzer versions [#111](https://github.com/sitespeedio/coach-core/pull/111).

### Fixed
* Updated to Wappalyzer 6.10.66 [#110](https://github.com/sitespeedio/coach-core/pull/110).
* Updated third party web 0.24.0 [#108](https://github.com/sitespeedio/coach-core/pull/108).
* Fix correct LCP attribute [#107](https://github.com/sitespeedio/coach-core/pull/107).

### Changed
* Remove advice about disableFLoCHeader [#106](https://github.com/sitespeedio/coach-core/pull/106).

## 7.2.1 - 2023-06-22
### Fixed
* Catch if local storage or session storage isn't accessible.

## 7.2.0 - 2023-06-12
### Added
* Upgraded to third party web 0.23.0. [#98](https://github.com/sitespeedio/coach-core/pull/98).
* Upgraded to latest wappalyzer [#100](https://github.com/sitespeedio/coach-core/pull/100).
### Fixed
* Make sure to skip advice if Chrome is missing FCP [#95](https://github.com/sitespeedio/coach-core/pull/95).
* Update dev dependencies

## 7.1.3 - 2023-02-10
### Fixed
* Fixed exporting to work with ESM modules too.
## 7.1.2 - 2022-05-05
### Fixed
* Upgraded to PageXray 4.4.2 and Third Party Web 0.17.1.
## 7.1.1 - 2022-04-13
### Fixed
* Upgraded to PageXray 4.4.1 and Third Party Web 0.15.0.

## 7.1.0 - 2022-02-06
### Added
* Upgraded to PageXray 4.0.0.
* Upgraded to third party web 0.13.0.
## 7.0.0 - 2021-12-01

### Changed
* Moved AMP advice to best practice instead of privacy [#67](https://github.com/sitespeedio/coach-core/pull/67).
* Increased favicon max size advice from 5 to 10 kb [#68](https://github.com/sitespeedio/coach-core/pull/68)
* Renamed the fastRender advice to avoidRenderBlocking [#73](https://github.com/sitespeedio/coach-core/pull/73)
* Remove the third party async advice [#74](https://github.com/sitespeedio/coach-core/pull/74)
* Updated the layout shift advice to use cumulative layout shift [#75](https://github.com/sitespeedio/coach-core/pull/75)
* Changed id of the Google Tag Manager advice [#79](https://github.com/sitespeedio/coach-core/pull/79)
### Added
* Updated third-party-web to 0.12.6.
* Use Chrome(ium) render blocking information to know if a request is render blocking or not [#66](https://github.com/sitespeedio/coach-core/pull/66).
* Report offending JavaScript assets if the JavaScript max limits kicks in [#70](https://github.com/sitespeedio/coach-core/pull/70).
* New largest contentful paint advice [#76](https://github.com/sitespeedio/coach-core/pull/76).
* New first contentful paint advice [#77](https://github.com/sitespeedio/coach-core/pull/77).
* Added TBT in the CPU longtask advice [#80](https://github.com/sitespeedio/coach-core/pull/80).
* Report content and transfer size for offending URLs [#81](https://github.com/sitespeedio/coach-core/pull/81).
* Report offending assets with transfer/content size for page size limit [#82](https://github.com/sitespeedio/coach-core/pull/82).

### Fixed
* Fix cases when JQuery is undefined. Thank you [shubham jajodia](https://github.com/jajo-shubham) for PR [#64](https://github.com/sitespeedio/coach-core/pull/64).
* A better way to find offending layout shifters. Thank you [shubham jajodia](https://github.com/jajo-shubham) for PR [#65](https://github.com/sitespeedio/coach-core/pull/65).
* Removed mentions aboout server push [#69](https://github.com/sitespeedio/coach-core/pull/69)
* Added more information on how to debug CPU advice [#71](https://github.com/sitespeedio/coach-core/pull/71).

## 6.4.3 - 2021-07-21
### Fixed
* Updated to latest PageXray and Third patrty web 0.12.4.
## 6.4.2 - 2021-07-05

### Fixed
* Make sure JQuery refs are set back to original ref [#62](https://github.com/sitespeedio/coach-core/pull/62) see [#61](https://github.com/sitespeedio/coach-core/issues/61).
## 6.4.1 - 2021-06-23
### Fixed
* Use all headers for Wappalyzer (before only the main document was used) [#60](https://github.com/sitespeedio/coach-core/pull/60).
## 6.4.0 - 2021-06-02
### Added
* Updated to PageXray 4.2.0 that adds support for getting render blocking info in Chrome.
* Update wappalyzer-core from 6.5.32 to 6.6.0 [#57](https://github.com/sitespeedio/coach-core/pull/57)

### Fixed
* Only look for GET request for private and caching headers [#55](https://github.com/sitespeedio/coach-core/pull/55). See [#53](https://github.com/sitespeedio/coach-core/issues/53).

## 6.3.3 - 2021-04-14
### Fixed
* Updated the link about FLOC to use https://www.eff.org/deeplinks/2021/03/googles-floc-terrible-idea.
## 6.3.2 - 2021-04-13
### Fixed
* Catch when you test a URL without a domain see https://github.com/sitespeedio/sitespeed.io/issues/3043
## 6.3.1 - 2021-04-09
### Fixed
* Better check for the new FLoC privacy advice.
## 6.3.0 - 2021-04-09
### Added
* New privacy advice that looks for header to disable of FLoC in Chrome.
## 6.2.0 - 2021-04-08
### Added
* Updated to PageXray 4.1.0 and wappalyzer-core 6.5.32 [#51](https://github.com/sitespeedio/coach-core/pull/51).
## 6.1.0 - 2021-02-22
### Added
* Added new privacy check that checks if Google reCAPTCHA is used [#49](https://github.com/sitespeedio/coach-core/pull/49).
## 6.0.1 - 2020-12-21
### Fixed
* Fixed the third party cookie advice description.
## 6.0.0 - 2020-12-18
### Added
* Added Element Timings, Paint Timings and Largest Contentful Paint [#16](https://github.com/sitespeedio/coach-core/pull/16).
* Added CLS advice [#18](https://github.com/sitespeedio/coach-core/pull/18).
* Added Long Task advice [#17](https://github.com/sitespeedio/coach-core/pull/17).
* Added support for HTTP3 [#26](https://github.com/sitespeedio/coach-core/pull/26).
* New info section where we share info third party statistics from third party web [#29](https://github.com/sitespeedio/coach-core/pull/29).
* New technology section with where Wappalyzer is used to get info [#28](https://github.com/sitespeedio/coach-core/pull/28).
* Added advice to avoid third party cookies [#39](https://github.com/sitespeedio/coach-core/pull/39).
* Upgraded to PageXray 3.0.0 [#38](https://github.com/sitespeedio/coach-core/pull/38).
* Added advice to avoid fingerprinting [#37](https://github.com/sitespeedio/coach-core/pull/37).
### Changed
* Remove RUM Speed Index [#12](https://github.com/sitespeedio/coach-core/pull/12).
* Remove First Paint and timings calculated from the Navigation Timing API [#15](https://github.com/sitespeedio/coach-core/pull/15).
* Removed the advice for PUSH [#26](https://github.com/sitespeedio/coach-core/pull/26).
* Removed the accesibilty advice [#32](https://github.com/sitespeedio/coach-core/pull/32). If you are a sitespeed.io use `--axe`. It's better to use AXE-core that gives better advice than the old coach advice.
* Fully use the third-party-web to know about third parties instead of home grown solution.

### Tech
* Use const/let instead of var [#24](https://github.com/sitespeedio/coach-core/pull/24) and [#25](https://github.com/sitespeedio/coach-core/pull/25).
* Expose PageXray and third-party-web in the API [#23](https://github.com/sitespeedio/coach-core/pull/23).
* Updated dev dependencies.

### Fixed
* Testing for JQuery removed the $ reference on the page [#22](https://github.com/sitespeedio/coach-core/pull/22).

## 5.1.1 - 2020-08-18
### Fixed
* Updated third party web to 0.12.2.

## 5.1.0 - 2020-06-21
### Fixed
* Updated third party web to 0.12.0.

## 5.0.2 - 2020-06-20
### Fixed
* Updated to latest PageXray.

## 5.0.1 - 2020-03-23
### Fixed
* Remove NodeJS 12 limit. Running 10 is still ok.

## 5.0.0 - 2020-03-11
### Changed
* Moved out core functionality from the Coach to coach-core. For earlier releases checkout the [changelog in the coach](https://github.com/sitespeedio/coach/blob/master/CHANGELOG.md).
