import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Check,
  Lock,
  Pause,
  PieChart,
  Play,
  RotateCcw,
  Share2,
  Trash2,
  Unlock,
  X,
  Zap,
} from 'lucide-react';
import DonutChart from './DonutChart';
import { formatPercent, getPollInsights } from '../utils/pollStats';

export default function PollDetailModal({
  poll,
  userVoteIds = [],
  isSimulating = false,
  onClose,
  onVote,
  onRetractVote,
  onToggleStatus,
  onResetPollVotes,
  onDeletePoll,
  onSimulateVote,
  onToggleSimulation,
  onCopyLink,
}) {
  const [chartMode, setChartMode] = useState('bar');
  const [selectedIds, setSelectedIds] = useState(userVoteIds);
  const [isVotingMode, setIsVotingMode] = useState(userVoteIds.length === 0);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!poll) return;
    setSelectedIds(userVoteIds);
    setIsVotingMode(userVoteIds.length === 0 && poll.status === 'active');
    setConfirmDelete(false);
  }, [poll?.id, userVoteIds.join(','), poll?.status]);

  useEffect(() => {
    if (!poll) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [poll, onClose]);

  if (!poll) return null;

  const isClosed = poll.status === 'closed';
  const hasVoted = userVoteIds.length > 0;
  const insights = getPollInsights(poll);

  const toggleOption = (optionId) => {
    if (isClosed) return;
    if (poll.multipleChoice) {
      setSelectedIds((prev) =>
        prev.includes(optionId)
          ? prev.filter((id) => id !== optionId)
          : [...prev, optionId]
      );
    } else {
      setSelectedIds([optionId]);
    }
  };

  const handleVoteSubmit = () => {
    if (selectedIds.length === 0 || isClosed) return;
    onVote(poll.id, selectedIds);
    setIsVotingMode(false);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-poll-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel wide">
        <div className="modal-header">
          <div style={{ minWidth: 0 }}>
            <div className="meta-badges" style={{ marginBottom: 8 }}>
              <span className="badge badge-category">{poll.category}</span>
              {poll.multipleChoice && (
                <span className="badge badge-multi">Multi-select</span>
              )}
              {isClosed ? (
                <span className="badge badge-closed">Closed</span>
              ) : isSimulating ? (
                <span className="badge badge-live">
                  <span className="live-dot" />
                  Live Stream
                </span>
              ) : (
                <span className="badge badge-live">Active</span>
              )}
              {hasVoted && <span className="badge badge-voted">Voted</span>}
            </div>
            <h2 id="detail-poll-title">{poll.question}</h2>
            {poll.description && (
              <p className="poll-description" style={{ marginTop: 6, marginBottom: 0 }}>
                {poll.description}
              </p>
            )}
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onClose}
            aria-label="Close detail view"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {/* Insight Metrics */}
          <div className="insight-grid">
            <div className="insight-box">
              <div className="insight-label">
                {insights.isTie ? 'Currently Tied' : 'Leading Option'}
              </div>
              <div className="insight-value" title={insights.leader?.label || '—'}>
                {insights.leader ? insights.leader.label : 'No votes yet'}
              </div>
              <div className="insight-sub tabular">
                {insights.leader
                  ? `${formatPercent(insights.leader.percentage)} share`
                  : 'Cast the first vote'}
              </div>
            </div>

            <div className="insight-box">
              <div className="insight-label">Lead Margin</div>
              <div className="insight-value tabular">
                {insights.leader
                  ? insights.isTie
                    ? '0.0 pts'
                    : `+${insights.marginPct.toFixed(1)} pts`
                  : '—'}
              </div>
              <div className="insight-sub">
                {insights.runnerUp
                  ? `vs. ${insights.runnerUp.label}`
                  : 'Awaiting more data'}
              </div>
            </div>

            <div className="insight-box">
              <div className="insight-label">
                {poll.multipleChoice ? 'Respondents' : 'Total Votes'}
              </div>
              <div className="insight-value tabular">
                {(poll.multipleChoice
                  ? poll.totalVoters
                  : insights.rawTotal
                ).toLocaleString()}
              </div>
              <div className="insight-sub tabular">
                {poll.multipleChoice
                  ? `${insights.rawTotal.toLocaleString()} total selections`
                  : `${poll.options.length} options`}
              </div>
            </div>
          </div>

          {/* Chart / Voting Toolbar */}
          <div className="detail-toolbar">
            <div className="segmented" role="tablist" aria-label="Result visualization">
              <button
                type="button"
                role="tab"
                aria-selected={chartMode === 'bar'}
                className={chartMode === 'bar' ? 'active' : ''}
                onClick={() => setChartMode('bar')}
              >
                <BarChart3 size={14} />
                Bars
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={chartMode === 'donut'}
                className={chartMode === 'donut' ? 'active' : ''}
                onClick={() => setChartMode('donut')}
              >
                <PieChart size={14} />
                Donut
              </button>
            </div>

            <div className="poll-actions">
              {!isClosed && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    if (isVotingMode) {
                      setIsVotingMode(false);
                      setSelectedIds(userVoteIds);
                    } else {
                      setSelectedIds(userVoteIds);
                      setIsVotingMode(true);
                    }
                  }}
                >
                  {isVotingMode
                    ? 'Show Chart'
                    : hasVoted
                    ? 'Change My Vote'
                    : 'Cast My Vote'}
                </button>
              )}
              {!isClosed && hasVoted && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => onRetractVote(poll.id)}
                >
                  <RotateCcw size={13} />
                  Undo Vote
                </button>
              )}
            </div>
          </div>

          {/* Main visualization OR Voting selector */}
          {isVotingMode && !isClosed ? (
            <div>
              <div
                className="options-list"
                role={poll.multipleChoice ? 'group' : 'radiogroup'}
              >
                {poll.options.map((opt) => {
                  const isSelected = selectedIds.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role={poll.multipleChoice ? 'checkbox' : 'radio'}
                      aria-checked={isSelected}
                      className={`option-choice ${isSelected ? 'selected' : ''}`}
                      onClick={() => toggleOption(opt.id)}
                    >
                      <div className="option-choice-left">
                        <span
                          className={`choice-indicator ${
                            poll.multipleChoice ? 'checkbox' : ''
                          }`}
                        >
                          {isSelected && <Check size={12} strokeWidth={3} />}
                        </span>
                        <span className="option-label">{opt.label}</span>
                      </div>
                      <span
                        className="color-dot"
                        style={{ background: opt.color }}
                      />
                    </button>
                  );
                })}
              </div>
              <div className="poll-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={selectedIds.length === 0}
                  onClick={handleVoteSubmit}
                >
                  {hasVoted ? 'Update Vote' : 'Submit Vote'}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setIsVotingMode(false);
                    setSelectedIds(userVoteIds);
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : chartMode === 'donut' ? (
            <DonutChart options={insights.options} rawTotal={insights.rawTotal} />
          ) : (
            <div className="options-list" style={{ marginBottom: 4 }}>
              {insights.sorted.map((opt) => {
                const isUserPick = userVoteIds.includes(opt.id);
                const isLeader =
                  insights.rawTotal > 0 && opt.votes === insights.maxVotes && opt.votes > 0;
                return (
                  <div
                    key={opt.id}
                    className={`result-row ${isUserPick ? 'user-pick' : ''} ${
                      isLeader ? 'is-leader' : ''
                    }`}
                  >
                    <div
                      className="result-fill"
                      style={{
                        width: `${Math.min(100, opt.percentage)}%`,
                        background: opt.color,
                      }}
                    />
                    <div className="result-content">
                      <div className="result-label-wrap">
                        <span
                          className="color-dot"
                          style={{ background: opt.color }}
                        />
                        <span className="result-label">{opt.label}</span>
                        {isUserPick && (
                          <span className="your-vote-tag">
                            <Check size={10} strokeWidth={3} />
                            You
                          </span>
                        )}
                      </div>
                      <div className="result-stats tabular">
                        <span className="result-votes">
                          {opt.votes.toLocaleString()}{' '}
                          {opt.votes === 1 ? 'vote' : 'votes'}
                        </span>
                        <span className="result-percent">
                          {formatPercent(opt.percentage)}
                        </span>
                      </div>
                    </div>
                    <div className="result-rail">
                      <div
                        className="result-rail-fill"
                        style={{
                          width: `${Math.min(100, opt.percentage)}%`,
                          background: opt.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Live Vote Simulation Strip */}
          {!isClosed && (
            <div className="live-bar">
              <div className="live-bar-info">
                <Zap size={15} style={{ color: 'var(--accent)' }} />
                <span>
                  {isSimulating
                    ? 'Streaming simulated incoming votes every 1.6s…'
                    : 'Test dynamic percentage updates with simulated votes'}
                </span>
              </div>
              <div className="live-bar-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onSimulateVote(poll.id)}
                >
                  +1 Vote
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${
                    isSimulating ? 'btn-primary' : 'btn-secondary'
                  }`}
                  onClick={() => onToggleSimulation(poll.id)}
                >
                  {isSimulating ? (
                    <>
                      <Pause size={13} /> Stop Stream
                    </>
                  ) : (
                    <>
                      <Play size={13} /> Auto Stream
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Recent Activity */}
          {poll.recentActivity && poll.recentActivity.length > 0 && (
            <div className="activity-feed">
              <div className="detail-section-title">Recent Activity</div>
              {poll.recentActivity.slice(0, 5).map((entry) => (
                <div key={entry.id} className="activity-item">
                  <span className="activity-text">
                    Vote recorded for <strong>{entry.optionLabel}</strong>
                  </span>
                  <span className="activity-time tabular">{entry.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <div className="poll-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onCopyLink(poll.id)}
            >
              <Share2 size={13} />
              Copy Link
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onToggleStatus(poll.id)}
            >
              {isClosed ? (
                <>
                  <Unlock size={13} /> Reopen
                </>
              ) : (
                <>
                  <Lock size={13} /> Close Poll
                </>
              )}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onResetPollVotes(poll.id)}
              title="Reset all vote counts to 0"
            >
              <RotateCcw size={13} />
              Clear Votes
            </button>
          </div>

          {confirmDelete ? (
            <div className="confirm-delete-row">
              <span>Delete poll?</span>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => onDeletePoll(poll.id)}
              >
                Delete
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-danger-ghost btn-sm"
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 size={14} />
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
