/**
 * AI work (resume analysis, matching, extraction, answers) runs in a queue on the server and is followed by polling.
 * Returns a react-query `refetchInterval` that polls while the item is still running and stops once it settled.
 */
export const pollWhile =
  <T>(isRunning: (data: T) => boolean, intervalMs = 2500) =>
  (query: { state: { data: T | undefined } }) =>
    query.state.data !== undefined && isRunning(query.state.data) ? intervalMs : false;
