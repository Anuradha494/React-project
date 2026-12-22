import React, { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { CATEGORIES, OPTION_COLORS } from '../data/seedPolls';
import { generateId } from '../utils/pollStats';

const SELECTABLE_CATEGORIES = CATEGORIES.filter((c) => c !== 'All');

export default function CreatePollModal({ isOpen, onClose, onCreate }) {
  const [question, setQuestion] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(SELECTABLE_CATEGORIES[0]);
  const [multipleChoice, setMultipleChoice] = useState(false);
  const [options, setOptions] = useState(['', '']);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resetForm = () => {
    setQuestion('');
    setDescription('');
    setCategory(SELECTABLE_CATEGORIES[0]);
    setMultipleChoice(false);
    setOptions(['', '']);
    setError('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleOptionChange = (index, value) => {
    setOptions((prev) => prev.map((item, i) => (i === index ? value : item)));
    if (error) setError('');
  };

  const handleAddOption = () => {
    if (options.length >= 8) return;
    setOptions((prev) => [...prev, '']);
  };

  const handleRemoveOption = (index) => {
    if (options.length <= 2) return;
    setOptions((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedQuestion = question.trim();
    const cleanedOptions = options.map((opt) => opt.trim()).filter(Boolean);

    if (trimmedQuestion.length < 5) {
      setError('Please enter a poll question (at least 5 characters).');
      return;
    }
    if (cleanedOptions.length < 2) {
      setError('Please provide at least 2 non-empty options.');
      return;
    }

    const uniqueCheck = new Set(cleanedOptions.map((o) => o.toLowerCase()));
    if (uniqueCheck.size !== cleanedOptions.length) {
      setError('Each poll option must be unique.');
      return;
    }

    const newPoll = {
      id: generateId('poll'),
      question: trimmedQuestion,
      description: description.trim(),
      category,
      multipleChoice,
      status: 'active',
      createdAt: Date.now(),
      closesLabel: 'Just created',
      totalVoters: 0,
      options: cleanedOptions.map((label, idx) => ({
        id: generateId('opt'),
        label,
        votes: 0,
        color: OPTION_COLORS[idx % OPTION_COLORS.length],
      })),
      recentActivity: [],
    };

    onCreate(newPoll);
    resetForm();
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-poll-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <h2 id="create-poll-title">Create a new poll</h2>
            <p className="form-hint" style={{ marginTop: 4 }}>
              Add up to 8 options and watch voting percentages update live.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={handleClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body form-stack">
            {error && <div className="form-error" role="alert">{error}</div>}

            <div className="form-group">
              <label className="form-label" htmlFor="poll-question-input">
                Poll question *
              </label>
              <input
                id="poll-question-input"
                type="text"
                className="form-input"
                placeholder="e.g., Which feature should we build next?"
                value={question}
                onChange={(e) => {
                  setQuestion(e.target.value);
                  if (error) setError('');
                }}
                maxLength={160}
                autoFocus
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="poll-desc-input">
                Description <span className="form-hint">(optional)</span>
              </label>
              <textarea
                id="poll-desc-input"
                className="form-textarea"
                placeholder="Add helpful context for voters..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={240}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="poll-category-select">
                  Category
                </label>
                <select
                  id="poll-category-select"
                  className="select-control"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {SELECTABLE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group" style={{ justifyContent: 'flex-end' }}>
                <div className="toggle-row" style={{ padding: '8px 12px' }}>
                  <div className="toggle-copy">
                    <strong>Multi-select</strong>
                    <span>Allow multiple picks</span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={multipleChoice}
                    className={`switch ${multipleChoice ? 'on' : ''}`}
                    onClick={() => setMultipleChoice((prev) => !prev)}
                  >
                    <span className="switch-thumb" />
                  </button>
                </div>
              </div>
            </div>

            <div className="form-group">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <label className="form-label">Answer options *</label>
                <span className="form-hint tabular">{options.length} / 8</span>
              </div>

              <div className="option-editor-list">
                {options.map((opt, idx) => (
                  <div key={idx} className="option-editor-row">
                    <span
                      className="swatch-dot"
                      style={{
                        background: OPTION_COLORS[idx % OPTION_COLORS.length],
                      }}
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      className="form-input"
                      placeholder={`Option ${idx + 1}`}
                      value={opt}
                      onChange={(e) => handleOptionChange(idx, e.target.value)}
                      maxLength={80}
                    />
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      disabled={options.length <= 2}
                      onClick={() => handleRemoveOption(idx)}
                      aria-label={`Remove option ${idx + 1}`}
                      title="Remove option"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>

              {options.length < 8 && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ alignSelf: 'flex-start', marginTop: 6 }}
                  onClick={handleAddOption}
                >
                  <Plus size={14} />
                  Add option
                </button>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleClose}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Publish Poll
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
