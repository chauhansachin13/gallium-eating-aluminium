import { useState } from 'react';
import { api } from '../services/api.js';
import { useToast } from '../hooks/useToast.jsx';

export default function FeedbackWidget({ complaint, onFeedbackSubmitted }) {
  const toast = useToast();
  const [hovered, setHovered]   = useState(0);
  const [selected, setSelected] = useState(complaint.feedback_rating || 0);
  const [comment, setComment]   = useState(complaint.feedback_comment || '');
  const [saving, setSaving]     = useState(false);
  const [submitted, setSubmitted] = useState(!!complaint.feedback_rating);

  // Already has feedback — show read-only
  if (submitted) {
    return (
      <div className="feedback-widget feedback-done">
        <div className="feedback-title">⭐ Your Feedback</div>
        <div className="stars-row">
          {[1,2,3,4,5].map(n => (
            <span key={n} className={`star ${n <= selected ? 'star-filled' : 'star-empty'}`}>★</span>
          ))}
          <span className="feedback-label">{ratingLabel(selected)}</span>
        </div>
        {comment && <p className="feedback-comment-display">"{comment}"</p>}
      </div>
    );
  }

  const handleSubmit = async () => {
    if (!selected) { toast('Please select a rating', 'warning'); return; }
    setSaving(true);
    try {
      await api.submitFeedback(complaint.id, { rating: selected, comment });
      toast('Thank you for your feedback! 🎉', 'success');
      setSubmitted(true);
      onFeedbackSubmitted?.();
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="feedback-widget">
      <div className="feedback-title">🌟 Rate this Resolution</div>
      <p className="feedback-subtitle">How satisfied are you with how this was handled?</p>

      <div className="stars-row" onMouseLeave={() => setHovered(0)}>
        {[1,2,3,4,5].map(n => (
          <span
            key={n}
            className={`star star-interactive ${n <= (hovered || selected) ? 'star-filled' : 'star-empty'}`}
            onMouseEnter={() => setHovered(n)}
            onClick={() => setSelected(n)}
            title={ratingLabel(n)}
          >★</span>
        ))}
        {(hovered || selected) > 0 && (
          <span className="feedback-label">{ratingLabel(hovered || selected)}</span>
        )}
      </div>

      <textarea
        className="form-textarea feedback-textarea"
        placeholder="Any comments? (optional)"
        value={comment}
        onChange={e => setComment(e.target.value)}
        rows={2}
      />

      <button
        className="btn btn-primary"
        onClick={handleSubmit}
        disabled={saving || !selected}
        style={{ marginTop: '0.5rem' }}
      >
        {saving ? '⏳ Submitting...' : '✅ Submit Feedback'}
      </button>
    </div>
  );
}

function ratingLabel(n) {
  return ['', '😞 Poor', '😐 Fair', '🙂 Good', '😊 Great', '🤩 Excellent'][n] || '';
}
