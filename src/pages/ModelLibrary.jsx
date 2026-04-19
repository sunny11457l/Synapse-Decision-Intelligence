import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Bookmark, X, ChevronRight, Users, Lightbulb } from 'lucide-react';
import { MENTAL_MODELS, MODEL_CATEGORIES } from '../data/mentalModels';
import { useDecisions } from '../context/DecisionsContext';
import Modal from '../components/ui/Modal';
import Toast from '../components/ui/Toast';

const CATEGORY_COLORS = {
  Thinking: '#7c3aed', Strategy: '#06b6d4', Psychology: '#f43f5e', Systems: '#10b981',
};

export default function ModelLibrary() {
  const { bookmarkModel, isBookmarked } = useDecisions();

  const [search,    setSearch]    = useState('');
  const [category,  setCategory]  = useState('All');
  const [selected,  setSelected]  = useState(null);
  const [toast,     setToast]     = useState(null);

  const filtered = useMemo(() =>
    MENTAL_MODELS.filter((m) => {
      const matchCat = category === 'All' || m.category === category;
      const matchQ   = !search || m.name.toLowerCase().includes(search.toLowerCase()) || m.tagline.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchQ;
    }), [search, category]);

  const handleBookmark = async (e, modelId) => {
    e.stopPropagation();
    try {
      await bookmarkModel(modelId);
      const wasBookmarked = isBookmarked(modelId);
      setToast({ message: wasBookmarked ? 'Bookmark removed.' : 'Model bookmarked!', type: 'success' });
    } catch {
      setToast({ message: 'Failed to update bookmark.', type: 'error' });
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Mental Model Library</h1>
        <p className="page-subtitle">{MENTAL_MODELS.length} thinking frameworks to sharpen your decisions.</p>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 28, alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 200px' }}>
          <Search size={15} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="input-field" style={{ paddingLeft: 34, paddingTop: 9, paddingBottom: 9, fontSize: 13 }}
            placeholder="Search models…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="tabs">
          {MODEL_CATEGORIES.map((c) => (
            <button key={c} className={`tab${category === c ? ' active' : ''}`} onClick={() => setCategory(c)}>{c}</button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid-3" style={{ gap: 16 }}>
        <AnimatePresence>
          {filtered.map((m, i) => {
            const catColor  = CATEGORY_COLORS[m.category] || '#64748b';
            const bookmarked = isBookmarked(m.id);
            return (
              <motion.div
                key={m.id}
                className="card"
                style={{ padding: 24, cursor: 'pointer', position: 'relative' }}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: i * 0.03 }}
                whileHover={{ y: -3 }}
                layout
                onClick={() => setSelected(m)}
              >
                {/* Bookmark btn */}
                <button
                  onClick={(e) => handleBookmark(e, m.id)}
                  style={{ position: 'absolute', top: 14, right: 14, background: 'none', border: 'none', cursor: 'pointer', color: bookmarked ? '#fcd34d' : 'var(--text-muted)', transition: 'color 0.2s' }}
                  title={bookmarked ? 'Remove bookmark' : 'Bookmark'}
                >
                  <Bookmark size={15} fill={bookmarked ? '#fcd34d' : 'none'} />
                </button>

                {/* Icon */}
                <div style={{ fontSize: 32, marginBottom: 12 }}>{m.icon}</div>

                {/* Category badge */}
                <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', padding: '2px 8px', borderRadius: 100, background: `${catColor}20`, color: catColor, border: `1px solid ${catColor}40`, marginBottom: 10, display: 'inline-block' }}>
                  {m.category}
                </span>

                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8, lineHeight: 1.3 }}>{m.name}</h3>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 14 }}>{m.tagline}</p>

                <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--violet-light)' }}>
                  Learn more <ChevronRight size={13} />
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon"><Search size={24} /></div>
          <p style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>No models match your search</p>
        </div>
      )}

      {/* Model Detail Modal */}
      {selected && (
        <Modal open={!!selected} onClose={() => setSelected(null)} title="" maxWidth={620}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Header */}
            <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
              <div style={{ fontSize: 40 }}>{selected.icon}</div>
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', padding: '2px 8px', borderRadius: 100, background: `${CATEGORY_COLORS[selected.category] || '#64748b'}20`, color: CATEGORY_COLORS[selected.category] || '#64748b', border: `1px solid ${CATEGORY_COLORS[selected.category] || '#64748b'}40`, display: 'inline-block', marginBottom: 8 }}>
                  {selected.category}
                </span>
                <h2 style={{ fontSize: 22, fontWeight: 700 }}>{selected.name}</h2>
                <p style={{ fontSize: 14, color: 'var(--text-muted)', marginTop: 4, fontStyle: 'italic' }}>{selected.tagline}</p>
              </div>
            </div>

            {/* Definition */}
            <div style={{ background: 'rgba(124,58,237,0.06)', border: '1px solid rgba(124,58,237,0.12)', borderRadius: 10, padding: 16 }}>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>{selected.definition}</p>
            </div>

            {/* Example */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: '#06b6d4', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                <Lightbulb size={13} /> Real-World Example
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7 }}>{selected.example}</p>
            </div>

            {/* How to Apply */}
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#10b981', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>How to Apply</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {selected.howToApply.map((step, i) => (
                  <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#10b981', flexShrink: 0 }}>{i + 1}</div>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, paddingTop: 2 }}>{step}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Famous Users */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: '#f59e0b', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                <Users size={13} /> Famous Users
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {selected.famousUsers.map((u) => (
                  <span key={u} className="badge badge-amber">{u}</span>
                ))}
              </div>
            </div>

            {/* Bookmark btn */}
            <button
              className={`btn ${isBookmarked(selected.id) ? 'btn-secondary' : 'btn-primary'}`}
              onClick={(e) => { handleBookmark(e, selected.id); }}
              style={{ alignSelf: 'flex-start' }}
            >
              <Bookmark size={15} fill={isBookmarked(selected.id) ? '#fcd34d' : 'none'} color={isBookmarked(selected.id) ? '#fcd34d' : 'currentColor'} />
              {isBookmarked(selected.id) ? 'Bookmarked' : 'Bookmark This Model'}
            </button>
          </div>
        </Modal>
      )}

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
