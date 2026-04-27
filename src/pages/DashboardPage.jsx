import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { CheckCircle, Clock, ArrowUpRight, Flame, Zap, Brain, Apple, BarChart3, CreditCard } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import AppLayout, { Avatar } from '../components/AppLayout';
import { Link } from 'react-router-dom';

const progressData = [
  { name: 'Mon', score: 40, wellness: 60 },
  { name: 'Tue', score: 60, wellness: 72 },
  { name: 'Wed', score: 80, wellness: 55 },
  { name: 'Thu', score: 50, wellness: 85 },
  { name: 'Fri', score: 90, wellness: 78 },
  { name: 'Sat', score: 100, wellness: 90 },
  { name: 'Sun', score: 85, wellness: 65 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="card px-4 py-3 shadow-xl text-sm">
        <p className="font-bold text-slate-300 mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }} className="font-semibold">{p.name}: {p.value}%</p>
        ))}
      </div>
    );
  }
  return null;
};

const QuickAction = ({ to, icon: Icon, iconBg, label, sub }) => (
  <Link to={to} className="flex items-center gap-4 p-4 rounded-2xl border border-transparent hover:border-indigo-500/30 transition-all duration-200 group"
    style={{background:'var(--color-surface-3)'}}>
    <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110 ${iconBg}`}>
      <Icon size={20} />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-bold text-slate-200 group-hover:text-white transition-colors">{label}</p>
      <p className="text-xs text-slate-500 mt-0.5">{sub}</p>
    </div>
    <ArrowUpRight size={16} className="text-slate-600 group-hover:text-indigo-400 transition-colors flex-shrink-0" />
  </Link>
);

const DashboardPage = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');

  const fetchTasks = async () => {
    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) return;
      const token = JSON.parse(userInfo).token;
      const { data } = await axios.get('/api/tasks', { headers: { Authorization: `Bearer ${token}` } });
      setTasks(data);
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTasks(); }, []);

  const completeTask = async (taskId) => {
    try {
      setError('');
      const token = JSON.parse(localStorage.getItem('userInfo')).token;
      await axios.put(`/api/tasks/${taskId}/complete`, {}, { headers: { Authorization: `Bearer ${token}` } });
      fetchTasks();
    } catch (err) { setError(err.response?.data?.message || 'Error completing task'); }
  };

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const completed = tasks.filter(t => t.isCompleted).length;
  const progress  = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;

  return (
    <AppLayout>
      <div className="space-y-8 animate-slide-up">

        {/* ── HERO GREETING ── */}
        <div className="card relative overflow-hidden p-6 md:p-8">
          <div className="orb w-80 h-80 bg-indigo-600/20 -top-32 -right-20" />
          <div className="orb w-48 h-48 bg-cyan-600/15 bottom-0 -left-8" style={{animationDelay:'-3s'}} />

          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-6">
            <Avatar user={user} size="lg" />
            <div className="flex-1">
              <p className="section-label mb-1">{getGreeting()}</p>
              <h1 className="text-2xl md:text-3xl font-black text-white font-display leading-tight">
                {user?.name?.split(' ')[0]}! 👋
              </h1>
              <p className="text-slate-400 mt-1 text-sm italic">"The body achieves what the mind believes."</p>
              <div className="flex flex-wrap gap-2 mt-4">
                {user?.goal && (
                  <span className="badge bg-indigo-500/15 text-indigo-300 border border-indigo-500/25">
                    <Flame size={11} /> {user.goal}
                  </span>
                )}
                {user?.category && (
                  <span className={`badge border ${user.category==='Fit' ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25' : 'bg-amber-500/15 text-amber-300 border-amber-500/25'}`}>
                    BMI {user.bmi?.toFixed(1)} · {user.category}
                  </span>
                )}
              </div>
            </div>
            {/* Progress ring */}
            <div className="flex flex-col items-center gap-2">
              <svg width="80" height="80" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="8" />
                <circle
                  cx="40" cy="40" r="34" fill="none" stroke="url(#grad)" strokeWidth="8"
                  strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 34}`}
                  strokeDashoffset={`${2 * Math.PI * 34 * (1 - progress / 100)}`}
                  transform="rotate(-90 40 40)" style={{transition:'stroke-dashoffset 1s ease'}}
                />
                <defs>
                  <linearGradient id="grad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#22d3ee" />
                  </linearGradient>
                </defs>
                <text x="40" y="45" textAnchor="middle" fill="white" fontSize="16" fontWeight="900">{progress}%</text>
              </svg>
              <p className="text-xs text-slate-500 font-medium">Daily progress</p>
            </div>
          </div>
        </div>

        {/* ── STATS ROW ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Tasks Done',    value: `${completed}/${tasks.length}`, sub: 'today',     icon: CheckCircle, color: 'bg-emerald-500/15 text-emerald-400' },
            { label: 'Calories',      value: '1,650',                        sub: '/ 2000 kcal', icon: Apple,        color: 'bg-orange-500/15 text-orange-400' },
            { label: 'Active Streak', value: '12',                           sub: 'days',      icon: Flame,        color: 'bg-rose-500/15 text-rose-400'     },
            { label: 'Wellness',      value: '82',                           sub: '/ 100 pts', icon: Brain,        color: 'bg-violet-500/15 text-violet-400' },
          ].map(({ label, value, sub, icon: Icon, color }) => (
            <div key={label} className="card p-5 flex items-center gap-4 card-hover">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${color}`}>
                <Icon size={22} />
              </div>
              <div>
                <p className="section-label">{label}</p>
                <p className="text-xl font-black text-white mt-1 leading-tight">{value}</p>
                <p className="text-xs text-slate-500">{sub}</p>
              </div>
            </div>
          ))}
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/25 text-red-300 text-sm font-semibold">{error}</div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">

          {/* ── LEFT: tasks + chart ── */}
          <div className="lg:col-span-2 space-y-8">

            {/* Today's Tasks */}
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-lg font-bold text-white">Today's Plan</h2>
                  <p className="text-xs text-slate-500 mt-0.5">{completed} of {tasks.length} completed</p>
                </div>
                <span className="badge bg-indigo-500/15 text-indigo-300 border border-indigo-500/25">
                  {progress}% done
                </span>
              </div>

              {/* Progress bar */}
              <div className="h-2 rounded-full mb-6 overflow-hidden" style={{background:'var(--color-surface-4)'}}>
                <div
                  className="h-full rounded-full bg-gradient-brand transition-all duration-1000"
                  style={{width:`${progress}%`}}
                />
              </div>

              {loading ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <div key={i} className="h-16 skeleton rounded-2xl" />)}
                </div>
              ) : tasks.length === 0 ? (
                <div className="text-center py-10">
                  <Zap className="mx-auto text-slate-600 mb-3" size={36} />
                  <p className="text-slate-400 font-semibold">All tasks complete! 🎉</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {tasks.map(task => (
                    <div
                      key={task._id}
                      className={`flex items-center justify-between p-4 rounded-2xl border transition-all duration-200 ${
                        task.isCompleted
                          ? 'border-transparent opacity-60'
                          : 'border-transparent hover:border-indigo-500/30 hover:shadow-[0_0_20px_rgba(99,102,241,0.08)]'
                      }`}
                      style={{background:'var(--color-surface-3)'}}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${task.isCompleted ? 'bg-emerald-500/15 text-emerald-400' : 'bg-indigo-500/15 text-indigo-400'}`}>
                          {task.isCompleted ? <CheckCircle size={20} /> : <Clock size={20} />}
                        </div>
                        <div>
                          <p className={`text-sm font-bold ${task.isCompleted ? 'text-slate-500 line-through' : 'text-slate-200'}`}>{task.taskType}</p>
                          <p className="text-xs text-slate-500">
                            {task.isCompleted ? `Done at ${new Date(task.completedAt).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}` : 'Pending'}
                          </p>
                        </div>
                      </div>
                      {!task.isCompleted && (
                        <button
                          onClick={() => completeTask(task._id)}
                          className="btn-primary px-4 py-2 text-xs"
                        >
                          Complete
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Chart */}
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-white">Weekly Overview</h2>
                <Link to="/analytics" className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1">
                  Full Report <ArrowUpRight size={13} />
                </Link>
              </div>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={progressData}>
                    <defs>
                      <linearGradient id="gScore" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}   />
                      </linearGradient>
                      <linearGradient id="gWell" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#06b6d4" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}   />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill:'#64748b', fontSize:12}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill:'#64748b', fontSize:12}} domain={[0,100]} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="score"    name="Activity"  stroke="#6366f1" strokeWidth={3} fill="url(#gScore)" dot={false} activeDot={{r:5, fill:'#6366f1', strokeWidth:0}} />
                    <Area type="monotone" dataKey="wellness" name="Wellness"  stroke="#06b6d4" strokeWidth={3} fill="url(#gWell)"  dot={false} activeDot={{r:5, fill:'#06b6d4', strokeWidth:0}} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center gap-6 mt-4 justify-center">
                <span className="flex items-center gap-2 text-xs text-slate-400 font-semibold">
                  <span className="w-3 h-3 rounded-full bg-indigo-500" /> Activity
                </span>
                <span className="flex items-center gap-2 text-xs text-slate-400 font-semibold">
                  <span className="w-3 h-3 rounded-full bg-cyan-500" /> Wellness
                </span>
              </div>
            </div>
          </div>

          {/* ── RIGHT sidebar ── */}
          <div className="space-y-6">
            {/* Upgrade card */}
            <div className="relative overflow-hidden rounded-3xl p-6 text-white" style={{background:'linear-gradient(135deg,#4f46e5 0%,#0891b2 100%)'}}>
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-16 translate-x-16" />
              <Zap size={28} className="mb-3 relative z-10" fill="currentColor" />
              <h3 className="text-lg font-black relative z-10 font-display">Upgrade to Pro</h3>
              <p className="text-indigo-200 text-sm mt-1 mb-5 relative z-10">AI coaching, detailed analytics & personalised plans.</p>
              <Link to="/plans" className="flex items-center justify-center gap-2 bg-white text-indigo-700 hover:bg-indigo-50 font-bold py-2.5 rounded-xl text-sm transition-all relative z-10">
                View Plans <ArrowUpRight size={15} />
              </Link>
            </div>

            {/* Quick actions */}
            <div className="card p-5">
              <h3 className="font-bold text-slate-200 mb-4 text-sm">Quick Actions</h3>
              <div className="space-y-2">
                <QuickAction to="/mental-wellness" icon={Brain}    iconBg="bg-violet-500/15 text-violet-400" label="Brain Game"      sub="Boost cognitive focus" />
                <QuickAction to="/diet-plan"       icon={Apple}    iconBg="bg-orange-500/15 text-orange-400" label="Log a Meal"      sub="Track your nutrition"  />
                <QuickAction to="/analytics"       icon={BarChart3} iconBg="bg-cyan-500/15 text-cyan-400"   label="View Analytics"  sub="See your full report"  />
                <QuickAction to="/plans"           icon={CreditCard}iconBg="bg-indigo-500/15 text-indigo-400"label="Explore Plans"   sub="Upgrade your journey"  />
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default DashboardPage;
