import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Brain, Zap, BarChart2, Library, ArrowRight, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Particle animation
function useParticles(canvasRef) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const resize = () => {
      canvas.width  = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r:  Math.random() * 2 + 1,
    }));

    const CONN_DIST = 130;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(124,58,237,0.6)';
        ctx.fill();
      });

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < CONN_DIST) {
            const alpha = (1 - dist / CONN_DIST) * 0.4;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(124,58,237,${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, [canvasRef]);
}

const FEATURES = [
  { icon: Brain,    color: '#7c3aed', title: 'Decision Journal',   desc: 'Log decisions with full reasoning, pros/cons, confidence scores, and the mental frameworks you applied.' },
  { icon: Library,  color: '#06b6d4', title: 'Mental Model Library', desc: '20+ curated thinking frameworks — from First Principles to Regret Minimization — with real examples.' },
  { icon: CheckCircle, color: '#10b981', title: 'Outcome Tracking', desc: 'Revisit past decisions, rate what happened, and build a feedback loop that makes you smarter.' },
  { icon: BarChart2,color: '#f59e0b', title: 'Pattern Analytics', desc: 'Discover your win rate, cognitive biases, and confidence calibration with beautiful charts.' },
];

export default function Landing() {
  const canvasRef = useRef(null);
  const { user }  = useAuth();
  const navigate  = useNavigate();
  useParticles(canvasRef);

  if (user) { navigate('/dashboard'); return null; }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', overflowX: 'hidden' }}>
      {/* ── Hero ──────────────────────────────── */}
      <section style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '80px 24px 60px' }}>
        <canvas ref={canvasRef} id="particle-canvas" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />

        {/* Gradient blobs */}
        <div style={{ position: 'absolute', top: '20%', left: '10%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '20%', right: '10%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(6,182,212,0.12) 0%, transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', zIndex: 1, maxWidth: 720 }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <span className="badge badge-violet" style={{ marginBottom: 20, display: 'inline-flex' }}>
              <Zap size={10} /> Decision Intelligence Platform
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            style={{ fontSize: 'clamp(36px, 6vw, 72px)', fontWeight: 800, lineHeight: 1.1, marginBottom: 24 }}
          >
            Think better.{' '}
            <span className="gradient-text">Decide smarter.</span>
            {' '}Grow faster.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            style={{ fontSize: 18, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 40 }}
          >
            Synapse is your personal decision operating system. Log your decisions with full reasoning, apply proven mental models, track outcomes, and build the self-awareness that makes you exceptional.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}
          >
            <Link to="/auth" className="btn btn-primary btn-lg" style={{ gap: 10 }}>
              Start Thinking Clearly <ArrowRight size={18} />
            </Link>
            <Link to="/auth" className="btn btn-secondary btn-lg">
              Sign In
            </Link>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
            style={{ marginTop: 20, fontSize: 13, color: 'var(--text-muted)' }}
          >
            Free to use · No credit card required
          </motion.p>
        </div>
      </section>

      {/* ── Features ──────────────────────────── */}
      <section style={{ padding: '80px 24px', maxWidth: 1100, margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} style={{ textAlign: 'center', marginBottom: 56 }}
        >
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 700 }}>
            Everything your brain needs to{' '}
            <span className="gradient-text-emerald">level up</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: 12, fontSize: 16 }}>
            Built around how great thinkers actually make decisions.
          </p>
        </motion.div>

        <div className="grid-2" style={{ gap: 24 }}>
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              className="card"
              style={{ padding: 32 }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div style={{
                width: 48, height: 48, borderRadius: 12,
                background: `${f.color}20`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: 16,
              }}>
                <f.icon size={22} color={f.color} />
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 10 }}>{f.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.7 }}>{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── CTA ───────────────────────────────── */}
      <section style={{ padding: '80px 24px', textAlign: 'center' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          style={{
            maxWidth: 600, margin: '0 auto', padding: '60px 40px',
            background: 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(6,182,212,0.1))',
            borderRadius: 24, border: '1px solid rgba(124,58,237,0.2)',
          }}
        >
          <h2 style={{ fontSize: 36, fontWeight: 700, marginBottom: 16 }}>Start your decision journal today.</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>Join thinkers who take their decision-making seriously.</p>
          <Link to="/auth" className="btn btn-primary btn-lg">
            Get Started Free <ArrowRight size={18} />
          </Link>
        </motion.div>
      </section>

      <footer style={{ textAlign: 'center', padding: '24px', borderTop: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: 13 }}>
        © 2025 Synapse · Built with React & Firebase
      </footer>
    </div>
  );
}
