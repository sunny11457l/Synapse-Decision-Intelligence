import { lazy, Suspense, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  BarChart, Bar, XAxis, YAxis, Tooltip,
  LineChart, Line, CartesianGrid,
  ScatterChart, Scatter, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { useDecisions } from '../context/DecisionsContext';
import {
  computeWinRate, computeTopModels, computeConfidenceVsOutcome,
  computeCategoryBreakdown, computeMonthlyTrend, computeAvgConfidence,
  detectCognitiveBiases,
} from '../utils/analytics';
import { AlertTriangle, Info, TrendingUp, Target, Brain, BarChart2, Zap } from 'lucide-react';

const COLORS = ['#7c3aed', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#64748b'];

const tooltipStyle = {
  contentStyle: { background: '#111827', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 8, color: '#f1f5f9', fontSize: 13 },
  cursor: { fill: 'rgba(124,58,237,0.08)' },
};

function SectionHeader({ icon: Icon, title, color = '#7c3aed' }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
      <div style={{ width: 32, height: 32, borderRadius: 8, background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={16} color={color} />
      </div>
      <h2 style={{ fontSize: 16, fontWeight: 600 }}>{title}</h2>
    </div>
  );
}

function EmptyChart({ message }) {
  return (
    <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
      {message}
    </div>
  );
}

export default function Analytics() {
  const { decisions, loading } = useDecisions();

  const winRate       = useMemo(() => computeWinRate(decisions), [decisions]);
  const topModels     = useMemo(() => computeTopModels(decisions), [decisions]);
  const confVsOut     = useMemo(() => computeConfidenceVsOutcome(decisions), [decisions]);
  const categoryData  = useMemo(() => computeCategoryBreakdown(decisions), [decisions]);
  const monthlyTrend  = useMemo(() => computeMonthlyTrend(decisions), [decisions]);
  const avgConf       = useMemo(() => computeAvgConfidence(decisions), [decisions]);
  const biases        = useMemo(() => detectCognitiveBiases(decisions), [decisions]);

  const withOutcome   = decisions.filter((d) => d.outcome);
  const pending       = decisions.filter((d) => !d.outcome);
  const avgOutcome    = withOutcome.length
    ? Math.round(withOutcome.reduce((a, d) => a + d.outcome.rating, 0) / withOutcome.length * 10) / 10
    : null;

  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Analytics</h1>
        <p className="page-subtitle">Your decision intelligence at a glance.</p>
      </div>

      {decisions.length === 0 ? (
        <div className="empty-state" style={{ marginTop: 60 }}>
          <div className="empty-state-icon"><BarChart2 size={28} /></div>
          <p style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>No data yet</p>
          <p style={{ fontSize: 13 }}>Log your first decision and come back here.</p>
        </div>
      ) : (
        <>
          {/* ── Cognitive Bias Alerts ──────────────── */}
          {biases.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 28 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {biases.map((b, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'flex-start', gap: 12,
                    padding: '14px 18px', borderRadius: 12,
                    background: b.severity === 'warning' ? 'rgba(245,158,11,0.08)' : 'rgba(6,182,212,0.08)',
                    border: `1px solid ${b.severity === 'warning' ? 'rgba(245,158,11,0.25)' : 'rgba(6,182,212,0.25)'}`,
                  }}>
                    {b.severity === 'warning'
                      ? <AlertTriangle size={16} color="#f59e0b" style={{ flexShrink: 0, marginTop: 1 }} />
                      : <Info        size={16} color="#06b6d4" style={{ flexShrink: 0, marginTop: 1 }} />}
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{b.message}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ── Key Stats Row ──────────────────────── */}
          <div className="grid-4" style={{ marginBottom: 28 }}>
            {[
              { label: 'Decisions Logged',  value: decisions.length, color: '#7c3aed', icon: Brain },
              { label: 'Win Rate',          value: winRate != null ? `${winRate}%` : '—', color: '#10b981', icon: TrendingUp },
              { label: 'Avg Confidence',    value: avgConf != null ? `${avgConf}/10` : '—', color: '#06b6d4', icon: Target },
              { label: 'Avg Outcome',       value: avgOutcome != null ? `${avgOutcome}/10` : '—', color: '#f59e0b', icon: Zap },
            ].map((s, i) => (
              <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                <div className="stat-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{s.label}</div>
                      <div style={{ fontSize: 30, fontWeight: 700, color: s.color, fontFamily: "'Space Grotesk',sans-serif" }}>{s.value}</div>
                    </div>
                    <div style={{ width: 36, height: 36, borderRadius: 8, background: `${s.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <s.icon size={16} color={s.color} />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="grid-2" style={{ gap: 24, marginBottom: 24 }}>
            {/* ── Monthly Trend ──────────────────── */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <div className="card" style={{ padding: 24 }}>
                <SectionHeader icon={TrendingUp} title="Monthly Decisions" color="#7c3aed" />
                {monthlyTrend.length < 2 ? <EmptyChart message="Need more months of data" /> : (
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={monthlyTrend} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="month" tick={{ fill: '#475569', fontSize: 11 }} />
                      <YAxis tick={{ fill: '#475569', fontSize: 11 }} />
                      <Tooltip {...tooltipStyle} />
                      <Line type="monotone" dataKey="total" stroke="#7c3aed" strokeWidth={2} dot={{ fill: '#7c3aed', r: 4 }} name="Total" />
                      <Line type="monotone" dataKey="withOutcome" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 4 }} name="With Outcome" strokeDasharray="4 2" />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </motion.div>

            {/* ── Category Breakdown ─────────────── */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
              <div className="card" style={{ padding: 24 }}>
                <SectionHeader icon={BarChart2} title="By Category" color="#06b6d4" />
                {categoryData.length === 0 ? <EmptyChart message="No categorized decisions" /> : (
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={categoryData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" nameKey="name" paddingAngle={3}>
                        {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip {...tooltipStyle} />
                      <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: '#94a3b8', fontSize: 12 }}>{v}</span>} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </motion.div>
          </div>

          <div className="grid-2" style={{ gap: 24, marginBottom: 24 }}>
            {/* ── Top Mental Models ──────────────── */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <div className="card" style={{ padding: 24 }}>
                <SectionHeader icon={Brain} title="Top Mental Models Used" color="#10b981" />
                {topModels.length === 0 ? <EmptyChart message="No mental models tagged yet" /> : (
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={topModels} layout="vertical" margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
                      <XAxis type="number" tick={{ fill: '#475569', fontSize: 11 }} />
                      <YAxis type="category" dataKey="model" tick={{ fill: '#94a3b8', fontSize: 11 }} width={140} />
                      <Tooltip {...tooltipStyle} />
                      <Bar dataKey="count" fill="#10b981" radius={[0, 4, 4, 0]} name="Times Used" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </motion.div>

            {/* ── Confidence vs Outcome ──────────── */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
              <div className="card" style={{ padding: 24 }}>
                <SectionHeader icon={Target} title="Confidence vs. Outcome" color="#f59e0b" />
                {confVsOut.length < 2 ? <EmptyChart message="Need at least 2 outcomes logged" /> : (
                  <>
                    <ResponsiveContainer width="100%" height={200}>
                      <ScatterChart margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                        <XAxis type="number" dataKey="confidence" name="Confidence" domain={[1, 10]} tick={{ fill: '#475569', fontSize: 11 }} label={{ value: 'Confidence', position: 'insideBottom', offset: -3, fill: '#475569', fontSize: 11 }} />
                        <YAxis type="number" dataKey="outcome" name="Outcome" domain={[1, 10]} tick={{ fill: '#475569', fontSize: 11 }} />
                        <Tooltip
                          cursor={{ strokeDasharray: '3 3' }}
                          content={({ payload }) => payload?.[0] ? (
                            <div style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 8, padding: '8px 12px', fontSize: 12, color: '#f1f5f9' }}>
                              <div style={{ color: 'var(--text-muted)', marginBottom: 4 }}>{payload[0].payload.title}</div>
                              <div>Confidence: {payload[0].payload.confidence} · Outcome: {payload[0].payload.outcome}</div>
                            </div>
                          ) : null}
                        />
                        <Scatter data={confVsOut} fill="#f59e0b" opacity={0.8} />
                      </ScatterChart>
                    </ResponsiveContainer>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', marginTop: 6 }}>
                      Points near the diagonal = well-calibrated confidence
                    </p>
                  </>
                )}
              </div>
            </motion.div>
          </div>

          {/* ── Outcome distribution ───────────── */}
          {withOutcome.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <div className="card" style={{ padding: 24, marginBottom: 24 }}>
                <SectionHeader icon={Zap} title="Outcome Distribution" color="#f43f5e" />
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart
                    data={Array.from({ length: 10 }, (_, i) => ({
                      rating: i + 1,
                      count: withOutcome.filter((d) => d.outcome.rating === i + 1).length,
                    }))}
                    margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="rating" tick={{ fill: '#475569', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#475569', fontSize: 11 }} allowDecimals={false} />
                    <Tooltip {...tooltipStyle} />
                    <Bar dataKey="count" name="Decisions" radius={[4, 4, 0, 0]}>
                      {Array.from({ length: 10 }, (_, i) => (
                        <Cell key={i} fill={i >= 5 ? '#10b981' : i >= 3 ? '#f59e0b' : '#f43f5e'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          )}

          {/* ── Summary insight ────────────────── */}
          {winRate !== null && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
              <div className="card" style={{ padding: 24, background: 'linear-gradient(135deg, rgba(124,58,237,0.1), rgba(6,182,212,0.07))', borderColor: 'rgba(124,58,237,0.2)' }}>
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
                  <div style={{ fontSize: 40, fontWeight: 800, fontFamily: "'Space Grotesk',sans-serif", color: winRate >= 60 ? '#10b981' : winRate >= 40 ? '#f59e0b' : '#f43f5e' }}>{winRate}%</div>
                  <div>
                    <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 4 }}>
                      {winRate >= 70 ? '🎯 Sharp decision-maker!' : winRate >= 50 ? '📈 Good calibration, room to grow.' : '📚 Every loss is a lesson — keep logging!'}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                      {withOutcome.length} of {decisions.length} decisions have outcomes logged. {pending.length} still pending.
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </>
      )}
    </div>
  );
}
