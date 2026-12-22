import React from 'react';
import { ChevronRight } from 'lucide-react';
import { OPTION_COLORS } from '../data/seedPolls';
import { formatPercent, getPollInsights, getTotalRawVotes } from '../utils/pollStats';

export default function AnalyticsView({ polls, userVotes, onOpenDetail }) {
  const totalPolls = polls.length;
  const activePolls = polls.filter((p) => p.status === 'active').length;
  const totalVotesCast = polls.reduce((sum, p) => sum + getTotalRawVotes(p), 0);
  const votedCount = Object.keys(userVotes).filter(
    (id) => (userVotes[id] || []).length > 0 && polls.some((p) => p.id === id)
  ).length;
  const participationRate =
    totalPolls > 0 ? Math.round((votedCount / totalPolls) * 100) : 0;

  // Group vote counts by category
  const categoryMap = {};
  polls.forEach((p) => {
    const votes = getTotalRawVotes(p);
    categoryMap[p.category] = (categoryMap[p.category] || 0) + votes;
  });

  const categoryRows = Object.entries(categoryMap)
    .map(([name, votes]) => ({
      name,
      votes,
      share: totalVotesCast > 0 ? (votes / totalVotesCast) * 100 : 0,
    }))
    .sort((a, b) => b.votes - a.votes);

  // Top polls by total votes
  const topPolls = [...polls]
    .map((p) => ({ poll: p, insights: getPollInsights(p) }))
    .sort((a, b) => b.insights.rawTotal - a.insights.rawTotal)
    .slice(0, 5);

  return (
    <section>
      <div className="hero-row" style={{ marginBottom: 20 }}>
        <div className="hero-copy">
          <h1 className="hero-title">Polling Analytics</h1>
          <p className="hero-subtitle">
            Aggregate vote totals, category distribution, and participation snapshot across all polls.
          </p>
        </div>
      </div>

      <div className="analytics-grid">
        <div className="analytics-card">
          <div className="kpi-label">Total Votes</div>
          <div className="analytics-card-value tabular">
            {totalVotesCast.toLocaleString()}
          </div>
          <div className="analytics-card-sub">Across {totalPolls} polls</div>
        </div>

        <div className="analytics-card">
          <div className="kpi-label">Active Polls</div>
          <div className="analytics-card-value tabular">{activePolls}</div>
          <div className="analytics-card-sub">
            {totalPolls - activePolls} closed
          </div>
        </div>

        <div className="analytics-card">
          <div className="kpi-label">Your Participation</div>
          <div className="analytics-card-value tabular">{participationRate}%</div>
          <div className="analytics-card-sub">
            {votedCount} of {totalPolls} polls answered
          </div>
        </div>

        <div className="analytics-card">
          <div className="kpi-label">Avg Votes / Poll</div>
          <div className="analytics-card-value tabular">
            {totalPolls > 0
              ? Math.round(totalVotesCast / totalPolls).toLocaleString()
              : 0}
          </div>
          <div className="analytics-card-sub">Engagement average</div>
        </div>
      </div>

      <div className="analytics-two-col">
        <div className="panel-card">
          <h3>Votes by Category</h3>
          {categoryRows.length === 0 ? (
            <p className="poll-description">No poll data yet.</p>
          ) : (
            <div className="cat-bar-list">
              {categoryRows.map((row, idx) => (
                <div key={row.name}>
                  <div className="cat-bar-head tabular">
                    <span style={{ fontWeight: 600 }}>{row.name}</span>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {row.votes.toLocaleString()} · {formatPercent(row.share)}
                    </span>
                  </div>
                  <div className="cat-bar-track">
                    <div
                      className="cat-bar-fill"
                      style={{
                        width: `${Math.min(100, row.share)}%`,
                        background: OPTION_COLORS[idx % OPTION_COLORS.length],
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="panel-card">
          <h3>Most Active Polls</h3>
          {topPolls.length === 0 ? (
            <p className="poll-description">No polls created yet.</p>
          ) : (
            <div className="top-poll-list">
              {topPolls.map(({ poll, insights }) => (
                <button
                  key={poll.id}
                  type="button"
                  className="top-poll-item"
                  onClick={() => onOpenDetail(poll.id)}
                >
                  <div style={{ minWidth: 0 }}>
                    <div className="top-poll-title">{poll.question}</div>
                    <div className="top-poll-sub tabular">
                      {poll.category} · {insights.rawTotal.toLocaleString()} votes
                      {insights.leader
                        ? ` · Leader: ${insights.leader.label} (${formatPercent(
                            insights.leader.percentage
                          )})`
                        : ''}
                    </div>
                  </div>
                  <ChevronRight
                    size={16}
                    style={{ color: 'var(--text-tertiary)', flexShrink: 0 }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
