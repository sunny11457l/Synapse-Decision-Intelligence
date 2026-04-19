import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PlusCircle, TrendingUp, BookOpen, Target, Zap, ArrowRight, CheckCircle, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDecisions } from '../context/DecisionsContext';
import { computeWinRate, computeTopModels } from '../utils/analytics';
import { MENTAL_MODELS } from '../data/mentalModels';

const CATEGORY_COLORS = {
  Career: '#7c3aed', Finance: '#f59e0b', Relationships: '#f43f5e',
  Health: '#10b981', Personal: '#06b6d4', Business: '#8b5cf6', Other: '#64748b',
};

function StatCard({ label, value, sub, color, icon: Icon }) {
  return (
    <div className="stat-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>{label}</div>
          <div style={{ fontSize: 32, fontWeight: 700, color: color || 'var(--text-primary)', fontFamily: "'Space Grotesk',sans-serif" }}>{value}</div>
          {sub && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{sub}</div>}
        </div>
        {Icon && (
          <div style={{ width: 40, height: 40, borderRadius: 10, background: `${color || '#7c3aed'}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon size={18} color={color || '#7c3aed'} />
          </div>
        )}
      </div>
    </div>
  );
}

function DecisionCard({ d }) {
  const statusColor = d.outcome ? '#10b981' : '#f59e0b';
  const statusLabel = d.outcome ? 'Outcome logged' : 'Awaiting outcome';
  const date = d.createdAt?.toDate ? d.createdAt.toDate() : new Date(d.createdAt);

  return (
    <Link to={`/decisions/${d.id}`} style={{ textDecoration: 'none' }}>
      <motion.div className="card" style={{ padding: '18px 20px', cursor: 'pointer' }} whileHover={{ y: -2 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
          <span className={`badge ${CATEGORY_COLORS[d.category] ? '' : 'badge-slate'}`}
            style={{ background: `${CATEGORY_COLORS[d.category] || '#64748b'}20`, color: CATEGORY_COLORS[d.category] || '#94a3b8', border: `1px solid ${CATEGORY_COLORS[d.category] || '#64748b'}40` }}>
            {d.category || 'Other'}
          </span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{date.toLocaleDateString()}</span>
        </div>
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, lineHeight: 1.4 }}>{d.title}</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: statusColor }} />
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{statusLabel}</span>
        </div>
      </motion.div>
    </Link>
  );
}

const MOTD_MODELS = MENTAL_MODELS.slice(0, 5);

export default function Dashboard() {
  const { user } = useAuth();
  const { decisions, loading } = useDecisions();

  const winRate    = useMemo(() => computeWinRate(decisions), [decisions]);
  const topModels  = useMemo(() => computeTopModels(decisions), [decisions]);
  const thisMonth  = useMemo(() => {
    const now = new Date();
    return decisions.filter((d) => {
      const date = d.createdAt?.toDate ? d.createdAt.toDate() : new Date(d.createdAt);
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    }).length;
  }, [decisions]);

  const pending    = useMemo(() => decisions.filter((d) => !d.outcome).length, [decisions]);
  const recent     = useMemo(() => decisions.slice(0, 3), [decisions]);
  const motd       = useMemo(() => MOTD_MODELS[new Date().getDay() % MOTD_MODELS.length], []);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <div className="spinner" />
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 className="page-title">{greeting()}, {user?.displayName?.split(' ')[0] || 'Thinker'} 👋</h1>
          <p className="page-subtitle">Here's your decision intelligence snapshot.</p>
        </div>
        <Link to="/decisions/new" className="btn btn-primary">
          <PlusCircle size={16} /> Log a Decision
        </Link>
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: 32 }}>
        {[
          { label: 'Total Decisions',   value: decisions.length,        icon: BookOpen,   color: '#7c3aed', sub: 'all time' },
          { label: 'Win Rate',          value: winRate != null ? `${winRate}%` : '—', icon: TrendingUp, color: '#10b981', sub: 'outcomes rated 6+/10' },
          { label: 'This Month',        value: thisMonth,               icon: Target,     color: '#06b6d4', sub: 'new decisions' },
          { label: 'Pending Outcomes',  value: pending,                 icon: Clock,      color: '#f59e0b', sub: 'awaiting review' },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
            <StatCard {...s} />
          </motion.div>
        ))}
      </div>

      <div className="grid-2" style={{ gap: 24, alignItems: 'start' }}>
        {/* Recent Decisions */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: 17, fontWeight: 600 }}>Recent Decisions</h2>
            <Link to="/journal" style={{ fontSize: 13, color: 'var(--violet-light)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
              View all <ArrowRight size={13} />
            </Link>
          </div>

          {recent.length === 0 ? (
            <div className="card empty-state" style={{ padding: 40 }}>
              <div className="empty-state-icon"><BookOpen size={24} /></div>
              <p style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>No decisions yet</p>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Log your first decision to get started.</p>
              <Link to="/decisions/new" className="btn btn-primary btn-sm" style={{ marginTop: 8 }}>
                <PlusCircle size={14} /> Log Decision
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {recent.map((d, i) => (
                <motion.div key={d.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}>
                  <DecisionCard d={d} />
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Model of the Day */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="card" style={{ padding: 24, background: 'linear-gradient(135deg, rgba(124,58,237,0.12), rgba(6,182,212,0.08))', borderColor: 'rgba(124,58,237,0.2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <Zap size={14} color="#fcd34d" />
                <span style={{ fontSize: 11, fontWeight: 600, color: '#fcd34d', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Model of the Day</span>
              </div>
              <div style={{ fontSize: 28, marginBottom: 10 }}>{motd.icon}</div>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>{motd.name}</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 16 }}>{motd.tagline}</p>
              <Link to="/models" className="btn btn-secondary btn-sm">Explore Model <ArrowRight size={13} /></Link>
            </div>
          </motion.div>

          {/* Top Mental Models */}
          {topModels.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <div className="card" style={{ padding: 20 }}>
                <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Your Top Mental Models</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {topModels.slice(0, 4).map((m) => (
                    <div key={m.model} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 13, color: 'var(--text-secondary)', flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.model}</span>
                      <span style={{ fontSize: 12, color: 'var(--violet-light)', fontWeight: 600 }}>×{m.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Quick actions */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            <div className="card" style={{ padding: 20 }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 14 }}>Quick Actions</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <Link to="/decisions/new" className="btn btn-secondary btn-sm" style={{ justifyContent: 'flex-start' }}>
                  <PlusCircle size={14} /> Log a new decision
                </Link>
                <Link to="/journal" className="btn btn-secondary btn-sm" style={{ justifyContent: 'flex-start' }}>
                  <Clock size={14} /> Review pending outcomes
                </Link>
                <Link to="/analytics" className="btn btn-secondary btn-sm" style={{ justifyContent: 'flex-start' }}>
                  <TrendingUp size={14} /> View analytics
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
