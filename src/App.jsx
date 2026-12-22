import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BarChart3, Plus, Search, X } from 'lucide-react';
import Header from './components/Header';
import PollCard from './components/PollCard';
import PollDetailModal from './components/PollDetailModal';
import CreatePollModal from './components/CreatePollModal';
import AnalyticsView from './components/AnalyticsView';
import Toast from './components/Toast';
import { CATEGORIES, INITIAL_POLLS } from './data/seedPolls';
import { generateId, getTotalRawVotes } from './utils/pollStats';

const STORAGE_KEYS = {
  polls: 'pulsepoll_polls_v1',
  userVotes: 'pulsepoll_user_votes_v1',
  theme: 'pulsepoll_theme_v1',
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [polls, setPolls] = useState(() => loadJson(STORAGE_KEYS.polls, INITIAL_POLLS));
  const [userVotes, setUserVotes] = useState(() => loadJson(STORAGE_KEYS.userVotes, {}));
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    if (saved === 'dark' || saved === 'light') return saved;
    return 'light';
  });

  const [activeTab, setActiveTab] = useState('polls');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all'); // all | active | closed | voted
  const [sortBy, setSortBy] = useState('popular'); // popular | newest | active-first

  const [createOpen, setCreateOpen] = useState(false);
  const [detailPollId, setDetailPollId] = useState(null);
  const [simulatingIds, setSimulatingIds] = useState({});
  const [toastMessage, setToastMessage] = useState('');
  const toastTimerRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(''), 2600);
  }, []);

  // Persist polls, votes, and theme
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.polls, JSON.stringify(polls));
  }, [polls]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.userVotes, JSON.stringify(userVotes));
  }, [userVotes]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  }, [theme]);

  // Open poll from URL hash (#poll=<id>)
  useEffect(() => {
    const readHash = () => {
      const match = window.location.hash.match(/poll=([^&]+)/);
      if (match && match[1]) {
        const id = decodeURIComponent(match[1]);
        setPolls((current) => {
          if (current.some((p) => p.id === id)) {
            setDetailPollId(id);
          }
          return current;
        });
      }
    };
    readHash();
    window.addEventListener('hashchange', readHash);
    return () => window.removeEventListener('hashchange', readHash);
  }, []);

  // Helper: cast a simulated incoming vote on a poll
  const handleSimulateVote = useCallback((pollId) => {
    setPolls((prevPolls) =>
      prevPolls.map((poll) => {
        if (poll.id !== pollId || poll.status === 'closed' || poll.options.length === 0) {
          return poll;
        }
        // Pick an option weighted slightly toward existing distribution for realism
        const weights = poll.options.map((o) => o.votes + 6);
        const totalWeight = weights.reduce((a, b) => a + b, 0);
        let roll = Math.random() * totalWeight;
        let chosenIndex = 0;
        for (let i = 0; i < weights.length; i += 1) {
          roll -= weights[i];
          if (roll <= 0) {
            chosenIndex = i;
            break;
          }
        }
        const chosenOpt = poll.options[chosenIndex];
        return {
          ...poll,
          totalVoters: poll.totalVoters + 1,
          options: poll.options.map((opt, idx) =>
            idx === chosenIndex ? { ...opt, votes: opt.votes + 1 } : opt
          ),
          recentActivity: [
            { id: generateId('act'), optionLabel: chosenOpt.label, time: 'Just now' },
            ...(poll.recentActivity || []).slice(0, 7),
          ],
        };
      })
    );
  }, []);

  // Auto-stream live simulated votes when toggled on
  useEffect(() => {
    const activeSimIds = Object.keys(simulatingIds).filter((id) => simulatingIds[id]);
    if (activeSimIds.length === 0) return undefined;

    const timer = setInterval(() => {
      activeSimIds.forEach((id) => handleSimulateVote(id));
    }, 1600);

    return () => clearInterval(timer);
  }, [simulatingIds, handleSimulateVote]);

  const handleToggleSimulation = useCallback((pollId) => {
    setSimulatingIds((prev) => {
      const nextVal = !prev[pollId];
      showToast(nextVal ? 'Live vote stream started' : 'Live vote stream paused');
      return { ...prev, [pollId]: nextVal };
    });
  }, [showToast]);

  // Cast or update the current user's vote
  const handleVote = useCallback(
    (pollId, nextOptionIds) => {
      const prevOptionIds = userVotes[pollId] || [];

      setPolls((prevPolls) =>
        prevPolls.map((poll) => {
          if (poll.id !== pollId || poll.status === 'closed') return poll;

          const hadVoted = prevOptionIds.length > 0;
          const updatedOptions = poll.options.map((opt) => {
            let delta = 0;
            if (prevOptionIds.includes(opt.id)) delta -= 1;
            if (nextOptionIds.includes(opt.id)) delta += 1;
            return delta !== 0 ? { ...opt, votes: Math.max(0, opt.votes + delta) } : opt;
          });

          const chosenLabels = updatedOptions
            .filter((opt) => nextOptionIds.includes(opt.id))
            .map((opt) => opt.label)
            .join(', ');

          return {
            ...poll,
            totalVoters: hadVoted ? poll.totalVoters : poll.totalVoters + 1,
            options: updatedOptions,
            recentActivity: [
              { id: generateId('act'), optionLabel: chosenLabels, time: 'Just now' },
              ...(poll.recentActivity || []).slice(0, 7),
            ],
          };
        })
      );

      setUserVotes((prev) => ({ ...prev, [pollId]: nextOptionIds }));
      showToast(prevOptionIds.length > 0 ? 'Vote updated — percentages recalculated' : 'Vote recorded!');
    },
    [userVotes, showToast]
  );

  // Retract the current user's vote
  const handleRetractVote = useCallback(
    (pollId) => {
      const prevOptionIds = userVotes[pollId] || [];
      if (prevOptionIds.length === 0) return;

      setPolls((prevPolls) =>
        prevPolls.map((poll) => {
          if (poll.id !== pollId) return poll;
          return {
            ...poll,
            totalVoters: Math.max(0, poll.totalVoters - 1),
            options: poll.options.map((opt) =>
              prevOptionIds.includes(opt.id)
                ? { ...opt, votes: Math.max(0, opt.votes - 1) }
                : opt
            ),
          };
        })
      );

      setUserVotes((prev) => {
        const next = { ...prev };
        delete next[pollId];
        return next;
      });
      showToast('Your vote was removed');
    },
    [userVotes, showToast]
  );

  // Create a new poll
  const handleCreatePoll = useCallback(
    (newPoll) => {
      setPolls((prev) => [newPoll, ...prev]);
      setActiveTab('polls');
      setSelectedCategory('All');
      setStatusFilter('all');
      setSortBy('newest');
      showToast('New poll published!');
    },
    [showToast]
  );

  // Toggle active / closed status
  const handleToggleStatus = useCallback(
    (pollId) => {
      setPolls((prevPolls) =>
        prevPolls.map((poll) => {
          if (poll.id !== pollId) return poll;
          const nextStatus = poll.status === 'active' ? 'closed' : 'active';
          if (nextStatus === 'closed') {
            setSimulatingIds((s) => ({ ...s, [pollId]: false }));
          }
          showToast(nextStatus === 'closed' ? 'Poll closed' : 'Poll reopened');
          return {
            ...poll,
            status: nextStatus,
            closesLabel: nextStatus === 'closed' ? 'Closed' : 'Open',
          };
        })
      );
    },
    [showToast]
  );

  // Reset votes for a single poll
  const handleResetPollVotes = useCallback(
    (pollId) => {
      setPolls((prevPolls) =>
        prevPolls.map((poll) => {
          if (poll.id !== pollId) return poll;
          return {
            ...poll,
            totalVoters: 0,
            options: poll.options.map((opt) => ({ ...opt, votes: 0 })),
            recentActivity: [],
          };
        })
      );
      setUserVotes((prev) => {
        const next = { ...prev };
        delete next[pollId];
        return next;
      });
      showToast('Poll votes cleared');
    },
    [showToast]
  );

  // Delete a poll
  const handleDeletePoll = useCallback(
    (pollId) => {
      setPolls((prev) => prev.filter((p) => p.id !== pollId));
      setUserVotes((prev) => {
        const next = { ...prev };
        delete next[pollId];
        return next;
      });
      setSimulatingIds((prev) => {
        const next = { ...prev };
        delete next[pollId];
        return next;
      });
      setDetailPollId((current) => (current === pollId ? null : current));
      if (window.location.hash.includes(pollId)) {
        window.history.replaceState(null, '', window.location.pathname);
      }
      showToast('Poll deleted');
    },
    [showToast]
  );

  // Copy shareable link
  const handleCopyLink = useCallback(
    async (pollId) => {
      const shareUrl = `${window.location.origin}${window.location.pathname}#poll=${encodeURIComponent(
        pollId
      )}`;
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast('Share link copied to clipboard');
      } catch {
        window.location.hash = `poll=${encodeURIComponent(pollId)}`;
        showToast('URL updated — copy from address bar');
      }
    },
    [showToast]
  );

  // Reset all demo data
  const handleResetDemo = useCallback(() => {
    setPolls(INITIAL_POLLS);
    setUserVotes({});
    setSimulatingIds({});
    setSearchQuery('');
    setSelectedCategory('All');
    setStatusFilter('all');
    setDetailPollId(null);
    showToast('Demo polls & votes restored');
  }, [showToast]);

  // Derived summary metrics
  const totalVotesCast = useMemo(
    () => polls.reduce((sum, p) => sum + getTotalRawVotes(p), 0),
    [polls]
  );
  const activePollCount = useMemo(
    () => polls.filter((p) => p.status === 'active').length,
    [polls]
  );
  const yourVoteCount = useMemo(
    () =>
      Object.keys(userVotes).filter(
        (id) => (userVotes[id] || []).length > 0 && polls.some((p) => p.id === id)
      ).length,
    [userVotes, polls]
  );

  // Filtered and sorted polls
  const visiblePolls = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = polls.filter((poll) => {
      if (selectedCategory !== 'All' && poll.category !== selectedCategory) return false;
      if (statusFilter === 'active' && poll.status !== 'active') return false;
      if (statusFilter === 'closed' && poll.status !== 'closed') return false;
      if (statusFilter === 'voted' && !(userVotes[poll.id]?.length > 0)) return false;

      if (query) {
        const hay = [
          poll.question,
          poll.description,
          poll.category,
          ...poll.options.map((o) => o.label),
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(query);
      }
      return true;
    });

    return filtered.sort((a, b) => {
      if (sortBy === 'newest') return b.createdAt - a.createdAt;
      if (sortBy === 'active-first') {
        if (a.status !== b.status) return a.status === 'active' ? -1 : 1;
        return getTotalRawVotes(b) - getTotalRawVotes(a);
      }
      return getTotalRawVotes(b) - getTotalRawVotes(a);
    });
  }, [polls, searchQuery, selectedCategory, statusFilter, sortBy, userVotes]);

  const detailPoll = useMemo(
    () => polls.find((p) => p.id === detailPollId) || null,
    [polls, detailPollId]
  );

  return (
    <div className="app-shell">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenCreate={() => setCreateOpen(true)}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onResetDemo={handleResetDemo}
      />

      <main className="main-container">
        {activeTab === 'analytics' ? (
          <AnalyticsView
            polls={polls}
            userVotes={userVotes}
            onOpenDetail={(id) => setDetailPollId(id)}
          />
        ) : (
          <>
            {/* Hero + KPI summary */}
            <section className="hero-row">
              <div className="hero-copy">
                <h1 className="hero-title">Cast your vote. Watch percentages move.</h1>
                <p className="hero-subtitle">
                  Pick an option on any poll below to reveal animated voting breakdowns, switch between bar and donut charts, or create your own poll in seconds.
                </p>
              </div>
              <div className="kpi-strip" aria-label="Polling summary">
                <div className="kpi-card">
                  <div className="kpi-label">Active Polls</div>
                  <div className="kpi-value tabular">{activePollCount}</div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-label">Total Votes</div>
                  <div className="kpi-value tabular">
                    {totalVotesCast.toLocaleString()}
                  </div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-label">Your Votes</div>
                  <div className="kpi-value tabular">{yourVoteCount}</div>
                </div>
              </div>
            </section>

            {/* Filters & search toolbar */}
            <section className="toolbar" aria-label="Filter polls">
              <div className="toolbar-top">
                <div className="search-wrap">
                  <Search size={16} className="search-icon" />
                  <input
                    type="text"
                    className="search-input"
                    placeholder="Search polls, options, or topics..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    aria-label="Search polls"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      className="search-clear"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>

                <select
                  className="select-control"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter by status"
                >
                  <option value="all">All statuses</option>
                  <option value="active">Active only</option>
                  <option value="closed">Closed only</option>
                  <option value="voted">Voted by me</option>
                </select>

                <select
                  className="select-control"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort polls"
                >
                  <option value="popular">Most votes</option>
                  <option value="newest">Newest first</option>
                  <option value="active-first">Active first</option>
                </select>
              </div>

              <div className="pill-row" role="tablist" aria-label="Filter by category">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === category}
                    className={`filter-pill ${
                      selectedCategory === category ? 'active' : ''
                    }`}
                    onClick={() => setSelectedCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </section>

            {/* Polls Grid */}
            {visiblePolls.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <BarChart3 size={22} />
                </div>
                <h3>No matching polls</h3>
                <p>
                  Try clearing your filters or create a brand-new poll to get started.
                </p>
                <div className="poll-actions" style={{ justifyContent: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('All');
                      setStatusFilter('all');
                    }}
                  >
                    Clear Filters
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setCreateOpen(true)}
                  >
                    <Plus size={16} />
                    New Poll
                  </button>
                </div>
              </div>
            ) : (
              <section className="poll-grid" aria-label="Polls list">
                {visiblePolls.map((poll, idx) => (
                  <PollCard
                    key={poll.id}
                    poll={poll}
                    userVoteIds={userVotes[poll.id] || []}
                    isSimulating={Boolean(simulatingIds[poll.id])}
                    onVote={handleVote}
                    onRetractVote={handleRetractVote}
                    onOpenDetail={(id) => setDetailPollId(id)}
                    animationDelay={idx * 45}
                  />
                ))}
              </section>
            )}
          </>
        )}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <span>PulsePoll — Interactive Online Polling Application</span>
          <span>All polls and votes persist locally in your browser.</span>
        </div>
      </footer>

      <CreatePollModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreate={handleCreatePoll}
      />

      <PollDetailModal
        poll={detailPoll}
        userVoteIds={detailPoll ? userVotes[detailPoll.id] || [] : []}
        isSimulating={detailPoll ? Boolean(simulatingIds[detailPoll.id]) : false}
        onClose={() => setDetailPollId(null)}
        onVote={handleVote}
        onRetractVote={handleRetractVote}
        onToggleStatus={handleToggleStatus}
        onResetPollVotes={handleResetPollVotes}
        onDeletePoll={handleDeletePoll}
        onSimulateVote={handleSimulateVote}
        onToggleSimulation={handleToggleSimulation}
        onCopyLink={handleCopyLink}
      />

      <Toast message={toastMessage} />
    </div>
  );
}
