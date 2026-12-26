(function (util) {
  'use strict';

  const offending = [];
  let score = 0;
  let totalDuration = 0;
  let totalBlockingTime = 0;
  let longTasksBeforeFirstContentfulPaint = 0;
  let totalDurationFirstContentFulPaint = 0;
  let advice = 'The page do not have any CPU Long Tasks.';
  let fcp;

  const supported = PerformanceObserver.supportedEntryTypes;
  if (!supported || !supported.includes('longtask')) {
    advice = 'The Long Task API is not supported in this browser.';
  } else {
    const longTaskObserver = new PerformanceObserver(() => {});
    longTaskObserver.observe({ type: 'longtask', buffered: true });
    fcp =
      performance.getEntriesByName('first-contentful-paint').length > 0
        ? performance.getEntriesByName('first-contentful-paint')[0].startTime
        : undefined;

    for (let entry of longTaskObserver.takeRecords()) {
      totalDuration += entry.duration;
      // Before the first paint the user cannot interact, and the
      // firstContentfulPaint advice already scores the delay
      if (fcp && entry.startTime < fcp) {
        score += 10;
        longTasksBeforeFirstContentfulPaint++;
        totalDurationFirstContentFulPaint += entry.duration;
      } else {
        score += 20;
        if (fcp) {
          totalBlockingTime += entry.duration - 50;
        }
      }
      offending.push(entry.name);
    }
  }

  const longTasksAfterFirstContentfulPaint =
    offending.length - longTasksBeforeFirstContentfulPaint;

  return {
    id: 'longTasks',
    title: 'Avoid CPU Long Tasks',
    description:
      'Long CPU tasks lock the thread. To the user this is commonly visible as a "locked up" page where the browser is unable to respond to user input; this is a major source of bad user experience on the web today. However the CPU Long Task is depending on the computer/phones actual CPU speed, so you should measure this on the same type of the device that your user is using. To debug you should use the Chrome timeline log and drag/drop it into devtools or use Firefox Geckoprofiler. A long task before the first contentful paint does not block user input, because there is nothing on the page yet, but it makes the page stay blank longer.',
    advice:
      offending.length > 0
        ? `The page has ${util.plural(
            offending.length,
            'CPU long task'
          )} with the total of ${util.ms(totalDuration.toFixed(0))}.${
            longTasksBeforeFirstContentfulPaint > 0
              ? ` ${util.plural(
                  longTasksBeforeFirstContentfulPaint,
                  'long task'
                )} (${util.ms(
                  totalDurationFirstContentFulPaint.toFixed(0)
                )}) ran before the first contentful paint, so the page stayed blank longer. Move that work after the first paint or split it into smaller tasks.`
              : ''
          }${
            fcp && longTasksAfterFirstContentfulPaint > 0
              ? ` After the first contentful paint, ${util.plural(
                  longTasksAfterFirstContentfulPaint,
                  'long task'
                )} blocked user input, with a total blocking time of ${util.ms(
                  totalBlockingTime.toFixed(0)
                )}.`
              : ''
          } However the CPU Long Task is depending on the computer/phones actual CPU speed, so you should measure this on the same type of the device that your user is using. Use Geckoprofiler for Firefox or Chromes tracelog to debug your long tasks.`
        : advice,
    score: Math.max(0, 100 - score),
    weight: 8,
    severity: 'warn',
    offending: offending,
    tags: ['performance', 'js']
  };
})(util);
