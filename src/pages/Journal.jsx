import { useState, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { PlusCircle, Search, Trash2, Edit3, Eye, Filter, ChevronDown } from 'lucide-react';
import { useDecisions } from '../context/DecisionsContext';
import Toast from '../components/ui/Toast';
import Modal from '../components/ui/Modal';

const CATEGORIES = ['All', 'Career', 'Finance', 'Relationships', 'Health', 'Personal', 'Business', 'Other'];
const STAKES     = ['All', 'Low', 'Medium', 'High'];
const SORT_OPTS  = [
  { value: 'newest',     label: 'Newest First' },
  { value: 'oldest',     label: 'Oldest First' },
  { value: 'confidence', label: 'Confidence ↓' },
  { value: 'outcome',    label: 'Outcome Rating ↓' },
];

const CATEGORY_COLORS = {
  Career: '#7c3aed', Finance: '#f59e0b', Relationships: '#f43f5e',
  Health: '#10b981', Personal: '#06b6d4', Business: '#8b5cf6', Other: '#64748b',
};
const STAKES_BADGE = { Low: 'badge-emerald', Medium: 'badge-amber', High: 'badge-rose' };

export default function Journal() {
  const { decisions, removeDecision, loading } = useDecisions();
  const navigate = useNavigate();

  const [search,   setSearch]   = useState('');
  const [category, setCategory] = useState('All');
  const [stakes,   setStakes]   = useState('All');
  const [status,   setStatus]   = useState('All');   // 'All' | 'Pending' | 'Logged'
  const [sort,     setSort]     = useState('newest');
  const [toast,    setToast]    = useState(null);
  const [delId,    setDelId]    = useState(null);

  const filtered = useMemo(() => {
    let list = [...decisions];

    if (search)          list = list.filter((d) => d.title.toLowerCase().includes(search.toLowerCase()));
    if (category !== 'All') list = list.filter((d) => d.category === category);
    if (stakes   !== 'All') list = list.filter((d) => d.stakes   === stakes);
    if (status   === 'Pending') list = list.filter((d) => !d.outcome);
    if (status   === 'Logged')  list = list.filter((d) =>  d.outcome);

    list.sort((a, b) => {
      const aDate = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt || 0);
      const bDate = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt || 0);
      if (sort === 'newest')     return bDate - aDate;
      if (sort === 'oldest')     return aDate - bDate;
      if (sort === 'confidence') return (b.confidence || 0) - (a.confidence || 0);
      if (sort === 'outcome')    return (b.outcome?.rating || 0) - (a.outcome?.rating || 0);
      return 0;
    });

    return list;
  }, [decisions, search, category, stakes, status, sort]);

  const confirmDelete = useCallback(async () => {
    try {
      await removeDecision(delId);
      setToast({ message: 'Decision deleted.', type: 'success' });
    } catch {
      setToast({ message: 'Failed to delete.', type: 'error' });
    } finally { setDelId(null); }
  }, [delId, removeDecision]);

  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}><div className="spinner" /></div>;

  return (
    <div>
      {/* Header */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 className="page-title">Decision Journal</h1>
          <p className="page-subtitle">{decisions.length} decision{decisions.length !== 1 ? 's' : ''} logged</p>
        </div>
        <Link to="/decisions/new" className="btn btn-primary"><PlusCircle size={16} /> New Decision</Link>
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: 24, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 200px' }}>
          <Search size={15} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="input-field" style={{ paddingLeft: 34, paddingTop: 8, paddingBottom: 8, fontSize: 13 }}
            placeholder="Search decisions…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        {/* Category */}
        <div style={{ position: 'relative' }}>
          <select className="input-field" style={{ paddingTop: 8, paddingBottom: 8, paddingRight: 30, fontSize: 13, appearance: 'none', cursor: 'pointer' }}
            value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <ChevronDown size={13} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
        </div>

        {/* Stakes */}
        <div style={{ position: 'relative' }}>
          <select className="input-field" style={{ paddingTop: 8, paddingBottom: 8, paddingRight: 30, fontSize: 13, appearance: 'none', cursor: 'pointer' }}
            value={stakes} onChange={(e) => setStakes(e.target.value)}>
            {STAKES.map((s) => <option key={s} value={s}>{s === 'All' ? 'Any Stakes' : `Stakes: ${s}`}</option>)}
          </select>
          <ChevronDown size={13} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
        </div>

        {/* Status */}
        <div className="tabs" style={{ padding: '3px', gap: 2 }}>
          {['All', 'Pending', 'Logged'].map((s) => (
            <button key={s} className={`tab${status === s ? ' active' : ''}`} style={{ padding: '5px 12px', fontSize: 12 }} onClick={() => setStatus(s)}>{s}</button>
          ))}
        </div>

        {/* Sort */}
        <div style={{ position: 'relative' }}>
          <select className="input-field" style={{ paddingTop: 8, paddingBottom: 8, paddingRight: 30, fontSize: 13, appearance: 'none', cursor: 'pointer' }}
            value={sort} onChange={(e) => setSort(e.target.value)}>
            {SORT_OPTS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <ChevronDown size={13} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><Filter size={24} /></div>
          <p style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>No decisions match your filters</p>
          <p style={{ fontSize: 13 }}>Try adjusting the search or filters above.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <AnimatePresence>
            {filtered.map((d, i) => {
              const date = d.createdAt?.toDate ? d.createdAt.toDate() : new Date(d.createdAt || 0);
              return (
                <motion.div
                  key={d.id}
                  className="card"
                  style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: i * 0.03 }}
                  layout
                >
                  {/* Category dot */}
                  <div style={{ width: 8, height: 8, borderRadius: '50%', flexShrink: 0, background: CATEGORY_COLORS[d.category] || '#64748b' }} />

                  {/* Title + meta */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.title}</div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{date.toLocaleDateString()}</span>
                      <span className={`badge ${STAKES_BADGE[d.stakes] || 'badge-slate'}`}>{d.stakes || 'Medium'}</span>
                      {d.category && <span style={{ fontSize: 12, color: CATEGORY_COLORS[d.category] || '#94a3b8' }}>{d.category}</span>}
                      {d.confidence && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Conf: {d.confidence}/10</span>}
                    </div>
                  </div>

                  {/* Outcome */}
                  <div style={{ flexShrink: 0 }}>
                    {d.outcome ? (
                      <span className="badge badge-emerald">✓ {d.outcome.rating}/10</span>
                    ) : (
                      <span className="badge badge-amber">Pending</span>
                    )}
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <button className="btn-icon" title="View" onClick={() => navigate(`/decisions/${d.id}`)}><Eye size={15} /></button>
                    <button className="btn-icon" title="Edit" onClick={() => navigate(`/decisions/${d.id}/edit`)}><Edit3 size={15} /></button>
                    <button className="btn-icon" title="Delete" onClick={() => setDelId(d.id)}
                      style={{ background: 'rgba(244,63,94,0.07)', borderColor: 'rgba(244,63,94,0.2)', color: '#f43f5e' }}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Delete confirm modal */}
      <Modal open={!!delId} onClose={() => setDelId(null)} title="Delete Decision">
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>
          Are you sure you want to delete this decision? This action cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={() => setDelId(null)}>Cancel</button>
          <button className="btn btn-danger" onClick={confirmDelete}><Trash2 size={15} /> Delete</button>
        </div>
      </Modal>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
