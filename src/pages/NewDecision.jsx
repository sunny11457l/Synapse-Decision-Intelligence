import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, Check, Brain, Lightbulb, Sliders } from 'lucide-react';
import { useDecisions } from '../context/DecisionsContext';
import { MENTAL_MODELS } from '../data/mentalModels';
import Toast from '../components/ui/Toast';

const CATEGORIES = ['Career', 'Finance', 'Relationships', 'Health', 'Personal', 'Business', 'Other'];
const STAKES     = ['Low', 'Medium', 'High'];

const STEPS = [
  { title: 'The Decision',   icon: Brain,      desc: 'What are you deciding?' },
  { title: 'Your Reasoning', icon: Lightbulb,  desc: 'How are you thinking about it?' },
  { title: 'Mental Models',  icon: Sliders,    desc: 'Which frameworks are you using?' },
];

export default function NewDecision() {
  const { createDecision } = useDecisions();
  const navigate = useNavigate();

  const [step, setStep]     = useState(0);
  const [loading, setLoading] = useState(false);
  const [toast, setToast]   = useState(null);

  const [form, setForm] = useState({
    title:       '',
    category:    '',
    stakes:      'Medium',
    deadline:    '',
    description: '',
    pros:        '',
    cons:        '',
    fears:       '',
    constraints: '',
    modelsUsed:  [],
    confidence:  7,
  });

  const set = useCallback((k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value })), []);
  const setVal = useCallback((k, v) => setForm((f) => ({ ...f, [k]: v })), []);

  const toggleModel = useCallback((name) => {
    setForm((f) => ({
      ...f,
      modelsUsed: f.modelsUsed.includes(name)
        ? f.modelsUsed.filter((m) => m !== name)
        : [...f.modelsUsed, name],
    }));
  }, []);

  const validate = () => {
    if (step === 0 && !form.title.trim()) { setToast({ message: 'Please enter a decision title.', type: 'error' }); return false; }
    if (step === 0 && !form.category)     { setToast({ message: 'Please select a category.', type: 'error' }); return false; }
    return true;
  };

  const next = () => { if (validate()) setStep((s) => s + 1); };
  const prev = () => setStep((s) => s - 1);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const id = await createDecision({ ...form, outcome: null });
      setToast({ message: 'Decision logged successfully!', type: 'success' });
      setTimeout(() => navigate(`/decisions/${id}`), 800);
    } catch {
      setToast({ message: 'Failed to save. Please try again.', type: 'error' });
    } finally { setLoading(false); }
  };

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">Log a New Decision</h1>
        <p className="page-subtitle">Walk through your reasoning step by step.</p>
      </div>

      {/* Step indicator */}
      <div className="step-indicator" style={{ marginBottom: 40 }}>
        {STEPS.map((s, i) => (
          <div key={i} style={{ display: 'contents' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <div className={`step-dot ${i < step ? 'done' : i === step ? 'active' : ''}`}>
                {i < step ? <Check size={14} /> : i + 1}
              </div>
              <span style={{ fontSize: 11, color: i === step ? 'var(--violet-light)' : 'var(--text-muted)', whiteSpace: 'nowrap', fontWeight: i === step ? 600 : 400 }}>
                {s.title}
              </span>
            </div>
            {i < STEPS.length - 1 && <div className={`step-line${i < step ? ' done' : ''}`} style={{ marginTop: -16 }} />}
          </div>
        ))}
      </div>

      {/* Steps */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          {/* ── Step 0: The Decision ─────────────── */}
          {step === 0 && (
            <div className="card" style={{ padding: 32, display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <label className="label">Decision Title *</label>
                <input className="input-field" placeholder="e.g. Should I accept the job offer at Company X?" value={form.title} onChange={set('title')} />
              </div>

              <div>
                <label className="label">Brief Description</label>
                <textarea className="input-field" rows={3} placeholder="Provide any context about this decision…" value={form.description} onChange={set('description')} />
              </div>

              <div className="grid-2">
                <div>
                  <label className="label">Category *</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {CATEGORIES.map((c) => (
                      <button key={c} type="button"
                        className={`tag-option${form.category === c ? ' selected' : ''}`}
                        onClick={() => setVal('category', c)}>
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="label">Stakes</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {STAKES.map((s) => (
                      <button key={s} type="button"
                        className={`tag-option${form.stakes === s ? ' selected' : ''}`}
                        onClick={() => setVal('stakes', s)}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="label">Decision Deadline (optional)</label>
                <input className="input-field" type="date" value={form.deadline} onChange={set('deadline')}
                  style={{ colorScheme: 'dark' }} />
              </div>
            </div>
          )}

          {/* ── Step 1: Reasoning ────────────────── */}
          {step === 1 && (
            <div className="card" style={{ padding: 32, display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <label className="label">Pros (reasons to go ahead)</label>
                <textarea className="input-field" rows={4} placeholder="List the upsides, opportunities, or reasons for this choice…" value={form.pros} onChange={set('pros')} />
              </div>
              <div>
                <label className="label">Cons (reasons against)</label>
                <textarea className="input-field" rows={4} placeholder="List the downsides, risks, or reasons against this choice…" value={form.cons} onChange={set('cons')} />
              </div>
              <div>
                <label className="label">Constraints</label>
                <textarea className="input-field" rows={3} placeholder="What constraints are you operating under? (time, money, relationships…)" value={form.constraints} onChange={set('constraints')} />
              </div>
              <div>
                <label className="label">What are you most afraid of?</label>
                <textarea className="input-field" rows={3} placeholder="Being honest about your fears forces clarity…" value={form.fears} onChange={set('fears')} />
              </div>
            </div>
          )}

          {/* ── Step 2: Mental Models ─────────────── */}
          {step === 2 && (
            <div className="card" style={{ padding: 32, display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div>
                <label className="label" style={{ marginBottom: 12 }}>Which mental models are you applying? (select all that apply)</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {MENTAL_MODELS.map((m) => (
                    <button key={m.id} type="button"
                      className={`tag-option${form.modelsUsed.includes(m.name) ? ' selected' : ''}`}
                      onClick={() => toggleModel(m.name)}
                      style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <span>{m.icon}</span> {m.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label">Confidence in this decision: <span style={{ color: 'var(--violet-light)', fontWeight: 700 }}>{form.confidence}/10</span></label>
                <input type="range" min={1} max={10} value={form.confidence}
                  onChange={(e) => setVal('confidence', Number(e.target.value))} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                  <span>Very unsure</span><span>Completely confident</span>
                </div>
              </div>

              {/* Summary preview */}
              <div style={{ background: 'rgba(124,58,237,0.07)', border: '1px solid rgba(124,58,237,0.15)', borderRadius: 12, padding: 20 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--violet-light)', marginBottom: 12 }}>Decision Summary</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, color: 'var(--text-secondary)' }}>
                  <div><span style={{ color: 'var(--text-muted)' }}>Title:</span> {form.title}</div>
                  <div><span style={{ color: 'var(--text-muted)' }}>Category:</span> {form.category} · Stakes: {form.stakes}</div>
                  <div><span style={{ color: 'var(--text-muted)' }}>Models:</span> {form.modelsUsed.length > 0 ? form.modelsUsed.join(', ') : 'None selected'}</div>
                  <div><span style={{ color: 'var(--text-muted)' }}>Confidence:</span> {form.confidence}/10</div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24 }}>
        <button className="btn btn-secondary" onClick={prev} disabled={step === 0} style={{ visibility: step === 0 ? 'hidden' : 'visible' }}>
          <ChevronLeft size={16} /> Back
        </button>

        {step < 2 ? (
          <button className="btn btn-primary" onClick={next}>
            Continue <ChevronRight size={16} />
          </button>
        ) : (
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading} style={{ minWidth: 140, justifyContent: 'center' }}>
            {loading ? <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> : <><Check size={16} /> Save Decision</>}
          </button>
        )}
      </div>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
