import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import {
  Bell, Moon, Sun, Globe, Lock, Palette, Activity,
  CheckCircle2, Smartphone, Mail, Volume2,
  ToggleLeft, ToggleRight, Info, KeyRound, Trash2,
  AlertTriangle, Eye, EyeOff, Loader2, X,
} from 'lucide-react';

/* ─── helpers ────────────────────────────────────────────── */
const authHeader = (token) => ({ headers: { Authorization: `Bearer ${token}` } });

const DEFAULT_SETTINGS = {
  notifications: {
    workoutReminder: true, mealReminder: true, weeklyReport: false,
    mentalWellness: true, pushNotifications: true, emailDigest: false,
  },
  appearance: { theme: 'dark', accentColor: 'indigo', compactMode: false, animations: true },
  units:      { weight: 'kg', height: 'cm', distance: 'km' },
  privacy:    { shareProgress: false, analyticsOpt: true, publicProfile: false },
};

/* ─── Toggle switch ──────────────────────────────────────── */
const Toggle = ({ enabled, onChange, disabled }) => (
  <button
    onClick={() => !disabled && onChange(!enabled)}
    disabled={disabled}
    aria-pressed={enabled}
    className={`relative w-11 h-6 rounded-full transition-all duration-300 focus-visible:ring-2 focus-visible:ring-indigo-500 ${
      enabled ? 'bg-indigo-600' : 'bg-slate-700'
    } ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
  >
    <span
      className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300 ${
        enabled ? 'translate-x-5' : 'translate-x-0'
      }`}
    />
  </button>
);

/* ─── Setting row ────────────────────────────────────────── */
const SettingRow = ({ icon: Icon, iconColor, label, description, children }) => (
  <div className="flex items-center justify-between gap-4 py-4">
    <div className="flex items-center gap-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconColor}`}>
        <Icon size={18} />
      </div>
      <div>
        <p className="text-sm font-semibold text-slate-200">{label}</p>
        {description && <p className="text-xs text-slate-500 mt-0.5">{description}</p>}
      </div>
    </div>
    <div className="flex-shrink-0">{children}</div>
  </div>
);

/* ─── Section card ───────────────────────────────────────── */
const Section = ({ title, children }) => (
  <div className="card overflow-hidden">
    <div className="px-6 py-4 border-b" style={{ borderColor: 'var(--color-surface-border)' }}>
      <h2 className="font-bold text-slate-200 text-sm tracking-wide">{title}</h2>
    </div>
    <div className="px-6 divide-y" style={{ divideColor: 'var(--color-surface-border)' }}>
      {children}
    </div>
  </div>
);

/* ─── Toast ──────────────────────────────────────────────── */
const Toast = ({ type, message, onClose }) => {
  const colours = {
    success: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300',
    error:   'bg-red-500/10 border-red-500/25 text-red-300',
    info:    'bg-indigo-500/10 border-indigo-500/25 text-indigo-300',
  };
  return (
    <div className={`flex items-center justify-between gap-3 p-4 rounded-2xl border font-semibold text-sm animate-slide-up ${colours[type]}`}>
      <div className="flex items-center gap-3">
        {type === 'success' && <CheckCircle2 size={18} />}
        {type === 'error'   && <AlertTriangle size={18} />}
        {type === 'info'    && <Info size={18} />}
        {message}
      </div>
      <button onClick={onClose} className="opacity-60 hover:opacity-100 transition-opacity"><X size={16} /></button>
    </div>
  );
};

/* ─── Delete Account Modal ───────────────────────────────── */
const DeleteModal = ({ onConfirm, onCancel, loading }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-slide-up">
    <div className="card max-w-md w-full mx-4 p-6 space-y-4 border border-red-500/30">
      <div className="flex items-center gap-3 text-red-400">
        <div className="w-10 h-10 rounded-xl bg-red-500/15 flex items-center justify-center">
          <Trash2 size={18} />
        </div>
        <h3 className="font-bold text-lg">Delete Account</h3>
      </div>
      <p className="text-slate-400 text-sm">
        This will permanently delete your account and <strong className="text-slate-200">all associated data</strong>. 
        This action <strong className="text-red-400">cannot be undone</strong>.
      </p>
      <p className="text-slate-400 text-sm">Are you absolutely sure you want to continue?</p>
      <div className="flex gap-3 pt-2">
        <button
          onClick={onCancel}
          disabled={loading}
          className="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold text-slate-300 border border-slate-700 hover:bg-slate-800 transition-all"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          disabled={loading}
          className="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold text-red-400 border border-red-500/25 hover:bg-red-500/15 transition-all flex items-center justify-center gap-2"
        >
          {loading ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
          {loading ? 'Deleting…' : 'Yes, Delete'}
        </button>
      </div>
    </div>
  </div>
);

/* ═══════════════════════════════════════════════════════════ */
const SettingsPage = () => {
  const { user, setUser, logout } = useAuth();

  /* ── state ── */
  const [notifs, setNotifs]         = useState(DEFAULT_SETTINGS.notifications);
  const [appearance, setAppearance] = useState(DEFAULT_SETTINGS.appearance);
  const [units, setUnits]           = useState(DEFAULT_SETTINGS.units);
  const [privacy, setPrivacy]       = useState(DEFAULT_SETTINGS.privacy);

  const [loadingSettings, setLoadingSettings] = useState(true);
  const [savingSettings,  setSavingSettings]  = useState(false);

  /* Password change */
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showPw, setShowPw] = useState({ current: false, new: false, confirm: false });
  const [changingPw, setChangingPw] = useState(false);

  /* Delete */
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  /* Toast */
  const [toast, setToast] = useState(null);
  const showToast = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }, []);

  /* ── Load settings on mount ── */
  useEffect(() => {
    if (!user?.token) { setLoadingSettings(false); return; }
    axios.get('/api/auth/settings', authHeader(user.token))
      .then(({ data }) => {
        setNotifs(s => ({ ...s, ...data.notifications }));
        setAppearance(s => ({ ...s, ...data.appearance }));
        setUnits(s => ({ ...s, ...data.units }));
        setPrivacy(s => ({ ...s, ...data.privacy }));
      })
      .catch(() => {/* keep defaults */})
      .finally(() => setLoadingSettings(false));
  }, [user?.token]);

  /* ── Save all settings ── */
  const handleSave = async () => {
    if (!user?.token) return;
    setSavingSettings(true);
    try {
      await axios.put(
        '/api/auth/settings',
        { notifications: notifs, appearance, units, privacy },
        authHeader(user.token),
      );
      showToast('success', 'Settings saved successfully!');
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to save settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  /* ── Change password ── */
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      return showToast('error', 'New passwords do not match.');
    }
    if (pwForm.newPassword.length < 6) {
      return showToast('error', 'New password must be at least 6 characters.');
    }
    setChangingPw(true);
    try {
      await axios.put(
        '/api/auth/change-password',
        { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword },
        authHeader(user.token),
      );
      showToast('success', 'Password changed successfully!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to change password.');
    } finally {
      setChangingPw(false);
    }
  };

  /* ── Delete account ── */
  const handleDeleteAccount = async () => {
    setDeletingAccount(true);
    try {
      await axios.delete('/api/auth/account', authHeader(user.token));
      logout();
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to delete account.');
      setDeletingAccount(false);
      setShowDeleteModal(false);
    }
  };

  const accentOptions = [
    { id: 'indigo',  cls: 'bg-indigo-500'  },
    { id: 'cyan',    cls: 'bg-cyan-500'    },
    { id: 'violet',  cls: 'bg-violet-500'  },
    { id: 'rose',    cls: 'bg-rose-500'    },
    { id: 'emerald', cls: 'bg-emerald-500' },
  ];

  const pwInputClass = `w-full px-4 py-2.5 rounded-xl text-sm font-medium text-slate-200 placeholder-slate-500 bg-slate-800/60 border border-slate-700 
    focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all pr-10`;

  /* ─── render ─────────────────────────────────────────── */
  return (
    <AppLayout>
      {showDeleteModal && (
        <DeleteModal
          onConfirm={handleDeleteAccount}
          onCancel={() => setShowDeleteModal(false)}
          loading={deletingAccount}
        />
      )}

      <div className="max-w-3xl mx-auto space-y-8 animate-slide-up">

        {/* Page header */}
        <div>
          <h1 className="text-3xl font-black text-white font-display">Settings</h1>
          <p className="text-slate-400 mt-1">Customise your FitOrb experience.</p>
        </div>

        {/* Toast */}
        {toast && (
          <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />
        )}

        {/* Loading skeleton */}
        {loadingSettings ? (
          <div className="space-y-4">
            {[1,2,3,4].map(i => (
              <div key={i} className="card h-40 animate-pulse" style={{ opacity: 0.5 }} />
            ))}
          </div>
        ) : (
          <>
            {/* ── NOTIFICATIONS ── */}
            <Section title="🔔  Notifications">
              <SettingRow icon={Activity} iconColor="bg-indigo-500/15 text-indigo-400"
                label="Workout Reminders" description="Get notified before your scheduled workout.">
                <Toggle enabled={notifs.workoutReminder} onChange={v => setNotifs(n => ({ ...n, workoutReminder: v }))} />
              </SettingRow>
              <SettingRow icon={Bell} iconColor="bg-orange-500/15 text-orange-400"
                label="Meal Reminders" description="Prompts to log your breakfast, lunch and dinner.">
                <Toggle enabled={notifs.mealReminder} onChange={v => setNotifs(n => ({ ...n, mealReminder: v }))} />
              </SettingRow>
              <SettingRow icon={Mail} iconColor="bg-cyan-500/15 text-cyan-400"
                label="Weekly Email Report" description="Summary of progress delivered every Monday.">
                <Toggle enabled={notifs.emailDigest} onChange={v => setNotifs(n => ({ ...n, emailDigest: v }))} />
              </SettingRow>
              <SettingRow icon={Smartphone} iconColor="bg-violet-500/15 text-violet-400"
                label="Push Notifications" description="Enable browser/device push notifications.">
                <Toggle enabled={notifs.pushNotifications} onChange={v => setNotifs(n => ({ ...n, pushNotifications: v }))} />
              </SettingRow>
              <SettingRow icon={Volume2} iconColor="bg-emerald-500/15 text-emerald-400"
                label="Mental Wellness Alerts" description="Reminders to play a brain game or breathe.">
                <Toggle enabled={notifs.mentalWellness} onChange={v => setNotifs(n => ({ ...n, mentalWellness: v }))} />
              </SettingRow>
            </Section>

            {/* ── APPEARANCE ── */}
            <Section title="🎨  Appearance">
              <SettingRow icon={Moon} iconColor="bg-blue-500/15 text-blue-400"
                label="Theme" description="Choose your preferred colour scheme.">
                <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'var(--color-surface-3)' }}>
                  {[['dark','Dark',Moon],['light','Light',Sun],['system','System',Globe]].map(([val,lbl,Icon]) => (
                    <button
                      key={val}
                      onClick={() => setAppearance(a => ({ ...a, theme: val }))}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        appearance.theme === val
                          ? 'bg-indigo-600 text-white shadow'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Icon size={12} /> {lbl}
                    </button>
                  ))}
                </div>
              </SettingRow>

              <SettingRow icon={Palette} iconColor="bg-pink-500/15 text-pink-400"
                label="Accent Colour" description="Pick an accent to personalise the app.">
                <div className="flex gap-2">
                  {accentOptions.map(({ id, cls }) => (
                    <button
                      key={id}
                      onClick={() => setAppearance(a => ({ ...a, accentColor: id }))}
                      title={id}
                      className={`w-6 h-6 rounded-full ${cls} transition-all ${
                        appearance.accentColor === id
                          ? 'ring-2 ring-offset-2 ring-offset-slate-900 ring-white scale-110'
                          : 'opacity-70 hover:opacity-100 hover:scale-105'
                      }`}
                    />
                  ))}
                </div>
              </SettingRow>

              <SettingRow icon={ToggleRight} iconColor="bg-amber-500/15 text-amber-400"
                label="Compact Mode" description="Reduce spacing for more content on screen.">
                <Toggle enabled={appearance.compactMode} onChange={v => setAppearance(a => ({ ...a, compactMode: v }))} />
              </SettingRow>

              <SettingRow icon={ToggleLeft} iconColor="bg-teal-500/15 text-teal-400"
                label="Animations" description="Disable for a faster, more minimal experience.">
                <Toggle enabled={appearance.animations} onChange={v => setAppearance(a => ({ ...a, animations: v }))} />
              </SettingRow>
            </Section>

            {/* ── UNITS ── */}
            <Section title="📐  Measurement Units">
              {[
                ['weight',   'Weight Unit',   ['kg','lbs']  ],
                ['height',   'Height Unit',   ['cm','ft/in']],
                ['distance', 'Distance Unit', ['km','miles']],
              ].map(([key, label, opts]) => (
                <SettingRow key={key} icon={Globe} iconColor="bg-slate-500/20 text-slate-400" label={label}>
                  <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'var(--color-surface-3)' }}>
                    {opts.map(o => (
                      <button
                        key={o}
                        onClick={() => setUnits(u => ({ ...u, [key]: o }))}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                          units[key] === o ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                </SettingRow>
              ))}
            </Section>

            {/* ── PRIVACY ── */}
            <Section title="🔒  Privacy & Data">
              <SettingRow icon={Globe} iconColor="bg-green-500/15 text-green-400"
                label="Public Profile" description="Allow others to view your fitness stats.">
                <Toggle enabled={privacy.publicProfile} onChange={v => setPrivacy(p => ({ ...p, publicProfile: v }))} />
              </SettingRow>
              <SettingRow icon={Activity} iconColor="bg-blue-500/15 text-blue-400"
                label="Share Progress" description="Share weekly milestones to community feed.">
                <Toggle enabled={privacy.shareProgress} onChange={v => setPrivacy(p => ({ ...p, shareProgress: v }))} />
              </SettingRow>
              <SettingRow icon={Info} iconColor="bg-slate-500/20 text-slate-400"
                label="Analytics Opt-in" description="Help us improve FitOrb with anonymous usage data.">
                <Toggle enabled={privacy.analyticsOpt} onChange={v => setPrivacy(p => ({ ...p, analyticsOpt: v }))} />
              </SettingRow>
            </Section>

            {/* ── CHANGE PASSWORD ── */}
            <div className="card overflow-hidden">
              <div className="px-6 py-4 border-b" style={{ borderColor: 'var(--color-surface-border)' }}>
                <h2 className="font-bold text-slate-200 text-sm tracking-wide flex items-center gap-2">
                  <KeyRound size={15} className="text-indigo-400" /> Change Password
                </h2>
              </div>
              <form onSubmit={handleChangePassword} className="px-6 py-5 space-y-4">
                <p className="text-xs text-slate-500">Leave blank if you don't want to change your password.</p>
                {/* Current password */}
                <div className="relative">
                  <input
                    id="current-password"
                    type={showPw.current ? 'text' : 'password'}
                    placeholder="Current password"
                    value={pwForm.currentPassword}
                    onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))}
                    className={pwInputClass}
                    autoComplete="current-password"
                  />
                  <button type="button" onClick={() => setShowPw(s => ({ ...s, current: !s.current }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                    {showPw.current ? <EyeOff size={16}/> : <Eye size={16}/>}
                  </button>
                </div>
                {/* New password */}
                <div className="relative">
                  <input
                    id="new-password"
                    type={showPw.new ? 'text' : 'password'}
                    placeholder="New password (min 6 chars)"
                    value={pwForm.newPassword}
                    onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))}
                    className={pwInputClass}
                    autoComplete="new-password"
                  />
                  <button type="button" onClick={() => setShowPw(s => ({ ...s, new: !s.new }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                    {showPw.new ? <EyeOff size={16}/> : <Eye size={16}/>}
                  </button>
                </div>
                {/* Confirm new password */}
                <div className="relative">
                  <input
                    id="confirm-password"
                    type={showPw.confirm ? 'text' : 'password'}
                    placeholder="Confirm new password"
                    value={pwForm.confirmPassword}
                    onChange={e => setPwForm(f => ({ ...f, confirmPassword: e.target.value }))}
                    className={`${pwInputClass} ${
                      pwForm.confirmPassword && pwForm.newPassword !== pwForm.confirmPassword
                        ? 'border-red-500/60 focus:ring-red-500'
                        : ''
                    }`}
                    autoComplete="new-password"
                  />
                  <button type="button" onClick={() => setShowPw(s => ({ ...s, confirm: !s.confirm }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                    {showPw.confirm ? <EyeOff size={16}/> : <Eye size={16}/>}
                  </button>
                </div>
                {/* Password match hint */}
                {pwForm.confirmPassword && pwForm.newPassword !== pwForm.confirmPassword && (
                  <p className="text-xs text-red-400 flex items-center gap-1">
                    <AlertTriangle size={12}/> Passwords do not match
                  </p>
                )}
                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={changingPw || !pwForm.currentPassword || !pwForm.newPassword}
                    className="btn-primary px-6 py-2.5 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {changingPw && <Loader2 size={15} className="animate-spin" />}
                    {changingPw ? 'Updating…' : 'Update Password'}
                  </button>
                </div>
              </form>
            </div>

            {/* ── DANGER ZONE ── */}
            <div className="card overflow-hidden border border-red-500/20">
              <div className="px-6 py-4 border-b border-red-500/20">
                <h2 className="font-bold text-red-400 text-sm tracking-wide">⚠️  Danger Zone</h2>
              </div>
              <div className="px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-200">Delete Account</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Permanently remove your account and all data. This action cannot be undone.
                  </p>
                </div>
                <button
                  id="delete-account-btn"
                  onClick={() => setShowDeleteModal(true)}
                  className="px-4 py-2 rounded-xl text-sm font-bold text-red-400 border border-red-500/25 hover:bg-red-500/10 transition-all flex-shrink-0 flex items-center gap-2"
                >
                  <Trash2 size={15} /> Delete Account
                </button>
              </div>
            </div>

            {/* ── Save all settings ── */}
            <div className="flex justify-end pb-8">
              <button
                id="save-settings-btn"
                onClick={handleSave}
                disabled={savingSettings}
                className="btn-primary px-10 py-3 flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {savingSettings && <Loader2 size={16} className="animate-spin" />}
                {savingSettings ? 'Saving…' : 'Save All Settings'}
              </button>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
};

export default SettingsPage;
