import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Edit3, Trash2, CheckCircle, Clock,
  Target, TrendingUp, Brain, Star, ChevronRight,
} from 'lucide-react';
import { useDecisions } from '../context/DecisionsContext';
import Modal from '../components/ui/Modal';
import Toast from '../components/ui/Toast';
import { fetchDecision } from '../services/decisions.service';
import { useAuth } from '../context/AuthContext';
import { MENTAL_MODELS } from '../data/mentalModels';

const STAKES_BADGE = { Low: 'badge-emerald', Medium: 'badge-amber', High: 'badge-rose' };
const CATEGORY_COLORS = {
  Career: '#7c3aed', Finance: '#f59e0b', Relationships: '#f43f5e',
  Health: '#10b981', Personal: '#06b6d4', Business: '#8b5cf6', Other: '#64748b',
};

export default function DecisionDetail() {
  const { id }      = useParams();
  const { user }    = useAuth();
  const navigate    = useNavigate();
  const { decisions, editDecision, removeDecision } = useDecisions();

  const [decision, setDecision]   = useState(null);
  const [loading,  setLoading]    = useState(true);
  const [toast,    setToast]      = useState(null);
  const [showDel,  setShowDel]    = useState(false);
  const [showOutcome, setShowOutcome] = useState(false);

  const [outcomeForm, setOutcomeForm] = useState({ rating: 7, description: '', learned: '' });
  const [saving, setSaving] = useState(false);

  // Load from context or Firestore
  useEffect(() => {
    const fromCtx = decisions.find((d) => d.id === id);
    if (fromCtx) { setDecision(fromCtx); setLoading(false); return; }
    setLoading(true);
    fetchDecision(user.uid, id)
      .then((d) => { if (d) setDecision(d); else navigate('/journal'); })
      .finally(() => setLoading(false));
  }, [id, decisions, user.uid, navigate]);

  const handleDelete = useCallback(async () => {
    await removeDecision(id);
    navigate('/journal');
  }, [id, removeDecision, navigate]);

  const handleLogOutcome = useCallback(async () => {
    setSaving(true);
    try {
      const updated = { ...decision, outcome: outcomeForm };
      await editDecision(id, updated);
      setDecision(updated);
      setShowOutcome(false);
      setToast({ message: 'Outcome logged! Great reflection.', type: 'success' });
    } catch {
      setToast({ message: 'Failed to save outcome.', type: 'error' });
    } finally { setSaving(false); }
  }, [decision, editDecision, id, outcomeForm]);

  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}><div className="spinner" /></div>;
  if (!decision) return null;

  const date = decision.createdAt?.toDate ? decision.createdAt.toDate() : new Date(decision.createdAt || 0);
  const usedModels = (decision.modelsUsed || []).map((name) => MENTAL_MODELS.find((m) => m.name === name)).filter(Boolean);

  const outcomeColor = (r) => r >= 8 ? '#10b981' : r >= 5 ? '#f59e0b' : '#f43f5e';

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      {/* Back */}
      <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: 20 }}>
        <ArrowLeft size={15} /> Back
      </button>

      {/* Header card */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="card" style={{ padding: 32, marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap', marginBottom: 20 }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                <span style={{ fontSize: 12, fontWeight: 500, padding: '3px 10px', borderRadius: 100, background: `${CATEGORY_COLORS[decision.category] || '#64748b'}20`, color: CATEGORY_COLORS[decision.category] || '#94a3b8', border: `1px solid ${CATEGORY_COLORS[decision.category] || '#64748b'}40` }}>
                  {decision.category || 'Other'}
                </span>
                <span className={`badge ${STAKES_BADGE[decision.stakes] || 'badge-slate'}`}>{decision.stakes || 'Medium'} Stakes</span>
                {decision.outcome
                  ? <span className="badge badge-emerald"><CheckCircle size={10} /> Outcome Logged</span>
                  : <span className="badge badge-amber"><Clock size={10} /> Awaiting Outcome</span>}
              </div>
              <h1 style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.3 }}>{decision.title}</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 8 }}>Logged on {date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to={`/decisions/${id}/edit`} className="btn btn-secondary btn-sm"><Edit3 size={14} /> Edit</Link>
              <button className="btn btn-danger btn-sm" onClick={() => setShowDel(true)}><Trash2 size={14} /> Delete</button>
            </div>
          </div>

          {/* Confidence */}
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Target size={15} color="var(--violet-light)" />
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Confidence: <strong style={{ color: 'var(--text-primary)' }}>{decision.confidence}/10</strong></span>
            </div>
            {decision.deadline && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Clock size={15} color="var(--cyan)" />
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Deadline: <strong style={{ color: 'var(--text-primary)' }}>{new Date(decision.deadline).toLocaleDateString()}</strong></span>
              </div>
            )}
            {usedModels.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Brain size={15} color="#06b6d4" />
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{usedModels.length} mental model{usedModels.length > 1 ? 's' : ''} applied</span>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      <div className="grid-2" style={{ gap: 20, marginBottom: 20 }}>
        {/* Reasoning */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="card" style={{ padding: 24, height: '100%' }}>
            <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Reasoning</h2>
            {decision.description && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>Context</div>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{decision.description}</p>
              </div>
            )}
            {decision.pros && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12, color: '#10b981', marginBottom: 6, fontWeight: 500 }}>✓ Pros</div>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{decision.pros}</p>
              </div>
            )}
            {decision.cons && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12, color: '#f43f5e', marginBottom: 6, fontWeight: 500 }}>✗ Cons</div>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{decision.cons}</p>
              </div>
            )}
            {decision.constraints && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12, color: '#f59e0b', marginBottom: 6, fontWeight: 500 }}>⚡ Constraints</div>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{decision.constraints}</p>
              </div>
            )}
            {decision.fears && (
              <div>
                <div style={{ fontSize: 12, color: '#8b5cf6', marginBottom: 6, fontWeight: 500 }}>😰 Fears</div>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{decision.fears}</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Mental Models */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <div className="card" style={{ padding: 24, height: '100%' }}>
            <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Mental Models Applied</h2>
            {usedModels.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No mental models were tagged for this decision.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {usedModels.map((m) => (
                  <Link key={m.id} to="/models" style={{ textDecoration: 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 8, transition: 'all 0.15s ease' }}
                      className="card" onMouseEnter={(e) => e.currentTarget.style.borderColor = 'rgba(124,58,237,0.4)'}
                      onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}>
                      <span style={{ fontSize: 20 }}>{m.icon}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{m.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{m.tagline}</div>
                      </div>
                      <ChevronRight size={14} color="var(--text-muted)" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Outcome section */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="card" style={{ padding: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={{ fontSize: 16, fontWeight: 600 }}>Outcome</h2>
            {!decision.outcome && (
              <button className="btn btn-primary btn-sm" onClick={() => setShowOutcome(true)}>
                <Star size={14} /> Log Outcome
              </button>
            )}
          </div>

          {decision.outcome ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{
                  width: 64, height: 64, borderRadius: '50%',
                  background: `${outcomeColor(decision.outcome.rating)}20`,
                  border: `3px solid ${outcomeColor(decision.outcome.rating)}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 20, fontWeight: 800, color: outcomeColor(decision.outcome.rating),
                  fontFamily: "'Space Grotesk',sans-serif",
                }}>
                  {decision.outcome.rating}/10
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>
                    {decision.outcome.rating >= 8 ? '🎉 Great outcome!' : decision.outcome.rating >= 5 ? '👍 Decent outcome' : '📚 Learning opportunity'}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    Confidence was {decision.confidence}/10 · Delta: {decision.outcome.rating >= decision.confidence ? '+' : ''}{decision.outcome.rating - decision.confidence}
                  </div>
                </div>
              </div>
              {decision.outcome.description && (
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>What happened</div>
                  <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{decision.outcome.description}</p>
                </div>
              )}
              {decision.outcome.learned && (
                <div>
                  <div style={{ fontSize: 12, color: '#10b981', marginBottom: 6, fontWeight: 500 }}>💡 Key Lesson</div>
                  <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{decision.outcome.learned}</p>
                </div>
              )}
              <button className="btn btn-secondary btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setShowOutcome(true)}>
                <Edit3 size={13} /> Edit Outcome
              </button>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-muted)' }}>
              <Clock size={32} style={{ margin: '0 auto 12px', display: 'block', opacity: 0.5 }} />
              <p style={{ fontSize: 14, marginBottom: 16 }}>Outcome not yet logged. Come back once you see how this decision played out.</p>
              <button className="btn btn-primary" onClick={() => setShowOutcome(true)}>
                <Star size={15} /> Log Outcome Now
              </button>
            </div>
          )}
        </div>
      </motion.div>

      {/* Outcome Modal */}
      <Modal open={showOutcome} onClose={() => setShowOutcome(false)} title="Log Outcome">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <label className="label">Outcome Rating: <span style={{ color: 'var(--violet-light)', fontWeight: 700 }}>{outcomeForm.rating}/10</span></label>
            <input type="range" min={1} max={10}
              value={outcomeForm.rating}
              onChange={(e) => setOutcomeForm((f) => ({ ...f, rating: Number(e.target.value) }))} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
              <span>Terrible</span><span>Perfect</span>
            </div>
          </div>
          <div>
            <label className="label">What happened?</label>
            <textarea className="input-field" rows={3} placeholder="Describe how this decision played out…"
              value={outcomeForm.description} onChange={(e) => setOutcomeForm((f) => ({ ...f, description: e.target.value }))} />
          </div>
          <div>
            <label className="label">Key lesson learned</label>
            <textarea className="input-field" rows={3} placeholder="What would you do differently? What insight did you gain?"
              value={outcomeForm.learned} onChange={(e) => setOutcomeForm((f) => ({ ...f, learned: e.target.value }))} />
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button className="btn btn-secondary" onClick={() => setShowOutcome(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleLogOutcome} disabled={saving}>
              {saving ? <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> : <><CheckCircle size={15} /> Save Outcome</>}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Modal */}
      <Modal open={showDel} onClose={() => setShowDel(false)} title="Delete Decision">
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>
          Are you sure? This will permanently delete "<strong>{decision.title}</strong>" and all its data.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={() => setShowDel(false)}>Cancel</button>
          <button className="btn btn-danger" onClick={handleDelete}><Trash2 size={15} /> Delete</button>
        </div>
      </Modal>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
