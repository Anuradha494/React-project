/**
 * Computes total raw votes across all options in a poll.
 */
export function getTotalRawVotes(poll) {
  return poll.options.reduce((sum, opt) => sum + opt.votes, 0);
}

/**
 * Computes the denominator for percentage calculations:
 * - Single-choice polls: sum of all option votes (total ballots cast).
 * - Multi-choice polls: totalVoters (so each bar shows % of respondents who picked it).
 */
export function getPercentageDenominator(poll) {
  if (poll.multipleChoice) {
    return Math.max(poll.totalVoters || 0, 0);
  }
  return getTotalRawVotes(poll);
}

/**
 * Returns percentage (0–100) rounded to 1 decimal place.
 */
export function getOptionPercentage(optionVotes, denominator) {
  if (!denominator || denominator <= 0) return 0;
  return Math.round((optionVotes / denominator) * 1000) / 10;
}

/**
 * Formats percentage consistently with one decimal place (e.g., "42.3%").
 */
export function formatPercent(value) {
  return `${Number(value).toFixed(1)}%`;
}

/**
 * Returns a sorted copy of options along with leader/runner-up margin insights.
 */
export function getPollInsights(poll) {
  const denominator = getPercentageDenominator(poll);
  const rawTotal = getTotalRawVotes(poll);

  const enriched = poll.options.map((opt) => ({
    ...opt,
    percentage: getOptionPercentage(opt.votes, denominator),
  }));

  const sorted = [...enriched].sort((a, b) => b.votes - a.votes);
  const leader = sorted[0] || null;
  const runnerUp = sorted[1] || null;
  const hasVotes = rawTotal > 0;
  const isTie =
    hasVotes && leader && runnerUp && leader.votes === runnerUp.votes && leader.votes > 0;
  const marginPct =
    hasVotes && leader && runnerUp
      ? Math.round((leader.percentage - runnerUp.percentage) * 10) / 10
      : hasVotes && leader
      ? leader.percentage
      : 0;

  return {
    denominator,
    rawTotal,
    options: enriched,
    sorted,
    leader: hasVotes ? leader : null,
    runnerUp: hasVotes ? runnerUp : null,
    isTie,
    marginPct,
    maxVotes: leader ? leader.votes : 0,
  };
}

/**
 * Creates a clean short ID for newly created polls or options.
 */
export function generateId(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Formats a timestamp into a friendly relative label.
 */
export function formatRelativeTime(timestamp) {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}
