import { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import AppLayout, { Avatar } from '../components/AppLayout';
import axios from 'axios';
import {
  Camera, User, Mail, Lock, Weight, Ruler, Target,
  Activity, Utensils, CheckCircle2, AlertCircle, Loader2,
  Edit3, Shield, TrendingUp, Calendar
} from 'lucide-react';

/* ── stat badge ── */
const StatBadge = ({ label, value, unit, color }) => (
  <div className="card p-4 flex flex-col gap-1">
    <p className="section-label">{label}</p>
    <p className={`text-2xl font-black mt-1 ${color}`}>
      {value ?? '—'}
      {value && <span className="text-sm font-medium text-slate-500 ml-1">{unit}</span>}
    </p>
  </div>
);

/* ── form field ── */
const Field = ({ label, icon: Icon, type = 'text', name, value, onChange, placeholder }) => (
  <div className="flex flex-col gap-1.5">
    <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-300">
      {Icon && <Icon size={14} className="text-slate-500" />}
      {label}
    </label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="input-dark"
    />
  </div>
);

/* ── select field ── */
const SelectField = ({ label, icon: Icon, name, value, onChange, options }) => (
  <div className="flex flex-col gap-1.5">
    <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-300">
      {Icon && <Icon size={14} className="text-slate-500" />}
      {label}
    </label>
    <select name={name} value={value} onChange={onChange} className="input-dark">
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  </div>
);

/* ═══════════════════════════════════════════════ */
const ProfilePage = () => {
  const { user, setUser } = useAuth();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    name:          user?.name          || '',
    email:         user?.email         || '',
    password:      '',
    confirmPass:   '',
    height:        user?.height        || '',
    weight:        user?.weight        || '',
    age:           user?.age           || '',
    gender:        user?.gender        || 'Male',
    goal:          user?.goal          || 'Weight Loss',
    activityLevel: user?.activityLevel || 'Moderate',
    foodPreference:user?.foodPreference|| 'Vegetarian',
  });

  const [avatarPreview, setAvatarPreview] = useState(user?.profilePicture || null);
  const [avatarData,    setAvatarData]    = useState(null);
  const [tab,    setTab]    = useState('info');   // 'info' | 'body' | 'security'
  const [status, setStatus] = useState(null);     // null | 'loading' | 'success' | 'error'
  const [msg,    setMsg]    = useState('');

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  /* ── Avatar upload (base64) ── */
  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setStatus('error'); setMsg('Image must be under 2 MB.'); return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setAvatarPreview(ev.target.result);
      setAvatarData(ev.target.result);
    };
    reader.readAsDataURL(file);
  };

  /* ── Save ── */
  const handleSave = async () => {
    if (tab === 'security' && form.password && form.password !== form.confirmPass) {
      setStatus('error'); setMsg("Passwords don't match."); return;
    }
    setStatus('loading'); setMsg('');
    try {
      const token = JSON.parse(localStorage.getItem('userInfo')).token;
      const payload = { name: form.name, email: form.email };

      if (tab === 'body') {
        Object.assign(payload, {
          height: Number(form.height), weight: Number(form.weight),
          age: Number(form.age), gender: form.gender,
          goal: form.goal, activityLevel: form.activityLevel,
          foodPreference: form.foodPreference
        });
      }
      if (tab === 'security' && form.password) {
        payload.password = form.password;
      }
      if (avatarData) {
        payload.profilePicture = avatarData;
      }

      const { data } = await axios.put('/api/auth/profile', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const updated = { ...user, ...data, token };
      setUser(updated);
      localStorage.setItem('userInfo', JSON.stringify(updated));
      setStatus('success'); setMsg('Profile updated successfully!');
      setAvatarData(null);
      setTimeout(() => setStatus(null), 3500);
    } catch (err) {
      setStatus('error'); setMsg(err.response?.data?.message || 'Update failed.');
    }
  };

  /* BMI category color */
  const bmiColor = user?.category === 'Fit' ? 'text-emerald-400' : user?.category === 'Obese' ? 'text-rose-400' : 'text-amber-400';

  const tabs = [
    { id: 'info',     label: 'Personal Info', icon: User     },
    { id: 'body',     label: 'Body Stats',    icon: Activity  },
    { id: 'security', label: 'Security',      icon: Shield    },
  ];

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-8 animate-slide-up">

        {/* ── HERO CARD ── */}
        <div className="card relative overflow-hidden p-6 md:p-8">
          {/* Background orbs */}
          <div className="orb w-72 h-72 bg-indigo-600/20 -top-20 -right-20" />
          <div className="orb w-48 h-48 bg-cyan-600/15 bottom-0 -left-12" />

          <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-end gap-6">
            {/* Avatar with upload trigger */}
            <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              <Avatar user={{ ...user, profilePicture: avatarPreview }} size="lg"
                className="ring-4 ring-indigo-500/30 group-hover:ring-indigo-500/60 transition-all duration-300" />
              <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <Camera size={22} className="text-white" />
              </div>
              <div className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-indigo-500 border-2 border-surface-1 flex items-center justify-center shadow-lg">
                <Edit3 size={11} className="text-white" />
              </div>
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />

            <div className="text-center sm:text-left flex-1">
              <h1 className="text-2xl md:text-3xl font-black text-white font-display leading-tight">
                {user?.name}
              </h1>
              <p className="text-slate-400 mt-1">{user?.email}</p>
              <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-3">
                {user?.goal && (
                  <span className="badge bg-indigo-500/15 text-indigo-300 border border-indigo-500/25">
                    <Target size={11} /> {user.goal}
                  </span>
                )}
                {user?.activityLevel && (
                  <span className="badge bg-cyan-500/15 text-cyan-300 border border-cyan-500/25">
                    <Activity size={11} /> {user.activityLevel}
                  </span>
                )}
                {user?.category && (
                  <span className={`badge border ${user.category==='Fit' ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25' : 'bg-amber-500/15 text-amber-300 border-amber-500/25'}`}>
                    <TrendingUp size={11} /> {user.category}
                  </span>
                )}
              </div>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              <StatBadge label="BMI"    value={user?.bmi?.toFixed(1)} unit=""    color={bmiColor} />
              <StatBadge label="Weight" value={user?.weight}          unit="kg"  color="text-slate-100" />
              <StatBadge label="Height" value={user?.height}          unit="cm"  color="text-slate-100" />
            </div>
          </div>
        </div>

        {/* ── TAB SWITCHER ── */}
        <div className="flex gap-1 p-1 rounded-2xl" style={{background:'var(--color-surface-1)', border:'1px solid var(--color-surface-border)'}}>
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => { setTab(id); setStatus(null); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all duration-200
                         ${tab === id
                           ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                           : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}
            >
              <Icon size={15} />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        {/* ── FORM PANEL ── */}
        <div className="card p-6 md:p-8 animate-fade-in">

          {/* Toast */}
          {status === 'success' && (
            <div className="flex items-center gap-3 p-4 mb-6 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 font-semibold text-sm animate-slide-up">
              <CheckCircle2 size={18} className="flex-shrink-0" /> {msg}
            </div>
          )}
          {status === 'error' && (
            <div className="flex items-center gap-3 p-4 mb-6 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 font-semibold text-sm animate-slide-up">
              <AlertCircle size={18} className="flex-shrink-0" /> {msg}
            </div>
          )}

          {/* PERSONAL INFO TAB */}
          {tab === 'info' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-lg font-bold text-slate-100 mb-1">Personal Information</h2>
                <p className="text-sm text-slate-500">Update your display name and email address.</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-5">
                <Field label="Full Name"     icon={User}     name="name"  value={form.name}  onChange={handleChange} placeholder="John Doe" />
                <Field label="Email Address" icon={Mail}     type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" />
              </div>
              <div className="grid sm:grid-cols-2 gap-5">
                <SelectField label="Gender" icon={User} name="gender" value={form.gender} onChange={handleChange} options={['Male','Female','Other']} />
                <Field label="Age" icon={Calendar} type="number" name="age" value={form.age} onChange={handleChange} placeholder="25" />
              </div>
            </div>
          )}

          {/* BODY STATS TAB */}
          {tab === 'body' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-lg font-bold text-slate-100 mb-1">Body Statistics</h2>
                <p className="text-sm text-slate-500">Keeping these up-to-date ensures your plans remain accurate.</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-5">
                <Field label="Height (cm)" icon={Ruler}  type="number" name="height" value={form.height} onChange={handleChange} placeholder="175" />
                <Field label="Weight (kg)" icon={Weight} type="number" name="weight" value={form.weight} onChange={handleChange} placeholder="70" />
              </div>
              <div className="grid sm:grid-cols-3 gap-5">
                <SelectField label="Goal"           icon={Target}   name="goal"          value={form.goal}          onChange={handleChange} options={['Weight Loss','Maintain','Gain']} />
                <SelectField label="Activity Level" icon={Activity} name="activityLevel" value={form.activityLevel} onChange={handleChange} options={['Sedentary','Moderate','Active']} />
                <SelectField label="Diet Preference" icon={Utensils} name="foodPreference" value={form.foodPreference} onChange={handleChange} options={['Vegetarian','Non-Vegetarian','Vegan','Keto']} />
              </div>

              {/* BMI preview */}
              {form.height && form.weight && (
                <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center gap-4 animate-scale-in">
                  <TrendingUp className="text-indigo-400 flex-shrink-0" size={22} />
                  <div>
                    <p className="text-sm text-slate-400">Calculated BMI</p>
                    <p className="text-xl font-black text-indigo-300">
                      {(Number(form.weight) / ((Number(form.height)/100) ** 2)).toFixed(1)}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SECURITY TAB */}
          {tab === 'security' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-lg font-bold text-slate-100 mb-1">Security</h2>
                <p className="text-sm text-slate-500">Leave the password fields blank to keep your current password.</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-5">
                <Field label="New Password"     icon={Lock} type="password" name="password"    value={form.password}    onChange={handleChange} placeholder="Min 8 characters" />
                <Field label="Confirm Password" icon={Lock} type="password" name="confirmPass" value={form.confirmPass} onChange={handleChange} placeholder="Repeat password" />
              </div>
              <div className="p-4 rounded-xl border flex items-start gap-3" style={{background:'var(--color-surface-3)', borderColor:'var(--color-surface-border)'}}>
                <Shield className="text-indigo-400 mt-0.5 flex-shrink-0" size={18} />
                <div>
                  <p className="text-sm font-bold text-slate-200">Security tip</p>
                  <p className="text-xs text-slate-400 mt-1">Use at least 8 characters with a mix of letters, numbers, and symbols.</p>
                </div>
              </div>
            </div>
          )}

          {/* Save button */}
          <div className="flex items-center justify-end gap-3 mt-8 pt-6 border-t" style={{borderColor:'var(--color-surface-border)'}}>
            <button onClick={() => { setStatus(null); setAvatarData(null); setAvatarPreview(user?.profilePicture || null); }} className="btn-ghost px-6">
              Discard
            </button>
            <button onClick={handleSave} disabled={status === 'loading'} className="btn-primary px-8 disabled:opacity-60">
              {status === 'loading' ? <><Loader2 size={16} className="animate-spin" /> Saving…</> : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default ProfilePage;
