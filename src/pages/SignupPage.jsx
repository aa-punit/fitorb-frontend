import { useState, useCallback, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, ArrowRight, Loader2, Zap, Check, X } from 'lucide-react';

/* ─── Floating Label Input ─── */
const FloatingInput = ({ id, label, type = 'text', value, onChange, autoComplete, rightSlot, error }) => {
  const [focused, setFocused] = useState(false);
  const raised = focused || value.length > 0;

  return (
    <div style={{ position:'relative' }}>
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
          background: error ? 'rgba(239,68,68,.05)' : 'rgba(255,255,255,0.04)',
          border: `1.5px solid ${error ? 'rgba(239,68,68,.6)' : focused ? 'rgba(99,102,241,0.8)' : 'rgba(255,255,255,0.1)'}`,
          borderRadius: '14px',
          padding: '18px 48px 6px 16px',
          fontSize: '15px',
          color: '#f1f5f9',
          outline: 'none',
          transition: 'border-color .2s, box-shadow .2s',
          boxShadow: error ? '0 0 0 3px rgba(239,68,68,.12)' : focused ? '0 0 0 3px rgba(99,102,241,.18)' : 'none',
          boxSizing: 'border-box',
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
          color: error ? '#f87171' : raised ? (focused ? '#818cf8' : '#64748b') : '#64748b',
          transition: 'all .2s cubic-bezier(.4,0,.2,1)',
          pointerEvents: 'none',
          letterSpacing: raised ? '.05em' : '0',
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

/* ─── Password Strength Meter ─── */
const PasswordStrength = ({ password }) => {
  const checks = [
    { label: '8+ characters', ok: password.length >= 8 },
    { label: 'Uppercase letter', ok: /[A-Z]/.test(password) },
    { label: 'Number', ok: /[0-9]/.test(password) },
    { label: 'Special char', ok: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter(c => c.ok).length;
  const colors = ['#ef4444','#f97316','#eab308','#22c55e'];
  const labels = ['Weak','Fair','Good','Strong'];

  if (!password) return null;

  return (
    <div style={{ marginTop:'8px', animation:'fadeUp .25s ease both' }}>
      {/* bar */}
      <div style={{ display:'flex', gap:'4px', marginBottom:'10px' }}>
        {[0,1,2,3].map(i => (
          <div key={i} style={{
            flex:1, height:'4px', borderRadius:'99px',
            background: i < score ? colors[score-1] : 'rgba(255,255,255,.08)',
            transition:'background .3s',
          }} />
        ))}
      </div>
      {/* checklist */}
      <div style={{ display:'flex', flexWrap:'wrap', gap:'6px 14px' }}>
        {checks.map(({ label, ok }) => (
          <div key={label} style={{ display:'flex', alignItems:'center', gap:'5px', fontSize:'11.5px', fontWeight:600,
            color: ok ? '#4ade80' : '#475569', transition:'color .2s' }}>
            {ok ? <Check size={11} strokeWidth={3} /> : <X size={11} strokeWidth={3} />}
            {label}
          </div>
        ))}
      </div>
      {score > 0 && (
        <div style={{ marginTop:'6px', fontSize:'12px', fontWeight:800, color: colors[score-1] }}>
          {labels[score-1]} password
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
    {/* Top-right corner glow — cyan accent */}
    <div style={{
      position:'absolute', width:'500px', height:'500px',
      background:'radial-gradient(circle at center, rgba(6,182,212,0.09) 0%, transparent 70%)',
      top:'-150px', right:'-150px',
    }}/>
    {/* Bottom-left corner glow — indigo accent */}
    <div style={{
      position:'absolute', width:'520px', height:'520px',
      background:'radial-gradient(circle at center, rgba(99,102,241,0.09) 0%, transparent 70%)',
      bottom:'-160px', left:'-160px',
    }}/>
    {/* Centre vignette */}
    <div style={{
      position:'absolute', inset:0,
      background:'radial-gradient(ellipse at center, transparent 40%, rgba(7,10,20,0.55) 100%)',
    }}/>
  </div>
);

/* ─── Progress dots ─── */
const ProgressDots = ({ total, current }) => (
  <div style={{ display:'flex', gap:'6px', justifyContent:'center', margin:'20px 0 0' }}>
    {Array.from({length:total}).map((_,i) => (
      <div key={i} style={{
        width: i === current ? '20px' : '6px',
        height:'6px', borderRadius:'99px',
        background: i === current ? 'linear-gradient(90deg,#6366f1,#06b6d4)' : 'rgba(255,255,255,.12)',
        transition:'all .3s cubic-bezier(.4,0,.2,1)',
      }}/>
    ))}
  </div>
);

/* ═══════════════════════════════════════════════ */
const SignupPage = () => {
  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [agreed,   setAgreed]   = useState(false);
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const [step,     setStep]     = useState(0); // 0=personal, 1=security
  const { register } = useAuth();
  const navigate = useNavigate();

  /* password strength */
  const strength = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;

  const handleSubmit = useCallback(async (e) => {
    e?.preventDefault();
    if (!password || strength < 2) { setError('Please choose a stronger password.'); return; }
    if (!agreed) { setError('Please accept the terms and conditions.'); return; }
    setLoading(true); setError('');
    try {
      await register({ name, email, password });
      navigate('/onboarding');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
      setLoading(false);
    }
  }, [name, email, password, agreed, strength, register, navigate]);

  const handleNext = useCallback((e) => {
    e.preventDefault();
    if (step === 0) {
      if (!name.trim() || !email.trim()) { setError('Please enter your name and email.'); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('Please enter a valid email address.'); return; }
      setError(''); setStep(1);
    } else {
      handleSubmit(e);
    }
  }, [step, name, email, handleSubmit]);

  const perks = [
    { emoji:'🏋️', title:'Smart Workouts', desc:'AI-personalised plans based on your BMI & goals.' },
    { emoji:'🥗', title:'Nutrition Tracking', desc:'Log meals and hit your macro targets effortlessly.' },
    { emoji:'🧠', title:'Brain Games', desc:'Daily mental wellness exercises to stay sharp.' },
    { emoji:'📊', title:'Deep Analytics', desc:'Visualise your entire health journey in one view.' },
  ];

  return (
    <div style={{ minHeight:'100vh', display:'flex', fontFamily:'"Inter",sans-serif', background:'#070a14', position:'relative', overflow:'hidden' }}>
      <SubtleBg />

      {/* ── RIGHT PERKS PANEL ── */}
      <div className="hidden lg:flex" style={{
        flexDirection:'column', justifyContent:'space-between',
        width:'45%', padding:'48px', position:'relative', zIndex:1, order:2,
      }}>
        {/* Logo */}
        <div style={{ display:'flex', alignItems:'center', gap:'10px', justifyContent:'flex-end' }}>
          <div style={{ width:'36px', height:'36px', borderRadius:'10px', background:'linear-gradient(135deg,#4f46e5,#06b6d4)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 0 20px rgba(99,102,241,.5)' }}>
            <Zap size={18} color="#fff" fill="#fff" />
          </div>
          <span style={{ fontSize:'20px', fontWeight:900, letterSpacing:'-.5px', background:'linear-gradient(135deg,#818cf8,#22d3ee)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', fontFamily:'"Space Grotesk",sans-serif' }}>FitOrb</span>
        </div>

        <div>
          <h2 style={{ fontSize:'clamp(28px,3vw,46px)', fontWeight:900, lineHeight:1.1, color:'#fff', fontFamily:'"Space Grotesk",sans-serif', marginBottom:'12px' }}>
            Everything you need<br/>
            <span style={{ background:'linear-gradient(135deg,#22d3ee,#818cf8)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
              to become your best.
            </span>
          </h2>
          <p style={{ fontSize:'15px', color:'#475569', lineHeight:1.65, marginBottom:'36px' }}>
            Join 50,000+ people who transformed their health with FitOrb's AI-powered platform.
          </p>

          <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
            {perks.map(({ emoji, title, desc }, i) => (
              <div key={title} style={{
                display:'flex', alignItems:'flex-start', gap:'14px',
                padding:'16px 18px', borderRadius:'16px',
                background:'rgba(255,255,255,.03)', border:'1px solid rgba(255,255,255,.06)',
                animation:`fadeUp .4s ${.1+i*.08}s ease both`,
              }}>
                <span style={{ fontSize:'22px', flexShrink:0, lineHeight:1, marginTop:'2px' }}>{emoji}</span>
                <div>
                  <div style={{ fontSize:'14px', fontWeight:800, color:'#e2e8f0', marginBottom:'3px' }}>{title}</div>
                  <div style={{ fontSize:'13px', color:'#475569', lineHeight:1.5 }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ fontSize:'12px', color:'#1e293b', fontWeight:500 }}>
          © {new Date().getFullYear()} FitOrb Inc. · 14-day free trial · Cancel anytime
        </div>

        <style>{`
          @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
          @keyframes spin { to{transform:rotate(360deg)} }
        `}</style>
      </div>

      {/* ── LEFT FORM PANEL ── */}
      <div style={{
        flex:1, display:'flex', alignItems:'center', justifyContent:'center',
        padding:'24px', position:'relative', zIndex:1,
      }}>
        <div style={{
          width:'100%', maxWidth:'420px',
          background:'rgba(15,21,37,.82)',
          border:'1px solid rgba(255,255,255,.07)',
          borderRadius:'24px',
          padding:'40px 36px',
          boxShadow:'0 32px 80px rgba(0,0,0,.55), 0 0 0 1px rgba(255,255,255,.04)',
          backdropFilter:'blur(28px)',
          animation:'fadeUp .5s cubic-bezier(.16,1,.3,1) both',
        }}>
          {/* Mobile Logo */}
          <div className="lg:hidden" style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'24px' }}>
            <div style={{ width:'30px', height:'30px', borderRadius:'8px', background:'linear-gradient(135deg,#4f46e5,#06b6d4)', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <Zap size={14} color="#fff" fill="#fff" />
            </div>
            <span style={{ fontSize:'17px', fontWeight:900, background:'linear-gradient(135deg,#818cf8,#22d3ee)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', fontFamily:'"Space Grotesk",sans-serif' }}>FitOrb</span>
          </div>

          {/* Heading */}
          <div style={{ marginBottom:'24px' }}>
            <h2 style={{ fontSize:'26px', fontWeight:900, color:'#f1f5f9', fontFamily:'"Space Grotesk",sans-serif', marginBottom:'6px', letterSpacing:'-.5px' }}>
              {step === 0 ? 'Create your account' : 'Secure your account 🔐'}
            </h2>
            <p style={{ fontSize:'14px', color:'#475569' }}>
              {step === 0 ? 'Start your free transformation today.' : 'Choose a strong password to protect your data.'}
            </p>
          </div>

          {/* Progress dots */}
          <ProgressDots total={2} current={step} />

          {/* Error */}
          {error && (
            <div style={{
              display:'flex', alignItems:'center', gap:'10px',
              padding:'12px 14px', borderRadius:'12px', margin:'16px 0 0',
              background:'rgba(239,68,68,.1)', border:'1px solid rgba(239,68,68,.25)',
              color:'#fca5a5', fontSize:'13px', fontWeight:600,
              animation:'fadeUp .3s ease both',
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              {error}
            </div>
          )}

          {/* Step forms */}
          <form onSubmit={handleNext} noValidate style={{ display:'flex', flexDirection:'column', gap:'14px', marginTop:'20px' }}>

            {step === 0 && (
              <>
                <FloatingInput id="name" label="Full Name" value={name}
                  onChange={e => setName(e.target.value)} autoComplete="name" />
                <FloatingInput id="email" label="Email address" type="email" value={email}
                  onChange={e => setEmail(e.target.value)} autoComplete="email" />
              </>
            )}

            {step === 1 && (
              <>
                <FloatingInput
                  id="password" label="Create password" type={showPass ? 'text' : 'password'}
                  value={password} onChange={e => setPassword(e.target.value)}
                  autoComplete="new-password"
                  rightSlot={
                    <button type="button" onClick={() => setShowPass(s=>!s)}
                      style={{ background:'none', border:'none', cursor:'pointer', color:'#475569', padding:'4px', display:'flex', alignItems:'center' }}
                      aria-label={showPass ? 'Hide password' : 'Show password'}>
                      {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  }
                />
                <PasswordStrength password={password} />

                {/* Terms */}
                <label style={{
                  display:'flex', alignItems:'flex-start', gap:'10px', cursor:'pointer',
                  padding:'12px', borderRadius:'12px', marginTop:'4px',
                  background: agreed ? 'rgba(99,102,241,.07)' : 'rgba(255,255,255,.02)',
                  border: `1px solid ${agreed ? 'rgba(99,102,241,.3)' : 'rgba(255,255,255,.06)'}`,
                  transition:'all .2s',
                }}>
                  <div style={{
                    width:'18px', height:'18px', flexShrink:0, marginTop:'1px',
                    borderRadius:'5px', border:`2px solid ${agreed ? '#6366f1' : 'rgba(255,255,255,.2)'}`,
                    background: agreed ? '#6366f1' : 'transparent',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    transition:'all .2s',
                  }}>
                    {agreed && <Check size={11} color="#fff" strokeWidth={3} />}
                  </div>
                  <input type="checkbox" checked={agreed} onChange={e=>setAgreed(e.target.checked)} style={{ display:'none' }} />
                  <span style={{ fontSize:'12.5px', color:'#64748b', lineHeight:1.5 }}>
                    I agree to the{' '}
                    <a href="#" style={{ color:'#818cf8', fontWeight:700, textDecoration:'none' }}>Terms of Service</a>
                    {' '}and{' '}
                    <a href="#" style={{ color:'#818cf8', fontWeight:700, textDecoration:'none' }}>Privacy Policy</a>
                  </span>
                </label>
              </>
            )}

            {/* CTA */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width:'100%', height:'52px', borderRadius:'14px', border:'none',
                cursor: loading ? 'not-allowed' : 'pointer',
                background: loading ? 'rgba(99,102,241,.4)' : 'linear-gradient(135deg,#4f46e5 0%,#0891b2 100%)',
                color:'#fff', fontSize:'15px', fontWeight:800,
                display:'flex', alignItems:'center', justifyContent:'center', gap:'10px',
                boxShadow: loading ? 'none' : '0 4px 24px rgba(99,102,241,.4)',
                transition:'all .2s', marginTop:'4px',
              }}
              onMouseOver={e=>{ if(!loading){ e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 8px 32px rgba(99,102,241,.55)'; }}}
              onMouseOut={e=>{ e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.boxShadow=loading?'none':'0 4px 24px rgba(99,102,241,.4)'; }}
            >
              {loading
                ? <><Loader2 size={18} style={{animation:'spin .8s linear infinite'}} /> Creating account…</>
                : step === 0
                  ? <>Continue <ArrowRight size={18} /></>
                  : <>Create Account <ArrowRight size={18} /></>
              }
            </button>

            {step === 1 && (
              <button type="button" onClick={() => { setStep(0); setError(''); }}
                style={{ background:'none', border:'none', cursor:'pointer', color:'#475569', fontSize:'13px', fontWeight:600, padding:'4px' }}>
                ← Back
              </button>
            )}
          </form>

          {/* Divider */}
          <div style={{ display:'flex', alignItems:'center', gap:'12px', margin:'20px 0' }}>
            <div style={{ flex:1, height:'1px', background:'rgba(255,255,255,.07)' }} />
            <span style={{ fontSize:'12px', color:'#334155', fontWeight:600 }}>ALREADY A MEMBER?</span>
            <div style={{ flex:1, height:'1px', background:'rgba(255,255,255,.07)' }} />
          </div>

          <Link to="/login" style={{
            display:'flex', alignItems:'center', justifyContent:'center', gap:'8px',
            width:'100%', height:'44px', borderRadius:'12px',
            background:'rgba(255,255,255,.03)', border:'1.5px solid rgba(255,255,255,.08)',
            color:'#94a3b8', fontSize:'14px', fontWeight:700, textDecoration:'none',
            transition:'all .2s',
          }}
          onMouseOver={e=>{ e.currentTarget.style.background='rgba(255,255,255,.06)'; e.currentTarget.style.color='#e2e8f0'; }}
          onMouseOut={e=>{ e.currentTarget.style.background='rgba(255,255,255,.03)'; e.currentTarget.style.color='#94a3b8'; }}>
            Sign in instead
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
