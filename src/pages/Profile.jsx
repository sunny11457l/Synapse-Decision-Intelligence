import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Camera, Trash2, LogOut, Shield, TrendingUp, BookOpen, Brain } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDecisions } from '../context/DecisionsContext';
import { logout, updateUserProfile } from '../services/auth.service';
import { useNavigate } from 'react-router-dom';
import { computeWinRate, computeTopModels } from '../utils/analytics';
import { useMemo } from 'react';
import Modal from '../components/ui/Modal';
import Toast from '../components/ui/Toast';

export default function Profile() {
  const { user }     = useAuth();
  const navigate     = useNavigate();
  const { decisions, bookmarks } = useDecisions();

  const winRate   = useMemo(() => computeWinRate(decisions), [decisions]);
  const topModels = useMemo(() => computeTopModels(decisions), [decisions]);

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [saving, setSaving]           = useState(false);
  const [toast, setToast]             = useState(null);
  const [showDanger, setShowDanger]   = useState(false);

  const handleSaveProfile = async () => {
    if (!displayName.trim()) return;
    setSaving(true);
    try {
      await updateUserProfile(displayName.trim(), user.photoURL || null);
      setToast({ message: 'Profile updated!', type: 'success' });
    } catch {
      setToast({ message: 'Failed to update profile.', type: 'error' });
    } finally { setSaving(false); }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const initials = (user?.displayName || user?.email || 'U').slice(0, 2).toUpperCase();

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      <div className="page-header">
        <h1 className="page-title">Profile</h1>
        <p className="page-subtitle">Manage your account and preferences.</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Avatar + Name */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <div className="card" style={{ padding: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 28, flexWrap: 'wrap' }}>
              {/* Avatar */}
              <div style={{ position: 'relative' }}>
                <div style={{
                  width: 80, height: 80, borderRadius: '50%',
                  background: 'linear-gradient(135deg,#7c3aed,#06b6d4)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 28, fontWeight: 700, color: '#fff',
                  fontFamily: "'Space Grotesk',sans-serif",
                  border: '3px solid rgba(124,58,237,0.4)',
                }}>
                  {initials}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>{user?.displayName || 'Thinker'}</div>
                <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>{user?.email}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                  Member since {user?.metadata?.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString('en-US', { year: 'numeric', month: 'long' }) : 'recently'}
                </div>
              </div>
            </div>

            {/* Edit name */}
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 200 }}>
                <label className="label">Display Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={14} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input className="input-field" style={{ paddingLeft: 34 }} value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Your name" />
                </div>
              </div>
              <button className="btn btn-primary" onClick={handleSaveProfile} disabled={saving || !displayName.trim()}>
                {saving ? <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> : 'Save Changes'}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Stats summary */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="card" style={{ padding: 24 }}>
            <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Your Stats</h2>
            <div className="grid-4" style={{ gap: 16 }}>
              {[
                { label: 'Decisions',      value: decisions.length,  icon: BookOpen,    color: '#7c3aed' },
                { label: 'Win Rate',       value: winRate != null ? `${winRate}%` : '—', icon: TrendingUp, color: '#10b981' },
                { label: 'Models Bookmarked', value: bookmarks.length, icon: Brain,     color: '#06b6d4' },
                { label: 'Outcomes Logged', value: decisions.filter((d) => d.outcome).length, icon: Shield, color: '#f59e0b' },
              ].map((s) => (
                <div key={s.label} style={{ textAlign: 'center', padding: '16px 8px', borderRadius: 12, background: `${s.color}0d`, border: `1px solid ${s.color}25` }}>
                  <s.icon size={20} color={s.color} style={{ margin: '0 auto 8px', display: 'block' }} />
                  <div style={{ fontSize: 22, fontWeight: 700, color: s.color, fontFamily: "'Space Grotesk',sans-serif" }}>{s.value}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{s.label}</div>
                </div>
              ))}
            </div>

            {topModels.length > 0 && (
              <div style={{ marginTop: 20, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 12 }}>Most Used Mental Model</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(124,58,237,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Brain size={18} color="#7c3aed" />
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{topModels[0].model}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Used {topModels[0].count} time{topModels[0].count > 1 ? 's' : ''}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Account actions */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <div className="card" style={{ padding: 24 }}>
            <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Account</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderRadius: 10, background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)' }}>
                <Mail size={16} color="var(--text-muted)" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Email address</div>
                  <div style={{ fontSize: 14 }}>{user?.email}</div>
                </div>
                <span className="badge badge-emerald">Verified</span>
              </div>

              <button className="btn btn-secondary" style={{ justifyContent: 'flex-start' }} onClick={handleLogout}>
                <LogOut size={16} /> Sign Out
              </button>
            </div>
          </div>
        </motion.div>

        {/* Danger zone */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div className="card" style={{ padding: 24, borderColor: 'rgba(244,63,94,0.2)' }}>
            <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8, color: 'var(--rose)' }}>Danger Zone</h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
              These actions are irreversible. Please be absolutely certain before proceeding.
            </p>
            <button className="btn btn-danger" onClick={() => setShowDanger(true)}>
              <Trash2 size={15} /> Delete All Data
            </button>
          </div>
        </motion.div>
      </div>

      {/* Danger modal */}
      <Modal open={showDanger} onClose={() => setShowDanger(false)} title="Delete All Data">
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 8 }}>
          This will permanently delete all <strong>{decisions.length} decisions</strong> and your bookmarks. Your account will remain active.
        </p>
        <p style={{ color: '#fda4af', fontSize: 13, marginBottom: 24 }}>⚠️ This action cannot be undone.</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={() => setShowDanger(false)}>Cancel</button>
          <button className="btn btn-danger" onClick={async () => {
            // In a real app you'd batch delete — here we log out instead of actual data wipe
            setShowDanger(false);
            setToast({ message: 'Data deletion is disabled in demo mode.', type: 'info' });
          }}>
            <Trash2 size={15} /> Yes, Delete Everything
          </button>
        </div>
      </Modal>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
