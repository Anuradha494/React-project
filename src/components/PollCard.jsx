import React, { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Eye,
  Maximize2,
  RotateCcw,
  Users,
} from 'lucide-react';
import { formatPercent, getPollInsights } from '../utils/pollStats';

export default function PollCard({
  poll,
  userVoteIds = [],
  isSimulating = false,
  onVote,
  onRetractVote,
  onOpenDetail,
  animationDelay = 0,
}) {
  const hasVoted = userVoteIds.length > 0;
  const isClosed = poll.status === 'closed';

  const [selectedIds, setSelectedIds] = useState(userVoteIds);
  const [showResults, setShowResults] = useState(hasVoted || isClosed);
  const [isEditingVote, setIsEditingVote] = useState(false);

  // Sync view mode when external vote state changes (e.g., reset demo or vote in detail modal)
  useEffect(() => {
    setSelectedIds(userVoteIds);
    if (userVoteIds.length > 0 || isClosed) {
      if (!isEditingVote) {
        setShowResults(true);
      }
    } else if (!isClosed) {
      setShowResults(false);
      setIsEditingVote(false);
    }
  }, [userVoteIds.join(','), isClosed]);

  const insights = getPollInsights(poll);
  const showingResultBars = showResults || isClosed;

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

  const handleSubmit = () => {
    if (selectedIds.length === 0 || isClosed) return;
    onVote(poll.id, selectedIds);
    setIsEditingVote(false);
    setShowResults(true);
  };

  const handleEditVote = () => {
    setSelectedIds(userVoteIds);
    setIsEditingVote(true);
    setShowResults(false);
  };

  const handleCancelEdit = () => {
    setSelectedIds(userVoteIds);
    setIsEditingVote(false);
    setShowResults(true);
  };

  return (
    <article
      className="poll-card"
      style={{ animationDelay: `${Math.min(animationDelay, 280)}ms` }}
    >
      {/* Meta badges */}
      <div className="poll-card-meta">
        <div className="meta-badges">
          <span className="badge badge-category">{poll.category}</span>
          {poll.multipleChoice && (
            <span className="badge badge-multi">Multi-select</span>
          )}
          {isClosed ? (
            <span className="badge badge-closed">Closed</span>
          ) : isSimulating ? (
            <span className="badge badge-live">
              <span className="live-dot" />
              Live
            </span>
          ) : (
            <span className="badge badge-live">Active</span>
          )}
          {hasVoted && <span className="badge badge-voted">Voted</span>}
        </div>

        <button
          type="button"
          className="btn btn-ghost btn-icon btn-sm"
          onClick={() => onOpenDetail(poll.id)}
          title="Open detailed results & controls"
          aria-label={`Open detailed view for ${poll.question}`}
        >
          <Maximize2 size={15} />
        </button>
      </div>

      {/* Question & description */}
      <button
        type="button"
        className="poll-question"
        onClick={() => onOpenDetail(poll.id)}
      >
        {poll.question}
      </button>
      {poll.description && (
        <p className="poll-description">{poll.description}</p>
      )}

      {/* Options OR Dynamic Percentage Bars */}
      <div
        className="options-list"
        role={showingResultBars ? 'list' : poll.multipleChoice ? 'group' : 'radiogroup'}
        aria-label={poll.question}
      >
        {showingResultBars
          ? insights.options.map((opt) => {
              const isUserPick = userVoteIds.includes(opt.id);
              const isLeader =
                insights.rawTotal > 0 && opt.votes === insights.maxVotes && opt.votes > 0;
              return (
                <div
                  key={opt.id}
                  role="listitem"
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
                    aria-hidden="true"
                  />
                  <div className="result-content">
                    <div className="result-label-wrap">
                      <span
                        className="color-dot"
                        style={{ background: opt.color }}
                        aria-hidden="true"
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
                        {opt.votes.toLocaleString()}
                      </span>
                      <span className="result-percent">
                        {formatPercent(opt.percentage)}
                      </span>
                    </div>
                  </div>
                  <div
                    className="result-rail"
                    role="progressbar"
                    aria-label={`${opt.label} share`}
                    aria-valuenow={opt.percentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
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
            })
          : poll.options.map((opt) => {
              const isSelected = selectedIds.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  role={poll.multipleChoice ? 'checkbox' : 'radio'}
                  aria-checked={isSelected}
                  className={`option-choice ${isSelected ? 'selected' : ''}`}
                  onClick={() => toggleOption(opt.id)}
                  disabled={isClosed}
                >
                  <div className="option-choice-left">
                    <span
                      className={`choice-indicator ${
                        poll.multipleChoice ? 'checkbox' : ''
                      }`}
                      aria-hidden="true"
                    >
                      {isSelected && <Check size={12} strokeWidth={3} />}
                    </span>
                    <span className="option-label">{opt.label}</span>
                  </div>
                  <span
                    className="color-dot"
                    style={{ background: opt.color, opacity: isSelected ? 1 : 0.45 }}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
      </div>

      {/* Footer actions + metadata */}
      <div className="poll-card-footer">
        <div className="poll-actions">
          {!isClosed && !showingResultBars && (
            <>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={selectedIds.length === 0}
                onClick={handleSubmit}
              >
                {isEditingVote ? 'Update Vote' : 'Submit Vote'}
              </button>
              {isEditingVote ? (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={handleCancelEdit}
                >
                  Cancel
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setShowResults(true)}
                >
                  <Eye size={14} />
                  Results
                </button>
              )}
            </>
          )}

          {!isClosed && showingResultBars && hasVoted && (
            <>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleEditVote}
              >
                Change Vote
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onRetractVote(poll.id)}
                title="Remove your vote"
              >
                <RotateCcw size={13} />
                Undo
              </button>
            </>
          )}

          {!isClosed && showingResultBars && !hasVoted && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setShowResults(false)}
            >
              Back to Vote
            </button>
          )}

          {isClosed && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onOpenDetail(poll.id)}
            >
              View Breakdown
            </button>
          )}
        </div>

        <div className="poll-stat-meta tabular">
          <span title={poll.multipleChoice ? 'Total voters' : 'Total votes'}>
            <Users size={13} />
            {poll.multipleChoice
              ? `${poll.totalVoters.toLocaleString()} voters`
              : `${insights.rawTotal.toLocaleString()} votes`}
          </span>
          <span>
            <Clock size={13} />
            {poll.closesLabel}
          </span>
        </div>
      </div>
    </article>
  );
}
