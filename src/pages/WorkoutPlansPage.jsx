import { useState, useEffect } from 'react';
import AppLayout from '../components/AppLayout';
import {
  Dumbbell, Calendar as CalendarIcon, Clock, Flame,
  ChevronRight, Play, Plus, X, CheckCircle2, Trash2,
  BarChart2, Target, Zap
} from 'lucide-react';

const STORAGE_KEY = 'fitorb_workouts';

const INTENSITY_COLORS = {
  Low:    { bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/25' },
  Medium: { bg: 'bg-amber-500/15',   text: 'text-amber-400',   border: 'border-amber-500/25'   },
  High:   { bg: 'bg-rose-500/15',    text: 'text-rose-400',    border: 'border-rose-500/25'    },
};

const DAYS = ['yesterday', 'today', 'tomorrow'];

const defaultWorkouts = {
  yesterday: [
    { id: 'w1', name: 'Full Body HIIT', duration: 45, intensity: 'High', calories: 400, completed: true }
  ],
  today: [
    { id: 'w2', name: 'Upper Body Strength', duration: 60, intensity: 'Medium', calories: 350, completed: false },
    { id: 'w3', name: 'Core Crusher',        duration: 15, intensity: 'High',   calories: 150, completed: false }
  ],
  tomorrow: [
    { id: 'w4', name: 'Active Recovery Yoga', duration: 30, intensity: 'Low', calories: 100, completed: false }
  ],
  history: []
};

/* ─── tiny uid ─── */
const uid = () => Math.random().toString(36).slice(2, 10);

/* ─── Modal for adding a new workout ─── */
/* Defined at module level — never remounts when parent re-renders */
const AddWorkoutModal = ({ day, onClose, onAdd }) => {
  const [form, setForm] = useState({ name: '', duration: '', calories: '', intensity: 'Medium' });
  const [err, setErr] = useState('');

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) { setErr('Workout name is required.'); return; }
    if (!form.duration || isNaN(form.duration) || Number(form.duration) <= 0) { setErr('Enter a valid duration in minutes.'); return; }
    onAdd({
      id: uid(),
      name: form.name.trim(),
      duration: Number(form.duration),
      calories: form.calories ? Number(form.calories) : Math.round(Number(form.duration) * 6),
      intensity: form.intensity,
      completed: false
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,.65)', backdropFilter: 'blur(4px)' }}>
      <div className="w-full max-w-md rounded-3xl p-8 animate-scale-in" style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-surface-border)' }}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-black text-white font-display">Add Workout — <span className="capitalize text-indigo-400">{day}</span></h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-all">
            <X size={18} />
          </button>
        </div>

        {err && (
          <p className="mb-4 px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-sm font-semibold">{err}</p>
        )}

        <form onSubmit={submit} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-300">Workout Name *</label>
            <input name="name" value={form.name} onChange={handle} placeholder="e.g. Push Day, HIIT Circuit…"
              className="input-dark" autoFocus />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-slate-300">Duration (min) *</label>
              <input name="duration" type="number" min="1" value={form.duration} onChange={handle} placeholder="30"
                className="input-dark" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-slate-300">Calories (kcal)</label>
              <input name="calories" type="number" min="0" value={form.calories} onChange={handle} placeholder="auto"
                className="input-dark" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-300">Intensity</label>
            <div className="grid grid-cols-3 gap-2">
              {['Low', 'Medium', 'High'].map(lvl => {
                const c = INTENSITY_COLORS[lvl];
                const active = form.intensity === lvl;
                return (
                  <button key={lvl} type="button" onClick={() => setForm(f => ({ ...f, intensity: lvl }))}
                    className={`py-2 rounded-xl text-sm font-bold border transition-all ${active ? `${c.bg} ${c.text} ${c.border}` : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'}`}>
                    {lvl}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost flex-1 py-3">Cancel</button>
            <button type="submit" className="btn-primary flex-1 py-3 flex items-center justify-center gap-2">
              <Plus size={16} /> Add Workout
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ─── Summary strip ─── Defined at module level ─── */
const SummaryStrip = ({ todayList }) => {
  const totalCal = todayList.reduce((s, w) => s + (w.calories || 0), 0);
  const doneCnt  = todayList.filter(w => w.completed).length;

  return (
    <div className="grid grid-cols-3 gap-4 mb-8">
      {[
        { icon: Dumbbell,     label: "Today's Workouts", value: todayList.length,   color: 'text-indigo-400' },
        { icon: CheckCircle2, label: 'Completed',        value: doneCnt,            color: 'text-emerald-400' },
        { icon: Flame,        label: 'Total Calories',   value: `${totalCal} kcal`, color: 'text-orange-400' },
      ].map(({ icon: Icon, label, value, color }) => (
        <div key={label} className="card p-5 flex flex-col gap-2">
          <Icon size={18} className={color} />
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">{label}</p>
          <p className={`text-2xl font-black ${color}`}>{value}</p>
        </div>
      ))}
    </div>
  );
};

/* ─── Workout card ─── Defined at module level ─── */
const WorkoutCard = ({ w, day, onComplete, onDelete }) => {
  const ic = INTENSITY_COLORS[w.intensity] || INTENSITY_COLORS.Medium;
  return (
    <div className={`group p-6 rounded-2xl border transition-all duration-300 ${
      w.completed
        ? 'opacity-60 border-slate-700/50'
        : 'hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/10 border-slate-700'
    }`} style={{ background: 'var(--color-surface-2)' }}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-5">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 transition-colors ${
            w.completed ? 'bg-emerald-500/20 text-emerald-400' : 'bg-indigo-500/15 text-indigo-400'
          }`}>
            <Dumbbell size={26} />
          </div>
          <div>
            <h3 className={`text-lg font-bold ${w.completed ? 'line-through text-slate-500' : 'text-slate-100'}`}>{w.name}</h3>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-sm font-medium">
              <span className="flex items-center gap-1.5 text-slate-400"><Clock size={14} /> {w.duration} min</span>
              <span className="flex items-center gap-1.5 text-orange-400"><Flame size={14} /> {w.calories} kcal</span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${ic.bg} ${ic.text} ${ic.border}`}>{w.intensity}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <button
            onClick={() => onComplete(day, w.id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${
              w.completed
                ? 'bg-slate-700/60 text-slate-400 hover:bg-slate-700'
                : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-500/25 hover:scale-105 active:scale-95'
            }`}
          >
            {w.completed ? (<><CheckCircle2 size={16} /> Done</>) : (<><Play size={16} fill="currentColor" /> Start</>)}
          </button>
          <button
            onClick={() => onDelete(day, w.id)}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all opacity-0 group-hover:opacity-100"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─── History view ─── Defined at module level ─── */
const HistoryView = ({ workouts }) => {
  const allCompleted = DAYS.flatMap(day =>
    (workouts[day] || []).filter(w => w.completed).map(w => ({ ...w, day }))
  );
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-white font-display">Completed Workouts</h3>
        <span className="badge bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">{allCompleted.length} done</span>
      </div>
      {allCompleted.length === 0 ? (
        <div className="text-center py-16 space-y-3">
          <BarChart2 size={40} className="mx-auto text-slate-600" />
          <p className="text-slate-500 font-semibold">No completed workouts yet.</p>
          <p className="text-slate-600 text-sm">Complete a workout to see it here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {allCompleted.map(w => {
            const ic = INTENSITY_COLORS[w.intensity] || INTENSITY_COLORS.Medium;
            return (
              <div key={w.id} className="flex items-center justify-between p-4 rounded-xl border border-slate-700/50 bg-slate-800/40">
                <div className="flex items-center gap-4">
                  <CheckCircle2 size={20} className="text-emerald-400 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-slate-200">{w.name}</p>
                    <p className="text-xs text-slate-500 capitalize">{w.day} · {w.duration} min · {w.calories} kcal</p>
                  </div>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${ic.bg} ${ic.text} ${ic.border}`}>{w.intensity}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* ─── Main Page ─── */
const WorkoutPlansPage = () => {
  const [view, setView] = useState('today');
  const [workouts, setWorkouts] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : defaultWorkouts;
    } catch {
      return defaultWorkouts;
    }
  });
  const [showModal, setShowModal] = useState(false);

  /* persist */
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(workouts));
  }, [workouts]);

  /* Add workout to a day */
  const handleAdd = (workout) => {
    setWorkouts(prev => ({
      ...prev,
      [view]: [...(prev[view] || []), workout]
    }));
  };

  /* Toggle completed */
  const handleComplete = (day, id) => {
    setWorkouts(prev => ({
      ...prev,
      [day]: prev[day].map(w => w.id === id ? { ...w, completed: !w.completed } : w)
    }));
  };

  /* Delete workout */
  const handleDelete = (day, id) => {
    setWorkouts(prev => ({
      ...prev,
      [day]: prev[day].filter(w => w.id !== id)
    }));
  };

  const todayList    = workouts.today || [];
  const doneCnt      = todayList.filter(w => w.completed).length;
  const currentList  = workouts[view] || [];

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto animate-slide-up">

        {/* Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white font-display mb-1">
              Workout Plans
            </h1>
            <p className="text-slate-400">Push your limits — track every rep, every set.</p>
          </div>

          {/* Day tabs */}
          <div className="flex overflow-x-auto rounded-2xl p-1 border hide-scrollbar"
            style={{ background: 'var(--color-surface-1)', borderColor: 'var(--color-surface-border)' }}>
            {['yesterday', 'today', 'tomorrow', 'history'].map((tab) => (
              <button
                key={tab}
                onClick={() => setView(tab)}
                className={`px-5 py-2.5 rounded-xl text-sm font-bold capitalize whitespace-nowrap transition-all ${
                  view === tab ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Stats strip (only today) */}
        {view === 'today' && <SummaryStrip todayList={todayList} />}

        {/* Content */}
        <div className="animate-fade-in">
          {view === 'history' ? (
            <HistoryView workouts={workouts} />
          ) : (
            <div>
              {/* Sub-header */}
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-bold text-white capitalize">{view}'s Routine</h2>
                  {view === 'today' && (
                    <span className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold border border-emerald-500/30 animate-pulse">
                      Active
                    </span>
                  )}
                </div>
                {/* Add button */}
                <button
                  onClick={() => setShowModal(true)}
                  className="btn-primary flex items-center gap-2 px-5 py-2.5 text-sm"
                >
                  <Plus size={16} /> Add Workout
                </button>
              </div>

              {/* Workout list */}
              {currentList.length === 0 ? (
                <div className="card py-20 flex flex-col items-center gap-4 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center mb-2">
                    <Dumbbell size={32} className="text-indigo-400" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-300">No workouts yet</h3>
                  <p className="text-slate-500 text-sm max-w-xs">
                    {view === 'yesterday' ? 'Rest day well spent! 🎉' : 'Click "Add Workout" to plan your session.'}
                  </p>
                  {view !== 'yesterday' && (
                    <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 mt-2">
                      <Plus size={16} /> Add Workout
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid gap-4">
                  {currentList.map(w => (
                    <WorkoutCard
                      key={w.id} w={w} day={view}
                      onComplete={handleComplete}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              )}

              {/* Progress bar for today */}
              {view === 'today' && todayList.length > 0 && (
                <div className="card p-5 mt-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                      <Target size={14} className="text-indigo-400" /> Daily Progress
                    </span>
                    <span className="text-sm font-bold text-indigo-400">{doneCnt}/{todayList.length}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-700 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-700"
                      style={{ width: `${todayList.length ? (doneCnt / todayList.length) * 100 : 0}%` }}
                    />
                  </div>
                  {doneCnt === todayList.length && doneCnt > 0 && (
                    <div className="mt-3 flex items-center gap-2 text-emerald-400 text-sm font-bold">
                      <Zap size={14} fill="currentColor" /> All done! Amazing work today! 🎉
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Add workout modal */}
      {showModal && <AddWorkoutModal day={view} onClose={() => setShowModal(false)} onAdd={handleAdd} />}
    </AppLayout>
  );
};

export default WorkoutPlansPage;
