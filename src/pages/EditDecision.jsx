import { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import { useDecisions } from '../context/DecisionsContext';
import { MENTAL_MODELS } from '../data/mentalModels';
import Toast from '../components/ui/Toast';

const CATEGORIES = ['Career', 'Finance', 'Relationships', 'Health', 'Personal', 'Business', 'Other'];
const STAKES     = ['Low', 'Medium', 'High'];

export default function EditDecision() {
  const { id }        = useParams();
  const navigate      = useNavigate();
  const { decisions, editDecision } = useDecisions();

  const decision = decisions.find((d) => d.id === id);

  const [step, setStep]   = useState(0);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const [form, setForm] = useState(decision ? {
    title:       decision.title       || '',
    category:    decision.category    || '',
    stakes:      decision.stakes      || 'Medium',
    deadline:    decision.deadline    || '',
    description: decision.description || '',
    pros:        decision.pros        || '',
    cons:        decision.cons        || '',
    fears:       decision.fears       || '',
    constraints: decision.constraints || '',
    modelsUsed:  decision.modelsUsed  || [],
    confidence:  decision.confidence  || 7,
  } : {});

  const set    = useCallback((k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value })), []);
  const setVal = useCallback((k, v) => setForm((f) => ({ ...f, [k]: v })), []);
  const toggleModel = useCallback((name) =>
    setForm((f) => ({ ...f, modelsUsed: f.modelsUsed.includes(name) ? f.modelsUsed.filter((m) => m !== name) : [...f.modelsUsed, name] })), []);

  if (!decision) { navigate('/journal'); return null; }

  const handleSave = async () => {
    if (!form.title.trim()) { setToast({ message: 'Title is required.', type: 'error' }); return; }
    setLoading(true);
    try {
      await editDecision(id, { ...decision, ...form });
      setToast({ message: 'Decision updated!', type: 'success' });
      setTimeout(() => navigate(`/decisions/${id}`), 700);
    } catch { setToast({ message: 'Update failed.', type: 'error' }); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: 20 }}>
        <ArrowLeft size={15} /> Back
      </button>
      <div className="page-header">
        <h1 className="page-title">Edit Decision</h1>
      </div>

      {/* Step tabs */}
      <div className="tabs" style={{ marginBottom: 28 }}>
        {['The Decision', 'Reasoning', 'Mental Models'].map((t, i) => (
          <button key={i} className={`tab${step === i ? ' active' : ''}`} onClick={() => setStep(i)}>{t}</button>
        ))}
      </div>

      <div className="card" style={{ padding: 32, display: 'flex', flexDirection: 'column', gap: 20 }}>
        {step === 0 && (
          <>
            <div>
              <label className="label">Decision Title *</label>
              <input className="input-field" value={form.title} onChange={set('title')} />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea className="input-field" rows={3} value={form.description} onChange={set('description')} />
            </div>
            <div className="grid-2">
              <div>
                <label className="label">Category</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {CATEGORIES.map((c) => (
                    <button key={c} type="button" className={`tag-option${form.category === c ? ' selected' : ''}`} onClick={() => setVal('category', c)}>{c}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label">Stakes</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {STAKES.map((s) => (
                    <button key={s} type="button" className={`tag-option${form.stakes === s ? ' selected' : ''}`} onClick={() => setVal('stakes', s)}>{s}</button>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <label className="label">Deadline</label>
              <input className="input-field" type="date" value={form.deadline} onChange={set('deadline')} style={{ colorScheme: 'dark' }} />
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <div><label className="label">Pros</label><textarea className="input-field" rows={4} value={form.pros} onChange={set('pros')} /></div>
            <div><label className="label">Cons</label><textarea className="input-field" rows={4} value={form.cons} onChange={set('cons')} /></div>
            <div><label className="label">Constraints</label><textarea className="input-field" rows={3} value={form.constraints} onChange={set('constraints')} /></div>
            <div><label className="label">Fears</label><textarea className="input-field" rows={3} value={form.fears} onChange={set('fears')} /></div>
          </>
        )}

        {step === 2 && (
          <>
            <div>
              <label className="label" style={{ marginBottom: 12 }}>Mental Models</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {MENTAL_MODELS.map((m) => (
                  <button key={m.id} type="button" className={`tag-option${form.modelsUsed.includes(m.name) ? ' selected' : ''}`} onClick={() => toggleModel(m.name)}>
                    {m.icon} {m.name}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Confidence: <span style={{ color: 'var(--violet-light)', fontWeight: 700 }}>{form.confidence}/10</span></label>
              <input type="range" min={1} max={10} value={form.confidence} onChange={(e) => setVal('confidence', Number(e.target.value))} />
            </div>
          </>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}>
        <button className="btn btn-secondary" onClick={() => setStep((s) => s - 1)} style={{ visibility: step === 0 ? 'hidden' : 'visible' }}>
          <ChevronLeft size={15} /> Previous
        </button>
        <div style={{ display: 'flex', gap: 12 }}>
          {step < 2 && <button className="btn btn-secondary" onClick={() => setStep((s) => s + 1)}>Next <ChevronRight size={15} /></button>}
          <button className="btn btn-primary" onClick={handleSave} disabled={loading} style={{ minWidth: 120, justifyContent: 'center' }}>
            {loading ? <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> : <><Check size={15} /> Save Changes</>}
          </button>
        </div>
      </div>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
