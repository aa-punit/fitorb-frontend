import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, ArrowRight, Loader2, Zap } from 'lucide-react';

/* ─── Floating Label Input ─── */
const FloatingInput = ({ id, label, type = 'text', value, onChange, autoComplete, rightSlot }) => {
  const [focused, setFocused] = useState(false);
  const raised = focused || value.length > 0;

  return (
    <div className="relative">
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width: '100%',
          height: '56px',
          background: 'rgba(255,255,255,0.04)',
          border: `1.5px solid ${focused ? 'rgba(99,102,241,0.8)' : 'rgba(255,255,255,0.1)'}`,
          borderRadius: '14px',
          padding: '18px 48px 6px 16px',
          fontSize: '15px',
          color: '#f1f5f9',
          outline: 'none',
          transition: 'border-color .2s, box-shadow .2s',
          boxShadow: focused ? '0 0 0 3px rgba(99,102,241,0.18)' : 'none',
        }}
      />
      <label
        htmlFor={id}
        style={{
          position: 'absolute',
          left: '16px',
          top: raised ? '8px' : '50%',
          transform: raised ? 'translateY(0)' : 'translateY(-50%)',
          fontSize: raised ? '11px' : '15px',
          fontWeight: raised ? '700' : '400',
          color: raised ? (focused ? '#818cf8' : '#64748b') : '#64748b',
          transition: 'all .2s cubic-bezier(.4,0,.2,1)',
          pointerEvents: 'none',
          letterSpacing: raised ? '.04em' : '0',
          textTransform: raised ? 'uppercase' : 'none',
        }}
      >
        {label}
      </label>
      {rightSlot && (
        <div style={{ position:'absolute', right:'14px', top:'50%', transform:'translateY(-50%)' }}>
          {rightSlot}
        </div>
      )}
    </div>
  );
};

/* ─── Subtle Background ─── */
const SubtleBg = () => (
  <div style={{ position:'absolute', inset:0, overflow:'hidden', zIndex:0, pointerEvents:'none' }}>
    {/* Dot grid */}
    <div style={{
      position:'absolute', inset:0,
      backgroundImage:'radial-gradient(rgba(255,255,255,0.055) 1px, transparent 1px)',
      backgroundSize:'30px 30px',
    }}/>
    {/* Top-left corner glow */}
    <div style={{
      position:'absolute', width:'520px', height:'520px',
      background:'radial-gradient(circle at center, rgba(99,102,241,0.10) 0%, transparent 70%)',
      top:'-160px', left:'-160px',
    }}/>
    {/* Bottom-right corner glow */}
    <div style={{
      position:'absolute', width:'480px', height:'480px',
      background:'radial-gradient(circle at center, rgba(6,182,212,0.08) 0%, transparent 70%)',
      bottom:'-140px', right:'-140px',
    }}/>
    {/* Vignette — darkens edges so the card pops */}
    <div style={{
      position:'absolute', inset:0,
      background:'radial-gradient(ellipse at center, transparent 40%, rgba(7,10,20,0.55) 100%)',
    }}/>
  </div>
);

/* ─── Trust bar ─── */
const TrustBar = () => (
  <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'24px', flexWrap:'wrap' }}>
    {[['50K+','Active Users'],['4.9★','Rating'],['98%','Goal Rate']].map(([num,label])=>(
      <div key={label} style={{ textAlign:'center' }}>
        <div style={{ fontSize:'20px', fontWeight:900, background:'linear-gradient(135deg,#818cf8,#22d3ee)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>{num}</div>
        <div style={{ fontSize:'11px', color:'#475569', fontWeight:600, letterSpacing:'.05em', textTransform:'uppercase', marginTop:'2px' }}>{label}</div>
      </div>
    ))}
  </div>
);

/* ═══════════════════════════════════════════════ */
const LoginPage = () => {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (!email || !password) { setError('Please fill in all fields.'); return; }
    setLoading(true); setError('');
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally { setLoading(false); }
  }, [email, password, login, navigate]);

  return (
    <div style={{ minHeight:'100vh', display:'flex', fontFamily:'"Inter",sans-serif', background:'#070a14', position:'relative', overflow:'hidden' }}>
      <SubtleBg />

      {/* ── LEFT BRAND PANEL ── */}
      <div
        className="hidden lg:flex flex-col"
        style={{
          flexDirection:'column',
          justifyContent:'space-between',
          width:'45%',
          padding:'48px',
          position:'relative',
          zIndex:1,
        }}
      >
        {/* Logo */}
        <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
          <div style={{ width:'36px', height:'36px', borderRadius:'10px', background:'linear-gradient(135deg,#4f46e5,#06b6d4)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 0 20px rgba(99,102,241,.5)' }}>
            <Zap size={18} color="#fff" fill="#fff" />
          </div>
          <span style={{ fontSize:'20px', fontWeight:900, letterSpacing:'-.5px', background:'linear-gradient(135deg,#818cf8,#22d3ee)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', fontFamily:'"Space Grotesk",sans-serif' }}>FitOrb</span>
        </div>

        {/* Hero text */}
        <div>
          <div style={{ display:'inline-flex', alignItems:'center', gap:'8px', padding:'6px 14px', borderRadius:'999px', background:'rgba(99,102,241,.12)', border:'1px solid rgba(99,102,241,.25)', marginBottom:'28px' }}>
            <span style={{ width:'7px', height:'7px', borderRadius:'50%', background:'#6366f1', display:'block', boxShadow:'0 0 8px #6366f1', animation:'ping2 1.5s ease-in-out infinite' }} />
            <span style={{ fontSize:'12px', fontWeight:700, color:'#818cf8', letterSpacing:'.06em', textTransform:'uppercase' }}>Your health, reimagined</span>
          </div>
          <h1 style={{ fontSize:'clamp(32px,3.5vw,52px)', fontWeight:900, lineHeight:1.05, color:'#fff', fontFamily:'"Space Grotesk",sans-serif', marginBottom:'16px' }}>
            Track. Improve.<br />
            <span style={{ background:'linear-gradient(135deg,#818cf8 0%,#22d3ee 100%)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
              Thrive.
            </span>
          </h1>
          <p style={{ fontSize:'16px', color:'#64748b', lineHeight:1.7, maxWidth:'360px', marginBottom:'36px' }}>
            Personalised fitness plans, mental wellness games, and smart nutrition tracking — all in one place.
          </p>

          {/* Feature pills */}
          <div style={{ display:'flex', flexWrap:'wrap', gap:'10px', marginBottom:'40px' }}>
            {[['🏋️','Workouts'],['🥗','Nutrition'],['🧠','Wellness'],['📊','Analytics']].map(([icon,name])=>(
              <div key={name} style={{ display:'flex', alignItems:'center', gap:'8px', padding:'8px 16px', borderRadius:'99px', background:'rgba(255,255,255,.04)', border:'1px solid rgba(255,255,255,.08)', fontSize:'13px', fontWeight:600, color:'#94a3b8' }}>
                {icon} {name}
              </div>
            ))}
          </div>

          <TrustBar />
        </div>

        <div style={{ fontSize:'12px', color:'#1e293b', fontWeight:500 }}>© {new Date().getFullYear()} FitOrb Inc.</div>
        <style>{`@keyframes ping2{0%,100%{opacity:.7;transform:scale(1)}50%{opacity:1;transform:scale(1.4)}}`}</style>
      </div>

      {/* ── RIGHT FORM PANEL ── */}
      <div style={{
        flex:1, display:'flex', alignItems:'center', justifyContent:'center',
        padding:'24px', position:'relative', zIndex:1
      }}>
        {/* Card */}
        <div style={{
          width:'100%', maxWidth:'420px',
          background:'rgba(15,21,37,.8)',
          border:'1px solid rgba(255,255,255,.07)',
          borderRadius:'24px',
          padding:'40px 36px',
          boxShadow:'0 32px 80px rgba(0,0,0,.5), 0 0 0 1px rgba(255,255,255,.04)',
          backdropFilter:'blur(24px)',
          animation:'slideCard .5s cubic-bezier(.16,1,.3,1) both',
        }}>
          {/* Mobile logo */}
          <div className="lg:hidden" style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'28px' }}>
            <div style={{ width:'30px', height:'30px', borderRadius:'8px', background:'linear-gradient(135deg,#4f46e5,#06b6d4)', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <Zap size={14} color="#fff" fill="#fff" />
            </div>
            <span style={{ fontSize:'17px', fontWeight:900, background:'linear-gradient(135deg,#818cf8,#22d3ee)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', fontFamily:'"Space Grotesk",sans-serif' }}>FitOrb</span>
          </div>

          {/* Heading */}
          <div style={{ marginBottom:'28px' }}>
            <h2 style={{ fontSize:'26px', fontWeight:900, color:'#f1f5f9', fontFamily:'"Space Grotesk",sans-serif', marginBottom:'6px', letterSpacing:'-.5px' }}>
              Welcome back 👋
            </h2>
            <p style={{ fontSize:'14px', color:'#475569' }}>Sign in to continue your journey.</p>
          </div>

          {/* Error */}
          {error && (
            <div style={{
              display:'flex', alignItems:'center', gap:'10px',
              padding:'12px 14px', borderRadius:'12px', marginBottom:'20px',
              background:'rgba(239,68,68,.1)', border:'1px solid rgba(239,68,68,.25)',
              color:'#fca5a5', fontSize:'13px', fontWeight:600,
              animation:'slideCard .3s ease both',
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
            <FloatingInput
              id="email" label="Email address" type="email"
              value={email} onChange={e => setEmail(e.target.value)}
              autoComplete="email"
            />
            <FloatingInput
              id="password" label="Password" type={showPass ? 'text' : 'password'}
              value={password} onChange={e => setPassword(e.target.value)}
              autoComplete="current-password"
              rightSlot={
                <button type="button" onClick={() => setShowPass(s => !s)}
                  style={{ background:'none', border:'none', cursor:'pointer', color:'#475569', padding:'4px', display:'flex', alignItems:'center' }}
                  aria-label={showPass ? 'Hide password' : 'Show password'}>
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              }
            />

            {/* Forgot */}
            <div style={{ textAlign:'right', marginTop:'-4px' }}>
              <a href="#" style={{ fontSize:'12px', fontWeight:700, color:'#818cf8', textDecoration:'none' }}
                onMouseOver={e=>e.target.style.color='#a5b4fc'}
                onMouseOut={e=>e.target.style.color='#818cf8'}>
                Forgot password?
              </a>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width:'100%', height:'52px', borderRadius:'14px', border:'none', cursor: loading ? 'not-allowed' : 'pointer',
                background: loading ? 'rgba(99,102,241,.4)' : 'linear-gradient(135deg,#4f46e5 0%,#0891b2 100%)',
                color:'#fff', fontSize:'15px', fontWeight:800,
                display:'flex', alignItems:'center', justifyContent:'center', gap:'10px',
                boxShadow: loading ? 'none' : '0 4px 24px rgba(99,102,241,.45)',
                transition:'all .2s',
                transform:'translateY(0)',
                marginTop:'4px',
              }}
              onMouseOver={e=>{ if(!loading){ e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 8px 32px rgba(99,102,241,.55)'; }}}
              onMouseOut={e=>{ e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.boxShadow=loading?'none':'0 4px 24px rgba(99,102,241,.45)'; }}
            >
              {loading ? <><Loader2 size={18} style={{animation:'spin .8s linear infinite'}} /> Signing in…</> : <>Sign In <ArrowRight size={18} /></>}
            </button>
          </form>

          {/* Divider */}
          <div style={{ display:'flex', alignItems:'center', gap:'12px', margin:'20px 0' }}>
            <div style={{ flex:1, height:'1px', background:'rgba(255,255,255,.07)' }} />
            <span style={{ fontSize:'12px', color:'#334155', fontWeight:600 }}>OR</span>
            <div style={{ flex:1, height:'1px', background:'rgba(255,255,255,.07)' }} />
          </div>

          {/* Sign up */}
          <p style={{ textAlign:'center', fontSize:'14px', color:'#475569' }}>
            Don't have an account?{' '}
            <Link to="/signup" style={{ color:'#818cf8', fontWeight:800, textDecoration:'none' }}
              onMouseOver={e=>e.target.style.color='#a5b4fc'}
              onMouseOut={e=>e.target.style.color='#818cf8'}>
              Create one free →
            </Link>
          </p>
        </div>
      </div>

      <style>{`
        @keyframes slideCard { from{opacity:0;transform:translateY(32px)} to{opacity:1;transform:translateY(0)} }
        @keyframes spin { to{transform:rotate(360deg)} }
      `}</style>
    </div>
  );
};

export default LoginPage;
