import { useState } from 'react';
import AppLayout from '../components/AppLayout';
import {
  XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { Brain, Utensils, Flame, Award } from 'lucide-react';

/* Defined at module level — prevents recreation on every parent render */
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-800 border border-slate-700 p-3 rounded-xl shadow-xl">
        <p className="text-slate-300 font-bold mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} className="text-sm font-medium" style={{ color: p.color }}>
            {p.name}: {p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const COLORS = ['#6366f1', '#14b8a6', '#f97316', '#3b82f6'];

const consistencyData = [
  { name: 'Mon', score: 85 }, { name: 'Tue', score: 90 }, { name: 'Wed', score: 75 },
  { name: 'Thu', score: 100 }, { name: 'Fri', score: 95 }, { name: 'Sat', score: 60 }, { name: 'Sun', score: 80 }
];

const dietData = [
  { name: 'Mon', calories: 1800 }, { name: 'Tue', calories: 2100 }, { name: 'Wed', calories: 1950 },
  { name: 'Thu', calories: 2000 }, { name: 'Fri', calories: 2200 }, { name: 'Sat', calories: 2500 }, { name: 'Sun', calories: 1900 }
];

const mentalData = [
  { name: 'Reaction', score: 280 }, { name: 'Memory', score: 150 },
  { name: 'Stroop', score: 200 }, { name: 'Breathing', score: 300 }
];

const physicalData = [
  { name: 'Week 1', activeMins: 150 }, { name: 'Week 2', activeMins: 180 },
  { name: 'Week 3', activeMins: 210 }, { name: 'Week 4', activeMins: 160 }
];

const AnalyticsPage = () => {
  const [timeRange, setTimeRange] = useState('week'); // week, month, year

  return (
    <AppLayout>
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-2">
            Analytics & Progress
          </h1>
          <p className="text-slate-400 text-lg">Detailed breakdown of your holistic health.</p>
        </div>
        
        <div className="flex bg-slate-800 rounded-xl p-1 border border-slate-700">
          {['week', 'month', 'year'].map(range => (
            <button 
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-5 py-2 rounded-lg text-sm font-bold capitalize transition-all ${timeRange === range ? 'bg-primary-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8 animate-fade-in">
        
        {/* CONSISTENCY */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-yellow-500/20 text-yellow-400 rounded-lg"><Award size={20} /></div>
            <h2 className="text-xl font-bold text-white">Overall Consistency</h2>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={consistencyData}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#eab308" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#eab308" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} domain={[0, 100]} />
                <RechartsTooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="score" stroke="#eab308" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" activeDot={{r: 6, fill: '#eab308', strokeWidth: 0}} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* DIET */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-orange-500/20 text-orange-400 rounded-lg"><Utensils size={20} /></div>
            <h2 className="text-xl font-bold text-white">Diet & Calories</h2>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dietData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                <RechartsTooltip content={<CustomTooltip />} cursor={{fill: '#334155'}} />
                <Bar dataKey="calories" fill="#f97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* PHYSICAL HEALTH */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-500/20 text-blue-400 rounded-lg"><Flame size={20} /></div>
            <h2 className="text-xl font-bold text-white">Physical Activity (Mins)</h2>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={physicalData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                <RechartsTooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="activeMins" stroke="#3b82f6" strokeWidth={4} dot={{r: 5, fill: '#3b82f6', strokeWidth: 0}} activeDot={{r: 8}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* MENTAL WELLNESS */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg"><Brain size={20} /></div>
            <h2 className="text-xl font-bold text-white">Mental Wellness Scores</h2>
          </div>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={mentalData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="score"
                  stroke="none"
                >
                  {mentalData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-2 ml-4">
              {mentalData.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-2 text-sm text-slate-300">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  {entry.name}
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </AppLayout>
  );
};

export default AnalyticsPage;
