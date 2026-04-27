import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Zap, Ruler, Weight, Target, Activity, Utensils, ArrowRight, Loader2, AlertCircle, TrendingUp } from 'lucide-react';

const steps = ['Body Stats', 'Goals & Activity', 'Diet Preference'];

/* ─── Lifted OUT of OnboardingPage so they never remount on re-render ─── */

const NumInput = ({ label, name, placeholder, icon: Icon, value, onChange }) => (
  <div className="flex flex-col gap-1.5">
    <label className="flex items-center gap-1.5 text-sm font-bold text-slate-300">
      <Icon size={13} className="text-slate-500" /> {label}
    </label>
    <input
      type="number"
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="input-dark"
    />
  </div>
);

const SelectCard = ({ label, options, value, onChange }) => (
  <div>
    <label className="block text-sm font-bold text-slate-300 mb-3">{label}</label>
    <div className="grid grid-cols-3 gap-3">
      {options.map(opt => (
        <button
          key={opt} type="button"
          onClick={() => onChange(opt)}
          className={`py-3 px-3 rounded-2xl text-sm font-bold border transition-all ${
            value === opt
              ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/25'
              : 'border-white/10 text-slate-400 hover:border-indigo-500/40 hover:text-slate-200'
          }`}
          style={{background: value === opt ? undefined : 'var(--color-surface-3)'}}
        >
          {opt}
        </button>
      ))}
    </div>
  </div>
);

/* ═══════════════════════════════════════════════ */
const OnboardingPage = () => {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    height: '', weight: '', age: '',
    gender: 'Male',
    goal: 'Weight Loss', activityLevel: 'Moderate',
    foodPreference: 'Vegetarian'
  });

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const setValue = (field) => (val) => setForm(f => ({ ...f, [field]: val }));

  const bmi = form.height && form.weight
    ? (Number(form.weight) / ((Number(form.height)/100) ** 2)).toFixed(1)
    : null;

  const handleNext = (e) => {
    e.preventDefault();

    // Validate step 0
    if (step === 0) {
      if (!form.height || !form.weight || !form.age) {
        setError('Please fill in all body measurements.');
        return;
      }
      if (Number(form.height) <= 0 || Number(form.weight) <= 0 || Number(form.age) <= 0) {
        setError('Please enter valid positive numbers.');
        return;
      }
    }

    if (step < 2) {
      setError('');
      setStep(s => s + 1);
      return;
    }

    handleSubmit();
  };

  const handleSubmit = async () => {
    setLoading(true); setError('');
    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) { setError('Session expired. Please log in again.'); setLoading(false); return; }
      const token = JSON.parse(userInfo).token;
      const { data } = await axios.put('/api/auth/profile', {
        ...form, height: Number(form.height), weight: Number(form.weight), age: Number(form.age)
      }, { headers: { Authorization: `Bearer ${token}` } });
      const updated = { ...user, ...data };
      setUser(updated);
      localStorage.setItem('userInfo', JSON.stringify(updated));
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save profile. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 font-sans relative overflow-hidden" style={{background:'var(--color-surface-0)'}}>
      <div className="orb w-96 h-96 bg-indigo-600/20 -top-32 -right-20" />
      <div className="orb w-64 h-64 bg-emerald-600/15 bottom-0 -left-20" style={{animationDelay:'-3s'}} />

      <div className="w-full max-w-xl relative z-10">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-8 h-8 rounded-xl bg-gradient-brand flex items-center justify-center shadow-lg">
            <Zap size={16} className="text-white" fill="currentColor" />
          </div>
          <span className="text-xl font-black text-gradient-brand font-display">FitOrb</span>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-3 mb-8">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 transition-all ${
                i < step ? 'bg-emerald-500 text-white' : i === step ? 'bg-gradient-brand text-white' : 'text-slate-500'
              }`}
              style={{background: i > step ? 'var(--color-surface-3)' : undefined}}>
                {i < step ? '✓' : i + 1}
              </div>
              <span className={`text-xs font-bold transition-colors ${i === step ? 'text-slate-200' : 'text-slate-600'}`}>{s}</span>
              {i < steps.length - 1 && (
                <div className="flex-1 h-px mx-2" style={{background: i < step ? 'rgb(16,185,129)' : 'var(--color-surface-3)'}} />
              )}
            </div>
          ))}
        </div>

        <div className="card p-8 animate-slide-up">
          <div className="mb-6">
            <h1 className="text-2xl font-black text-white font-display mb-1">{steps[step]}</h1>
            <p className="text-sm text-slate-400">
              {step === 0 && 'Enter your measurements so we can calculate your BMI.'}
              {step === 1 && 'Tell us your fitness goals and activity level.'}
              {step === 2 && 'Set your diet preference to personalise your meal plans.'}
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-2.5 p-3.5 rounded-xl mb-5 bg-red-500/10 border border-red-500/25 text-red-300 text-sm font-semibold animate-scale-in">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <form onSubmit={handleNext} className="space-y-6">

            {/* Step 0: Body Stats */}
            {step === 0 && (
              <div className="space-y-5 animate-fade-in">
                <div className="grid grid-cols-3 gap-4">
                  <NumInput label="Height (cm)" name="height" placeholder="175" icon={Ruler}     value={form.height} onChange={handleChange} />
                  <NumInput label="Weight (kg)" name="weight" placeholder="70"  icon={Weight}    value={form.weight} onChange={handleChange} />
                  <NumInput label="Age"          name="age"    placeholder="25"  icon={TrendingUp} value={form.age}    onChange={handleChange} />
                </div>
                <SelectCard label="Gender" value={form.gender} onChange={setValue('gender')} options={['Male','Female','Other']} />
                {bmi && (
                  <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center gap-3 animate-scale-in">
                    <TrendingUp className="text-indigo-400" size={20} />
                    <div>
                      <p className="text-xs text-slate-400 font-semibold">Your BMI</p>
                      <p className="text-xl font-black text-indigo-300">{bmi}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 1: Goals */}
            {step === 1 && (
              <div className="space-y-6 animate-fade-in">
                <SelectCard label="Your Goal"      value={form.goal}          onChange={setValue('goal')}          options={['Weight Loss','Maintain','Gain']} />
                <SelectCard label="Activity Level" value={form.activityLevel} onChange={setValue('activityLevel')} options={['Sedentary','Moderate','Active']} />
              </div>
            )}

            {/* Step 2: Diet */}
            {step === 2 && (
              <div className="animate-fade-in">
                <SelectCard label="Diet Preference" value={form.foodPreference} onChange={setValue('foodPreference')} options={['Vegetarian','Non-Vegetarian','Vegan','Keto']} />
              </div>
            )}

            <div className="flex gap-3 pt-2">
              {step > 0 && (
                <button type="button" onClick={() => { setStep(s => s-1); setError(''); }} className="btn-ghost flex-1 py-3">
                  Back
                </button>
              )}
              <button type="submit" disabled={loading} className="btn-primary flex-1 py-3 disabled:opacity-60">
                {loading ? <><Loader2 size={16} className="animate-spin" /> Saving…</>
                  : step < 2 ? <>Next Step <ArrowRight size={16} /></>
                  : <>Complete Setup <ArrowRight size={16} /></>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;
