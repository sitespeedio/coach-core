(function (util) {
  'use strict';

  function describeTask(task, scripts) {
    const end = task.startTime + task.duration;
    const longest = scripts
      .filter(
        (script) =>
          script.startTime < end &&
          script.startTime + script.duration > task.startTime
      )
      .sort((a, b) => b.duration - a.duration)[0];
    // A script in a cross-origin iframe is not in the LoAF of the page
    let source =
      task.name === 'cross-origin-descendant'
        ? 'a script in an iframe from another site'
        : `no script information (${task.name})`;
    if (longest) {
      source =
        (longest.sourceURL === document.URL
          ? 'inline script'
          : longest.sourceURL || 'unknown script') +
        (longest.sourceFunctionName ? ` ${longest.sourceFunctionName}()` : '') +
        (longest.invoker && longest.invoker !== longest.sourceURL
          ? ` called by ${longest.invoker}`
          : '') +
        ` (${util.ms(longest.duration.toFixed(0))})`;
    }
    return `${util.ms(task.duration.toFixed(0))} at ${util.ms(
      task.startTime.toFixed(0)
    )}: ${source}`;
  }

  // Score the total blocking time, not the number of tasks. Lighthouse
  // calls up to 200 ms good and more than 600 ms poor.
  function blockingTimeScore(blockingTime) {
    if (blockingTime <= 50) {
      return 100;
    }
    if (blockingTime <= 200) {
      return Math.round(100 - (blockingTime - 50) / 15);
    }
    return Math.max(0, Math.round(90 - (blockingTime - 200) / 10));
  }

  const offending = [];
  let totalDuration = 0;
  let totalBlockingTime = 0;
  let longTasksBeforeFirstContentfulPaint = 0;
  let totalDurationFirstContentFulPaint = 0;
  let advice = 'The page does not have any CPU Long Tasks.';
  let fcp;

  const supported = PerformanceObserver.supportedEntryTypes;
  if (!supported || !supported.includes('longtask')) {
    advice = 'The Long Task API is not supported in this browser.';
  } else {
    const longTaskObserver = new PerformanceObserver(() => {});
    longTaskObserver.observe({ type: 'longtask', buffered: true });
    // The long task attribution only tells self or iframe. The long
    // animation frame (LoAF) tells which script ran.
    let scripts = [];
    if (supported.includes('long-animation-frame')) {
      const frameObserver = new PerformanceObserver(() => {});
      frameObserver.observe({ type: 'long-animation-frame', buffered: true });
      scripts = frameObserver.takeRecords().flatMap((frame) => frame.scripts);
    }
    fcp =
      performance.getEntriesByName('first-contentful-paint').length > 0
        ? performance.getEntriesByName('first-contentful-paint')[0].startTime
        : undefined;

    for (let entry of longTaskObserver.takeRecords()) {
      totalDuration += entry.duration;
      // Before the first paint the user cannot interact, and the
      // firstContentfulPaint advice already scores the delay
      if (fcp && entry.startTime < fcp) {
        longTasksBeforeFirstContentfulPaint++;
        totalDurationFirstContentFulPaint += entry.duration;
      } else {
        totalBlockingTime += entry.duration - 50;
      }
      offending.push(describeTask(entry, scripts));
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
    score: blockingTimeScore(totalBlockingTime),
    weight: 8,
    severity: 'warn',
    offending: offending,
    tags: ['performance', 'js']
  };
})(util);
