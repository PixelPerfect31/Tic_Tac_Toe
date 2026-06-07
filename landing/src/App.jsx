import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';

/* ═══════════════════════════════════════════════════════════════
   CONSTANTS & DATA
   ═══════════════════════════════════════════════════════════════ */

const GAME_URL = '/game/index.html';

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Technology', href: '#technology' },
  { label: 'Preview', href: '#preview' },
];

const STATS = [
  { value: '100%', label: 'Win Prevention', icon: '🛡️' },
  { value: '0', label: 'Possible Losing States', icon: '🚫' },
  { value: '3', label: 'Difficulty Levels', icon: '⚡' },
  { value: '∞', label: 'AI Thinking Depth', icon: '🧠' },
];

const FEATURES = [
  { icon: '🤖', title: 'Unbeatable AI', desc: 'On Hard mode, the AI explores every possible game state and always picks the mathematically optimal move.' },
  { icon: '🌳', title: 'Minimax Algorithm', desc: 'A recursive search algorithm that builds the entire game tree, scoring each terminal state to find the best path.' },
  { icon: '✂️', title: 'Alpha-Beta Pruning', desc: 'Smart optimization that eliminates irrelevant branches, reducing computation by up to 600x without losing accuracy.' },
  { icon: '📜', title: 'Move History Tracking', desc: 'Every move is logged in real-time with position labels and player indicators for full game replay analysis.' },
  { icon: '🏆', title: 'Real-Time Scoreboard', desc: 'Persistent score tracking across sessions using localStorage. Your wins, losses, and draws are always saved.' },
  { icon: '🎚️', title: 'Multiple Difficulty Levels', desc: 'Easy (random moves), Medium (mixed strategy with blocking), and Hard (full Minimax) — choose your challenge.' },
  { icon: '🌙', title: 'Dark Mode', desc: 'Beautiful dark and light theme toggle with smooth transitions and preference persistence across sessions.' },
  { icon: '📱', title: 'Mobile Responsive', desc: 'Fully responsive layout that adapts perfectly to any screen size — from mobile phones to ultra-wide monitors.' },
];

const STEPS = [
  { num: '01', title: 'Player Makes Move', desc: 'You click a cell on the 3×3 board to place your X mark. The game validates your move and updates the board state.', icon: '👆' },
  { num: '02', title: 'Board Evaluation', desc: 'The AI scans the current board for wins, blocks, and threats. Every cell is analyzed for strategic potential.', icon: '📊' },
  { num: '03', title: 'Minimax Search Tree', desc: 'The AI recursively explores ALL possible future game states, scoring each outcome. Alpha-Beta Pruning cuts unnecessary branches.', icon: '🌳' },
  { num: '04', title: 'Optimal Move Selection', desc: 'The highest-scoring move is selected and played. The AI guarantees the best possible outcome from any position.', icon: '🎯' },
];

const ALGORITHM_STEPS = [
  { label: 'Player Move', icon: '👆', color: 'from-neon-red to-orange-500' },
  { label: 'Generate All Possible States', icon: '🔄', color: 'from-yellow-500 to-amber-500' },
  { label: 'Evaluate Outcomes (Score)', icon: '📊', color: 'from-primary to-secondary' },
  { label: 'Choose Best Move (Max/Min)', icon: '🏆', color: 'from-accent to-cyan-400' },
  { label: 'AI Response', icon: '🤖', color: 'from-green-500 to-emerald-500' },
];

const TECH_STACK = [
  { name: 'HTML5', icon: '🌐', desc: 'Semantic structure & accessibility', color: '#E34F26' },
  { name: 'CSS3', icon: '🎨', desc: 'Glassmorphism & animations', color: '#1572B6' },
  { name: 'JavaScript', icon: '⚡', desc: 'Game engine & AI logic', color: '#F7DF1E' },
  { name: 'Minimax', icon: '🧠', desc: 'Recursive search algorithm', color: '#7C5CFF' },
  { name: 'Alpha-Beta', icon: '✂️', desc: 'Branch pruning optimization', color: '#A855F7' },
  { name: 'LocalStorage', icon: '💾', desc: 'Persistent data storage', color: '#22D3EE' },
];

const BADGES = [
  'AI Powered', 'Game Theory', 'Search Algorithms', 'Minimax',
  'Alpha-Beta Optimization', 'Interactive UI', 'Responsive Design', 'Modern Frontend',
];

/* ═══════════════════════════════════════════════════════════════
   CUSTOM HOOKS
   ═══════════════════════════════════════════════════════════════ */

/** Animated counter that counts up when triggered */
function useCountUp(target, duration = 2000, shouldStart = false) {
  const [count, setCount] = useState(0);
  const isNumber = !isNaN(parseInt(target));

  useEffect(() => {
    if (!shouldStart || !isNumber) return;
    const numTarget = parseInt(target);
    if (numTarget === 0) { setCount(0); return; }

    let startTime;
    let raf;
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      setCount(Math.floor(progress * numTarget));
      if (progress < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, shouldStart, isNumber]);

  return isNumber ? count : target;
}

/* ═══════════════════════════════════════════════════════════════
   EFFECT COMPONENTS
   ═══════════════════════════════════════════════════════════════ */

/** Canvas-based particle background with connecting lines */
function ParticleCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationId;
    let width, height;

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    const particles = Array.from({ length: 70 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 2 + 0.5,
      speedX: (Math.random() - 0.5) * 0.4,
      speedY: (Math.random() - 0.5) * 0.4,
      opacity: Math.random() * 0.4 + 0.1,
    }));

    function animate() {
      ctx.clearRect(0, 0, width, height);

      particles.forEach(p => {
        p.x += p.speedX;
        p.y += p.speedY;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(124, 92, 252, ${p.opacity})`;
        ctx.fill();
      });

      // Draw connection lines between nearby particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 140) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(124, 92, 252, ${0.08 * (1 - dist / 140)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      animationId = requestAnimationFrame(animate);
    }

    resize();
    animate();
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none" />;
}

/** Floating X and O symbols drifting across the screen */
function FloatingSymbols() {
  const symbols = useMemo(() =>
    Array.from({ length: 18 }, (_, i) => ({
      id: i,
      char: i % 2 === 0 ? 'X' : 'O',
      left: Math.random() * 100,
      size: Math.random() * 20 + 14,
      duration: Math.random() * 25 + 20,
      delay: Math.random() * -30,
      opacity: Math.random() * 0.06 + 0.02,
    })),
  []);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
      {symbols.map(s => (
        <span
          key={s.id}
          className="floating-symbol text-primary"
          style={{
            left: `${s.left}%`,
            bottom: '-5%',
            fontSize: `${s.size}px`,
            opacity: s.opacity,
            animationDuration: `${s.duration}s`,
            animationDelay: `${s.delay}s`,
          }}
        >
          {s.char}
        </span>
      ))}
    </div>
  );
}

/** Subtle radial glow that follows the mouse cursor */
function MouseGlow() {
  const [pos, setPos] = useState({ x: -500, y: -500 });

  useEffect(() => {
    const handler = (e) => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', handler);
    return () => window.removeEventListener('mousemove', handler);
  }, []);

  return (
    <div
      className="fixed w-[600px] h-[600px] rounded-full pointer-events-none z-[1]"
      style={{
        background: 'radial-gradient(circle, rgba(124,92,252,0.06) 0%, transparent 70%)',
        left: pos.x - 300,
        top: pos.y - 300,
        transition: 'left 0.15s ease-out, top 0.15s ease-out',
      }}
    />
  );
}

/* ═══════════════════════════════════════════════════════════════
   SECTION COMPONENTS
   ═══════════════════════════════════════════════════════════════ */

/** ── 1. NAVIGATION BAR ── */
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'glass-strong shadow-lg shadow-black/20'
            : 'bg-transparent'
        }`}
      >
        <div className="section-container flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <a href="#" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-base shadow-glow-primary transition-transform duration-300 group-hover:scale-110">
              🎮
            </div>
            <span className="font-extrabold text-lg tracking-tight hidden sm:block">
              Tic-Tac-Toe <span className="text-gradient">AI</span>
            </span>
          </a>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map(link => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-gray-400 hover:text-white transition-colors duration-200"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Desktop actions */}
          <div className="hidden md:flex items-center gap-3">
            <a
              href={GAME_URL}
              className="btn-glow px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-primary to-secondary rounded-xl shadow-glow-primary hover:shadow-glow-lg transition-all duration-300 hover:-translate-y-0.5"
            >
              Start Game
            </a>
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden flex flex-col gap-1.5 p-2"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            <span className={`block w-6 h-0.5 bg-white transition-all duration-300 ${mobileOpen ? 'rotate-45 translate-y-2' : ''}`} />
            <span className={`block w-6 h-0.5 bg-white transition-all duration-300 ${mobileOpen ? 'opacity-0' : ''}`} />
            <span className={`block w-6 h-0.5 bg-white transition-all duration-300 ${mobileOpen ? '-rotate-45 -translate-y-2' : ''}`} />
          </button>
        </div>
      </nav>

      {/* Mobile menu overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-nav-overlay flex flex-col items-center justify-center gap-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {NAV_LINKS.map((link, i) => (
              <motion.a
                key={link.href}
                href={link.href}
                className="text-2xl font-bold text-white hover:text-primary transition-colors"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </motion.a>
            ))}
            <a
              href={GAME_URL}
              className="mt-4 px-8 py-3 text-lg font-bold text-white bg-gradient-to-r from-primary to-secondary rounded-xl shadow-glow-primary"
              onClick={() => setMobileOpen(false)}
            >
              🎮 Start Game
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** ── 2. HERO SECTION ── */
function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center pt-20 pb-16 overflow-hidden">
      <div className="section-container flex flex-col lg:flex-row items-center gap-12 lg:gap-20 relative z-10">
        {/* Text content */}
        <div className="flex-1 text-center lg:text-left">
          {/* Badges */}
          <motion.div
            className="flex flex-wrap gap-3 justify-center lg:justify-start mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <span className="px-3 py-1 text-xs font-semibold rounded-full bg-primary/10 text-primary border border-primary/20">
              ✨ AI Powered
            </span>
            <span className="px-3 py-1 text-xs font-semibold rounded-full bg-accent/10 text-accent border border-accent/20">
              🧠 Minimax + Alpha-Beta
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight leading-[1.1] mb-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7 }}
          >
            Challenge an{' '}
            <span className="text-gradient">Unbeatable AI</span>
          </motion.h1>

          {/* Subheading */}
          <motion.p
            className="text-lg sm:text-xl text-gray-400 max-w-xl mx-auto lg:mx-0 mb-8 leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            Experience Tic-Tac-Toe powered by Minimax and Alpha-Beta Pruning.
            Every move is calculated. Every decision is optimal.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            className="flex flex-wrap gap-4 justify-center lg:justify-start"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65 }}
          >
            <a
              href={GAME_URL}
              className="btn-glow group px-8 py-3.5 text-base font-bold text-white bg-gradient-to-r from-primary to-secondary rounded-xl shadow-glow-primary hover:shadow-glow-lg transition-all duration-300 hover:-translate-y-1 flex items-center gap-2"
            >
              🎮 Start Game
              <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
            </a>
            <a
              href="#how-it-works"
              className="px-8 py-3.5 text-base font-bold text-gray-300 border border-white/10 rounded-xl hover:border-white/20 hover:bg-white/5 transition-all duration-300 hover:-translate-y-1"
            >
              Learn More
            </a>
          </motion.div>
        </div>

        {/* 3D Floating Board */}
        <motion.div
          className="flex-shrink-0 perspective-1000"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <HeroBoard />
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-gray-500 z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
      >
        <span className="text-xs font-medium tracking-wider uppercase">Scroll</span>
        <motion.div
          className="w-5 h-8 border-2 border-gray-600 rounded-full flex justify-center pt-1.5"
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <div className="w-1 h-2 bg-primary rounded-full" />
        </motion.div>
      </motion.div>
    </section>
  );
}

/** Futuristic floating 3D Tic-Tac-Toe board for the hero */
function HeroBoard() {
  const boardMarks = ['X', 'O', '', '', 'X', '', 'O', '', 'X'];
  return (
    <div className="relative">
      <motion.div
        className="grid grid-cols-3 gap-2 p-5 rounded-2xl glass border border-white/10"
        animate={{
          rotateX: [0, 4, 0, -4, 0],
          rotateY: [0, -6, 0, 6, 0],
          y: [0, -10, 0, -10, 0],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {boardMarks.map((mark, i) => (
          <div
            key={i}
            className="w-[72px] h-[72px] sm:w-[88px] sm:h-[88px] rounded-xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-center font-mono text-2xl sm:text-3xl font-extrabold transition-all duration-300"
          >
            {mark === 'X' && <span className="text-neon-red drop-shadow-[0_0_12px_rgba(255,107,107,0.5)]">{mark}</span>}
            {mark === 'O' && <span className="text-neon-cyan drop-shadow-[0_0_12px_rgba(78,205,196,0.5)]">{mark}</span>}
          </div>
        ))}
      </motion.div>
      {/* Background glow */}
      <div className="absolute inset-0 -z-10 scale-150 blur-3xl bg-gradient-to-br from-primary/20 via-secondary/10 to-accent/10 rounded-full" />
    </div>
  );
}

/** ── 3. STATS SECTION ── */
function Stats() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <section ref={ref} className="relative py-16 sm:py-20 z-10">
      <div className="section-container">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {STATS.map((stat, i) => (
            <StatCard key={i} stat={stat} index={i} isInView={isInView} />
          ))}
        </div>
      </div>
    </section>
  );
}

function StatCard({ stat, index, isInView }) {
  const count = useCountUp(stat.value, 1500, isInView);

  return (
    <motion.div
      className="glass rounded-2xl p-6 sm:p-8 text-center hover:border-primary/30 transition-all duration-300 group"
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.12, duration: 0.6 }}
      whileHover={{ y: -4 }}
    >
      <div className="text-3xl mb-3">{stat.icon}</div>
      <div className="text-3xl sm:text-4xl font-black font-mono text-gradient mb-2">
        {count}{stat.value === '100%' ? '%' : ''}
      </div>
      <div className="text-xs sm:text-sm text-gray-400 font-medium">{stat.label}</div>
    </motion.div>
  );
}

/** ── 4. FEATURES SECTION ── */
function Features() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.1 });

  return (
    <section id="features" ref={ref} className="relative py-20 sm:py-28 z-10">
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <h2 className="section-title">
            Packed with <span className="text-gradient">Powerful Features</span>
          </h2>
          <p className="section-subtitle">
            Every detail has been crafted for a premium gaming experience.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {FEATURES.map((feat, i) => (
            <FeatureCard key={i} feature={feat} index={i} isInView={isInView} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FeatureCard({ feature, index, isInView }) {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: y * -8, y: x * 8 });
  }, []);

  const handleMouseLeave = useCallback(() => setTilt({ x: 0, y: 0 }), []);

  return (
    <motion.div
      ref={cardRef}
      className="group"
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.08, duration: 0.5 }}
    >
      <div
        className="gradient-border-wrapper hover:shadow-glow-primary transition-shadow duration-500"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transition: 'transform 0.2s ease-out',
        }}
      >
        <div className="p-6 bg-deep-800 h-full">
          <div className="text-3xl mb-4 group-hover:scale-110 transition-transform duration-300">
            {feature.icon}
          </div>
          <h3 className="text-base font-bold mb-2 text-white">{feature.title}</h3>
          <p className="text-sm text-gray-400 leading-relaxed">{feature.desc}</p>
        </div>
      </div>
    </motion.div>
  );
}

/** ── 5. HOW IT WORKS SECTION ── */
function HowItWorks() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.15 });

  return (
    <section id="how-it-works" ref={ref} className="relative py-20 sm:py-28 z-10">
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <h2 className="section-title">
            How It <span className="text-gradient">Works</span>
          </h2>
          <p className="section-subtitle">
            From your click to the AI's response in milliseconds.
          </p>
        </motion.div>

        {/* Desktop: Timeline layout */}
        <div className="hidden md:block relative max-w-4xl mx-auto">
          {/* Animated center line */}
          <motion.div
            className="absolute left-1/2 top-0 bottom-0 w-0.5 -translate-x-1/2 bg-gradient-to-b from-primary via-accent to-primary/20"
            initial={{ scaleY: 0 }}
            animate={isInView ? { scaleY: 1 } : {}}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            style={{ transformOrigin: 'top' }}
          />

          <div className="space-y-16">
            {STEPS.map((step, i) => (
              <motion.div
                key={i}
                className={`flex items-center gap-8 ${i % 2 === 0 ? 'flex-row' : 'flex-row-reverse'}`}
                initial={{ opacity: 0, x: i % 2 === 0 ? -60 : 60 }}
                animate={isInView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: 0.3 + i * 0.2, duration: 0.6 }}
              >
                {/* Content card */}
                <div className="flex-1 glass rounded-2xl p-6 hover:border-primary/30 transition-all duration-300 group hover:-translate-y-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">{step.icon}</span>
                    <span className="font-mono text-xs font-bold text-primary">{step.num}</span>
                  </div>
                  <h3 className="text-lg font-bold mb-2">{step.title}</h3>
                  <p className="text-sm text-gray-400 leading-relaxed">{step.desc}</p>
                </div>

                {/* Center dot */}
                <div className="relative z-10 w-4 h-4 rounded-full bg-gradient-to-br from-primary to-accent shadow-glow-primary flex-shrink-0" />

                {/* Spacer */}
                <div className="flex-1" />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Mobile: Stacked cards */}
        <div className="md:hidden space-y-4">
          {STEPS.map((step, i) => (
            <motion.div
              key={i}
              className="glass rounded-2xl p-5"
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.2 + i * 0.15 }}
            >
              <div className="flex items-center gap-3 mb-2">
                <span className="text-xl">{step.icon}</span>
                <span className="font-mono text-xs font-bold text-primary">{step.num}</span>
                <h3 className="text-base font-bold">{step.title}</h3>
              </div>
              <p className="text-sm text-gray-400">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** ── 6. AI ALGORITHM SECTION ── */
function Algorithm() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  return (
    <section className="relative py-20 sm:py-28 z-10">
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <h2 className="section-title">
            Powered by <span className="text-gradient">Game Theory</span>
          </h2>
          <p className="section-subtitle">
            A visual look at how the AI processes every decision.
          </p>
        </motion.div>

        <div ref={ref} className="max-w-md mx-auto">
          {ALGORITHM_STEPS.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={isInView ? { opacity: 1, scale: 1 } : {}}
              transition={{ delay: 0.2 + i * 0.15, duration: 0.5 }}
            >
              {/* Step box */}
              <div className="glass rounded-xl p-4 flex items-center gap-4 hover:border-primary/30 transition-all duration-300 group hover:-translate-y-0.5">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${step.color} flex items-center justify-center text-xl flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  {step.icon}
                </div>
                <span className="font-semibold text-sm sm:text-base">{step.label}</span>
              </div>

              {/* Arrow connector (not after last item) */}
              {i < ALGORITHM_STEPS.length - 1 && (
                <div className="flex justify-center py-2">
                  <motion.div
                    className="flex flex-col items-center"
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                  >
                    <div className="w-0.5 h-5 bg-gradient-to-b from-primary to-primary/20" />
                    <svg className="w-4 h-4 text-primary -mt-0.5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 16l-6-6h12l-6 6z" />
                    </svg>
                  </motion.div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** ── 7. GAME PREVIEW SECTION ── */
function GamePreview() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  return (
    <section id="preview" ref={ref} className="relative py-20 sm:py-28 z-10">
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <h2 className="section-title">
            Ready to <span className="text-gradient">Challenge the AI?</span>
          </h2>
          <p className="section-subtitle">
            A preview of the battle that awaits you.
          </p>
        </motion.div>

        <motion.div
          className="relative max-w-4xl mx-auto"
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.3, duration: 0.7 }}
        >
          {/* Spotlight glow */}
          <div className="device-spotlight" />

          {/* Device mockup */}
          <div className="device-frame">
            <iframe
              src={GAME_URL}
              title="Tic-Tac-Toe AI Game Preview"
              className="w-full h-[500px] sm:h-[600px] bg-deep-900 border-none"
              loading="lazy"
            />
          </div>

          {/* CTA overlay */}
          <div className="mt-8 text-center">
            <a
              href={GAME_URL}
              className="btn-glow inline-flex items-center gap-2 px-8 py-3.5 text-base font-bold text-white bg-gradient-to-r from-primary to-secondary rounded-xl shadow-glow-primary hover:shadow-glow-lg transition-all duration-300 hover:-translate-y-1"
            >
              🎮 Play Now
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/** ── 8. TECHNOLOGY STACK SECTION ── */
function TechStack() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  return (
    <section id="technology" ref={ref} className="relative py-20 sm:py-28 z-10">
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <h2 className="section-title">
            Technology <span className="text-gradient">Stack</span>
          </h2>
          <p className="section-subtitle">
            Built with modern tools and proven algorithms.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5 max-w-3xl mx-auto">
          {TECH_STACK.map((tech, i) => (
            <motion.div
              key={i}
              className="glass rounded-2xl p-5 sm:p-6 text-center hover:border-primary/30 transition-all duration-300 group"
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.1 + i * 0.08 }}
              whileHover={{ y: -6, scale: 1.02 }}
            >
              <div className="text-3xl sm:text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">
                {tech.icon}
              </div>
              <h3 className="text-sm sm:text-base font-bold mb-1">{tech.name}</h3>
              <p className="text-xs text-gray-500">{tech.desc}</p>
              <div
                className="mt-3 h-0.5 w-8 mx-auto rounded-full opacity-50 group-hover:w-12 group-hover:opacity-100 transition-all duration-300"
                style={{ background: tech.color }}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** ── 9. HACKATHON HIGHLIGHTS SECTION ── */
function Highlights() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <section ref={ref} className="relative py-20 sm:py-24 z-10">
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <h2 className="section-title">
            Hackathon <span className="text-gradient">Highlights</span>
          </h2>
          <p className="section-subtitle">
            Key achievements and capabilities of this project.
          </p>
        </motion.div>

        <div className="flex flex-wrap justify-center gap-3 sm:gap-4 max-w-3xl mx-auto">
          {BADGES.map((badge, i) => (
            <motion.span
              key={i}
              className="px-5 py-2.5 rounded-full text-sm font-semibold glass border-primary/20 hover:border-primary/40 hover:bg-primary/10 transition-all duration-300 cursor-default badge-shimmer"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={isInView ? { opacity: 1, scale: 1 } : {}}
              transition={{ delay: 0.1 + i * 0.06, type: 'spring', stiffness: 200, damping: 15 }}
              whileHover={{ scale: 1.08, y: -3 }}
            >
              {badge}
            </motion.span>
          ))}
        </div>
      </div>
    </section>
  );
}

/** ── 10. CTA SECTION ── */
function CallToAction() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <section ref={ref} className="relative py-24 sm:py-32 z-10">
      <div className="section-container">
        <motion.div
          className="relative glass rounded-3xl p-10 sm:p-16 text-center overflow-hidden"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
        >
          {/* Background glow inside card */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/5 pointer-events-none" />
          <div className="absolute top-0 right-0 w-72 h-72 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-60 h-60 bg-accent/10 rounded-full blur-[80px] pointer-events-none" />

          <div className="relative z-10">
            <motion.h2
              className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-4"
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.2 }}
            >
              Think You Can <span className="text-gradient">Beat the AI?</span>
            </motion.h2>

            <motion.p
              className="text-base sm:text-lg text-gray-400 max-w-xl mx-auto mb-8"
              initial={{ opacity: 0, y: 15 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.35 }}
            >
              The AI never misses the optimal move. Put your strategy to the test.
            </motion.p>

            <motion.a
              href={GAME_URL}
              className="btn-glow inline-flex items-center gap-3 px-10 py-4 text-lg font-bold text-white bg-gradient-to-r from-primary to-secondary rounded-2xl shadow-glow-lg hover:shadow-[0_0_60px_rgba(124,92,252,0.5)] transition-all duration-300 hover:-translate-y-1 animate-glow-pulse"
              initial={{ opacity: 0, y: 15 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.5 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
            >
              🎮 Start Playing
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
            </motion.a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/** ── 11. FOOTER ── */
function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/5 py-10">
      <div className="section-container">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          {/* Logo + tagline */}
          <div className="text-center sm:text-left">
            <div className="flex items-center gap-2 justify-center sm:justify-start mb-1">
              <span className="text-lg">🎮</span>
              <span className="font-extrabold text-base">
                Tic-Tac-Toe <span className="text-gradient">AI</span>
              </span>
            </div>
            <p className="text-xs text-gray-500">
              Built with Game Theory + Minimax Algorithm
            </p>
          </div>

          {/* Links */}
          <div className="flex items-center gap-6">
            <a href="#features" className="text-sm text-gray-400 hover:text-white transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="text-sm text-gray-400 hover:text-white transition-colors">
              How It Works
            </a>
            <a href={GAME_URL} className="text-sm text-primary hover:text-primary-light transition-colors font-semibold">
              Play Game
            </a>
          </div>

          {/* Copyright */}
          <p className="text-xs text-gray-600">
            © 2026 Tic-Tac-Toe AI
          </p>
        </div>
      </div>
    </footer>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MAIN APP COMPONENT
   ═══════════════════════════════════════════════════════════════ */

export default function App() {
  return (
    <div className="relative min-h-screen bg-deep-950 text-white overflow-x-hidden">
      {/* Background effects */}
      <div className="gradient-mesh" />
      <ParticleCanvas />
      <FloatingSymbols />
      <MouseGlow />

      {/* Page content */}
      <Navbar />
      <main>
        <Hero />
        <Stats />
        <Features />
        <HowItWorks />
        <Algorithm />
        <GamePreview />
        <TechStack />
        <Highlights />
        <CallToAction />
      </main>
      <Footer />
    </div>
  );
}
