import { Link } from 'react-router-dom';
import { Activity, Brain, ShieldCheck, ArrowRight, Zap, BarChart3 } from 'lucide-react';

const Feature = ({ icon: Icon, color, glow, title, desc }) => (
  <div className="card-hover p-6 rounded-3xl flex flex-col gap-4 relative overflow-hidden">
    <div className="absolute top-0 right-0 w-32 h-32 rounded-full -translate-y-12 translate-x-12" style={{background: glow, filter:'blur(40px)'}} />
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${color}`}>
      <Icon size={26} />
    </div>
    <div>
      <h3 className="text-lg font-bold text-white mb-1">{title}</h3>
      <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
    </div>
  </div>
);

const Stat = ({ num, label }) => (
  <div className="flex flex-col items-center gap-1 px-6">
    <span className="text-3xl md:text-4xl font-black text-gradient-brand font-display">{num}</span>
    <span className="text-xs text-slate-500 font-semibold tracking-wide uppercase">{label}</span>
  </div>
);

const LandingPage = () => (
  <div className="min-h-screen flex flex-col font-sans relative overflow-x-hidden" style={{background:'var(--color-surface-0)'}}>

    {/* Background orbs */}
    <div className="orb w-[600px] h-[600px] bg-indigo-600/20 -top-60 -left-40 pointer-events-none" />
    <div className="orb w-[400px] h-[400px] bg-cyan-600/15 top-1/2 -right-32 pointer-events-none" style={{animationDelay:'-4s'}} />
    <div className="orb w-[300px] h-[300px] bg-violet-600/10 bottom-40 left-1/4 pointer-events-none" style={{animationDelay:'-2s'}} />

    {/* ── NAV ── */}
    <nav className="relative z-50 flex items-center justify-between px-6 md:px-12 py-4 sticky top-0 backdrop-blur-xl border-b"
      style={{borderColor:'var(--color-surface-border)', background:'rgba(10,14,26,.8)'}}>
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-gradient-brand flex items-center justify-center shadow-lg shadow-indigo-500/40">
          <Zap size={16} className="text-white" fill="currentColor" />
        </div>
        <span className="text-xl font-black text-gradient-brand font-display tracking-tight">FitOrb</span>
      </div>
      <div className="flex items-center gap-3">
        <Link to="/login"  className="px-5 py-2 text-sm font-bold text-slate-300 hover:text-white rounded-xl hover:bg-white/5 transition-all">
          Login
        </Link>
        <Link to="/signup" className="btn-primary px-5 py-2 text-sm rounded-xl">
          Get Started
        </Link>
      </div>
    </nav>

    {/* ── HERO ── */}
    <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-24 relative z-10">
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border mb-8 animate-fade-in"
        style={{background:'rgba(99,102,241,.1)', borderColor:'rgba(99,102,241,.25)'}}>
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500" />
        </span>
        <span className="text-indigo-300 text-xs font-bold tracking-wider uppercase">AI-Powered Health Platform</span>
      </div>

      <h1 className="text-5xl md:text-7xl lg:text-8xl font-black leading-[1.05] mb-6 animate-slide-up font-display" style={{animationDelay:'.1s'}}>
        Transform Your<br />
        <span className="text-gradient-brand">Body & Mind</span>
      </h1>

      <p className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl leading-relaxed animate-slide-up" style={{animationDelay:'.2s'}}>
        The ultimate smart platform combining personalised fitness plans, mental wellness games, and daily discipline tracking — all in one place.
      </p>

      <div className="flex flex-col sm:flex-row gap-4 animate-slide-up" style={{animationDelay:'.3s'}}>
        <Link to="/signup" className="btn-primary px-8 py-4 text-base rounded-2xl group">
          Start Free Today <ArrowRight className="group-hover:translate-x-1 transition-transform" size={18} />
        </Link>
        <Link to="/login" className="btn-ghost px-8 py-4 text-base rounded-2xl">
          Sign In
        </Link>
      </div>

      {/* Stats row */}
      <div className="flex flex-wrap justify-center divide-x mt-20 mb-4 animate-fade-in" style={{divideColor:'var(--color-surface-border)', animationDelay:'.5s'}}>
        <Stat num="50K+" label="Active Users" />
        <Stat num="4.9★"  label="Avg Rating"  />
        <Stat num="98%"   label="Goal Completion" />
        <Stat num="24/7"  label="AI Guidance" />
      </div>

      {/* Features grid */}
      <section className="mt-24 grid md:grid-cols-3 gap-6 max-w-5xl w-full text-left animate-slide-up" style={{animationDelay:'.3s'}}>
        <Feature
          icon={Activity} color="bg-indigo-500/20 text-indigo-400"
          glow="rgba(99,102,241,0.2)"
          title="Smart Tracking"
          desc="Dynamic workouts & diet plans customised to your BMI, goals, and daily energy levels."
        />
        <Feature
          icon={Brain} color="bg-cyan-500/20 text-cyan-400"
          glow="rgba(6,182,212,0.2)"
          title="Mental Wellness"
          desc="4 interactive brain games, guided breathing, and mood tracking to keep you sharp and calm."
        />
        <Feature
          icon={BarChart3} color="bg-violet-500/20 text-violet-400"
          glow="rgba(139,92,246,0.2)"
          title="Deep Analytics"
          desc="Visual charts across diet, physical activity, mental health, and consistency — all in one dashboard."
        />
      </section>
    </main>

    {/* ── FOOTER ── */}
    <footer className="relative z-10 py-8 text-center border-t" style={{borderColor:'var(--color-surface-border)'}}>
      <div className="flex items-center justify-center gap-2 mb-2">
        <div className="w-5 h-5 rounded-lg bg-gradient-brand flex items-center justify-center">
          <Zap size={11} className="text-white" fill="currentColor" />
        </div>
        <span className="font-black text-gradient-brand text-sm font-display">FitOrb</span>
      </div>
      <p className="text-xs text-slate-600">&copy; {new Date().getFullYear()} FitOrb. All rights reserved.</p>
    </footer>
  </div>
);

export default LandingPage;
